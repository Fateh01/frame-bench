// Browser launch shim.
//
// Two supported drivers, puppeteer and playwright, behind one facade. The
// harness only ever uses newPage, version and close, plus a CDP session, so the
// surface that has to be kept in step between them is small on purpose.
//
// Which one you get: puppeteer if it is installed, playwright otherwise. Both
// pin a specific browser build and both record it in every result, which is the
// property section 6 of the spec actually needs. Set FBB_DRIVER=playwright or
// FBB_DRIVER=puppeteer to force one.
//
// A note on the flags below, because several of them are the difference between
// a real number and a fiction:
//
//   --disable-background-timer-throttling and friends
//     A headless or unfocused window throttles timers and rAF to once a second.
//     Without these three flags a background run reports a catastrophic frame
//     rate that has nothing to do with the page.
//
//   --disable-ipc-flooding-protection
//     The action driver pushes a lot of Input events over CDP. Chrome starts
//     dropping IPC messages under load, and a dropped input event looks like a
//     page that ignored a click.
//
//   what is deliberately NOT here
//     --deterministic-mode, --run-all-compositor-stages-before-draw and
//     --disable-gpu-vsync all change how frames are produced. Two of them would
//     make a dropped frame impossible to observe, which would turn this harness
//     into a machine that always passes.

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const BASE_ARGS = [
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-extensions',
  '--disable-component-extensions-with-background-pages',
  '--disable-background-networking',
  '--disable-sync',
  '--metrics-recording-only',
  '--mute-audio',
  '--autoplay-policy=no-user-gesture-required',
  '--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows',
  '--disable-renderer-backgrounding',
  '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling',
  '--disable-ipc-flooding-protection',
  '--force-color-profile=srgb',
  '--disable-lcd-text',
  '--hide-scrollbars',
];

const SOFTWARE_GL_ARGS = ['--disable-gpu', '--use-gl=angle', '--use-angle=swiftshader'];

function tryRequire(name) {
  try {
    return require(name);
  } catch {
    return null;
  }
}

function depVersion(pkgName) {
  try {
    return require(`${pkgName}/package.json`).version;
  } catch {
    return 'unknown';
  }
}

export function loadDriver() {
  const forced = process.env.FBB_DRIVER || null;

  if (!forced || forced === 'puppeteer') {
    const pptr = tryRequire('puppeteer') || tryRequire('puppeteer-core');
    if (pptr) {
      const source = tryRequire('puppeteer') ? 'puppeteer' : 'puppeteer-core';
      return { kind: 'puppeteer', mod: pptr, source, version: depVersion(source) };
    }
    if (forced === 'puppeteer') {
      throw new Error('FBB_DRIVER=puppeteer was set but puppeteer is not installed.');
    }
  }

  if (!forced || forced === 'playwright') {
    const pw = tryRequire('playwright') || tryRequire('playwright-core');
    if (pw) {
      const source = tryRequire('playwright') ? 'playwright' : 'playwright-core';
      return { kind: 'playwright', mod: pw, source, version: depVersion(source) };
    }
    if (forced === 'playwright') {
      throw new Error('FBB_DRIVER=playwright was set but playwright is not installed.');
    }
  }

  throw new Error(
    [
      'No browser driver found. Install one of these:',
      '',
      '  npm install --save-exact puppeteer     (recommended, downloads its own Chrome)',
      '  npm install --save-exact playwright && npx playwright install chromium',
      '',
      'Run npm run doctor once it is installed.',
    ].join('\n')
  );
}

/**
 * Attach to a browser that is already running somewhere else.
 *
 * The case this exists for is a real Android phone: Chrome on the phone exposes
 * the DevTools protocol, adb forwards it to a port on this machine, and from
 * here it is the same protocol as a local browser. Real GPU, real thermal
 * behaviour, real Chrome, and CPU throttling still works because it is a
 * renderer-side feature rather than something the harness fakes.
 *
 * NOT YET TESTED ON A PHONE. I wrote this from the protocol documentation,
 * and `npm run verify:connect` exercises it against a local browser, but I
 * have not run it against a real Android phone yet. Run
 * `node tools/doctor.mjs --connect <url>` before trusting a single number from
 * it, and read phone-setup.md, which says what a phone result can and cannot
 * mean.
 */
export async function connectBrowser({ cdpUrl }) {
  const driver = loadDriver();

  if (driver.kind === 'playwright') {
    const browser = await driver.mod.chromium.connectOverCDP(cdpUrl);
    const contexts = browser.contexts();
    const context = contexts.length ? contexts[0] : await browser.newContext();
    const facade = {
      async newPage() {
        return context.newPage();
      },
      version: async () => (browser.version ? browser.version() : 'unknown'),
      async close() {
        // Do not close a browser we did not start. Someone is holding the phone.
        await browser.close().catch(() => {});
      },
    };
    return {
      browser: facade,
      meta: {
        driver: driver.source,
        driverKind: 'playwright',
        driverVersion: driver.version,
        browserBuild: String(await facade.version()),
        executablePath: 'remote',
        connectedTo: cdpUrl,
        remote: true,
        headful: true,
        softwareGl: false,
        args: [],
      },
      async close() {
        await facade.close();
      },
    };
  }

  const browser = await driver.mod.connect({ browserURL: cdpUrl });
  const build = await browser.version().catch(() => 'unknown');
  return {
    browser,
    meta: {
      driver: driver.source,
      driverKind: 'puppeteer',
      driverVersion: driver.version,
      browserBuild: build,
      executablePath: 'remote',
      connectedTo: cdpUrl,
      remote: true,
      headful: true,
      softwareGl: false,
      args: [],
    },
    async close() {
      await browser.disconnect().catch(() => {});
    },
  };
}

export async function launchBrowser({
  headful = false,
  softwareGl = false,
  extraArgs = [],
  profile = null,
} = {}) {
  const driver = loadDriver();

  const args = [...BASE_ARGS];
  if (softwareGl) args.push(...SOFTWARE_GL_ARGS);
  if (process.env.FBB_NO_SANDBOX === '1') {
    args.push('--no-sandbox', '--disable-dev-shm-usage');
  }
  if (headful && profile) {
    // Give the real window enough room that the viewport override is not
    // fighting a window smaller than the emulated device.
    args.push(`--window-size=${Math.max(profile.width, 480)},${profile.height + 120}`);
  }
  args.push(...extraArgs);

  return driver.kind === 'puppeteer'
    ? launchPuppeteer(driver, { headful, softwareGl, args })
    : launchPlaywright(driver, { headful, softwareGl, args });
}

async function launchPuppeteer(driver, { headful, softwareGl, args }) {
  const browser = await driver.mod.launch({
    headless: headful ? false : true,
    args,
    defaultViewport: null, // the profile sets metrics over CDP, not here
    protocolTimeout: 180000,
  });
  const build = await browser.version().catch(() => 'unknown');
  let executablePath = 'unknown';
  try {
    executablePath = browser.process()?.spawnfile || 'unknown';
  } catch {
    /* ignore */
  }
  return {
    browser,
    meta: {
      driver: driver.source,
      driverKind: 'puppeteer',
      driverVersion: driver.version,
      browserBuild: build,
      executablePath,
      headful,
      softwareGl,
      args,
    },
    async close() {
      await browser.close().catch(() => {});
    },
  };
}

/**
 * playwright creates a context per browser, and pages live inside contexts.
 * The facade hides that, because everything above this line only wants
 * newPage(). viewport is null so that Emulation.setDeviceMetricsOverride sent
 * over CDP is the only thing deciding the viewport, rather than two systems
 * fighting over it.
 */
async function launchPlaywright(driver, { headful, softwareGl, args }) {
  const browser = await driver.mod.chromium.launch({
    headless: !headful,
    args,
  });
  const context = await browser.newContext({ viewport: null });
  const build = browser.version ? browser.version() : 'unknown';
  let executablePath = 'unknown';
  try {
    executablePath = driver.mod.chromium.executablePath();
  } catch {
    /* ignore */
  }

  const facade = {
    async newPage() {
      return context.newPage();
    },
    version: async () => build,
    async close() {
      await context.close().catch(() => {});
      await browser.close().catch(() => {});
    },
  };

  return {
    browser: facade,
    meta: {
      driver: driver.source,
      driverKind: 'playwright',
      driverVersion: driver.version,
      browserBuild: typeof build === 'string' ? build : String(build),
      executablePath,
      headful,
      softwareGl,
      args,
    },
    async close() {
      await facade.close();
    },
  };
}
