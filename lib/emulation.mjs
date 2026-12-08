// Applying a profile to a page, and then proving it applied.
//
// The proving half is the point. On 2026-08-25 the harness recorded what it had
// asked for, not what the page got. A rejected override and a successful one
// produced identical output. Everything here that sets a value has a matching
// read-back in verifyEmulation(), and the read-back is what goes in the result.

const SPOOF_SCRIPT_TEMPLATE = `
(() => {
  // Runs before any page script, on every document including iframes.
  // Object.defineProperty rather than assignment, because navigator properties
  // are accessor-backed and a plain assignment is silently ignored.
  const CORES = __CORES__;
  const MEMORY = __MEMORY__;

  try {
    Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', {
      get() { return CORES; },
      configurable: true,
    });
  } catch (e) { /* leave the real value rather than half-applying */ }

  if (MEMORY === null) {
    // iOS Safari does not implement deviceMemory at all. A tier detector that
    // reads it has to cope with undefined, and this is the only way to test that
    // path without an iPhone.
    try { delete Navigator.prototype.deviceMemory; } catch (e) {}
    try {
      Object.defineProperty(Navigator.prototype, 'deviceMemory', {
        get() { return undefined; },
        configurable: true,
      });
      delete Navigator.prototype.deviceMemory;
    } catch (e) {}
  } else {
    try {
      Object.defineProperty(Navigator.prototype, 'deviceMemory', {
        get() { return MEMORY; },
        configurable: true,
      });
    } catch (e) {}
  }

  // Marker so verifyEmulation can tell "the spoof ran and chose this value"
  // apart from "the spoof never ran and this is the host machine".
  try {
    Object.defineProperty(window, '__fbbSpoofApplied', {
      value: true, configurable: true, enumerable: false,
    });
  } catch (e) {}
})();
`;

export function buildSpoofScript(profile) {
  return SPOOF_SCRIPT_TEMPLATE.replace('__CORES__', String(profile.cores)).replace(
    '__MEMORY__',
    profile.memory === null ? 'null' : String(profile.memory)
  );
}

/**
 * Install everything that has to be in place before the first navigation.
 * Call once per page, before page.goto.
 */
export async function installProfile(cdp, profile) {
  await cdp.require('Page.enable');
  await cdp.require('Runtime.enable');
  await cdp.require('Network.enable');

  // On a real device there is nothing to spoof. Overriding the screen of a
  // phone you are holding would be actively misleading.
  if (!profile.realDevice) {
    await cdp.require('Page.addScriptToEvaluateOnNewDocument', {
      source: buildSpoofScript(profile),
    });
  }

  await applyRuntimeOverrides(cdp, profile);
}

/**
 * The overrides that some Chrome builds drop on navigation commit. Called once
 * before goto and again after load. Cheap, and the alternative is a run that was
 * throttled for the first 200ms and then silently was not.
 */
export async function applyRuntimeOverrides(cdp, profile) {
  if (profile.realDevice) {
    // Only the two things that are real levers on real hardware.
    await cdp.require('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
    if (profile.network) {
      await cdp.require('Network.emulateNetworkConditions', profile.network);
    }
    return;
  }

  await cdp.require('Emulation.setDeviceMetricsOverride', {
    width: profile.width,
    height: profile.height,
    deviceScaleFactor: profile.dpr,
    mobile: profile.mobile,
    screenWidth: profile.width,
    screenHeight: profile.height,
    dontSetVisibleSize: false,
  });

  if (profile.touch) {
    await cdp.require('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 5,
    });
    // Without this the page still sees a mouse-only pointer, so any component
    // that branches on pointer:coarse takes the desktop path.
    await cdp.send('Emulation.setEmitTouchEventsForMouse', {
      enabled: true,
      configuration: 'mobile',
    });
  }

  await cdp.require('Emulation.setCPUThrottlingRate', { rate: profile.cpu });

  if (profile.network) {
    await cdp.require('Network.emulateNetworkConditions', profile.network);
  } else {
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    });
  }

  // Page visibility has to read as visible. A component that suspends work when
  // hidden is correct to do so, and measuring it in that state is how you get a
  // clean trace from something that did nothing.
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
}

/**
 * Read back what the page actually got. This is what lands in provenance, not
 * what we asked for.
 */
export async function verifyEmulation(page, profile) {
  const seen = await page.evaluate(() => ({
    dpr: window.devicePixelRatio,
    cores: navigator.hardwareConcurrency,
    memory: 'deviceMemory' in navigator ? navigator.deviceMemory : undefined,
    memoryPropertyPresent: 'deviceMemory' in navigator,
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    spoofApplied: window.__fbbSpoofApplied === true,
    pointerCoarse:
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)').matches
        : null,
    visibility: document.visibilityState,
    ua: navigator.userAgent,
  }));

  const problems = [];

  // On real hardware there is nothing to verify against. Record what the device
  // reported and move on: it is a fact about the phone, not a check that failed.
  if (profile.realDevice) {
    if (seen.visibility !== 'visible') {
      problems.push(`page-not-visible: visibilityState is ${seen.visibility}. Unlock the phone and keep the tab in front.`);
    }
    return { seen, problems, ok: problems.length === 0, realDevice: true };
  }

  if (!seen.spoofApplied) {
    problems.push('spoof-script-did-not-run');
  }
  if (seen.cores !== profile.cores) {
    problems.push(`cores-mismatch: asked ${profile.cores}, page saw ${seen.cores}`);
  }
  if (profile.memory === null) {
    if (seen.memoryPropertyPresent) {
      problems.push('deviceMemory-still-present: expected it to be absent');
    }
  } else if (seen.memory !== profile.memory) {
    problems.push(
      `memory-mismatch: asked ${profile.memory}, page saw ${String(seen.memory)}`
    );
  }
  // devicePixelRatio is a float. 2.625 does not always round-trip exactly.
  if (Math.abs(seen.dpr - profile.dpr) > 0.01) {
    problems.push(`dpr-mismatch: asked ${profile.dpr}, page saw ${seen.dpr}`);
  }
  if (seen.visibility !== 'visible') {
    problems.push(`page-not-visible: visibilityState is ${seen.visibility}`);
  }

  return { seen, problems, ok: problems.length === 0 };
}
