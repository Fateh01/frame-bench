// The profile table. One place, no second copy anywhere in the harness.
//
// A profile is a claim about test conditions, so every field here has to be
// verifiable after the fact. That is why the result's provenance block re-reads
// devicePixelRatio, hardwareConcurrency and deviceMemory from inside the page
// instead of copying these numbers into the output.
//
// The fourth profile is called ios-specs, not iphone14. It is a Mac with spoofed
// navigator values. Naming it after a phone invites the claim "we tested on an
// iPhone 14", which is false and would poison every number next to it.

// Chrome DevTools renamed its old "Fast 3G" preset to "Slow 4G". The name moved,
// the numbers did not. These are written out in full so a reader can reproduce
// them without owning the same Chrome build.
export const SLOW_4G = {
  offline: false,
  // 1.6 Mbit/s down, expressed in bytes per second.
  downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8),
  // 750 Kbit/s up, expressed in bytes per second.
  uploadThroughput: Math.round((750 * 1024) / 8),
  latency: 562.5,
};

export const NO_NETWORK_THROTTLE = null;

/**
 * cpu            multiplier passed to Emulation.setCPUThrottlingRate
 * width/height   CSS pixels
 * dpr            deviceScaleFactor, fractional values are allowed
 * cores          value navigator.hardwareConcurrency is forced to
 * memory         value navigator.deviceMemory is forced to. null means the
 *                property is deleted entirely, which is what iOS Safari does.
 * mobile         sets the mobile flag in Emulation.setDeviceMetricsOverride,
 *                which changes viewport meta handling and scrollbar layout
 * touch          enables touch emulation, required for touch scroll gestures
 * network        SLOW_4G or NO_NETWORK_THROTTLE
 * publishable    whether a number from this profile may appear in published
 *                material. Enforced in the results writer, not just documented.
 */
export const PROFILES = {
  desk: {
    id: 'desk',
    cpu: 1,
    width: 1440,
    height: 900,
    dpr: 1,
    cores: 8,
    memory: 8,
    mobile: false,
    touch: false,
    network: NO_NETWORK_THROTTLE,
    publishable: false,
    note: 'Sanity only. A pass here means nothing about a phone.',
  },
  'ios-specs': {
    id: 'ios-specs',
    cpu: 1,
    width: 428,
    height: 926,
    dpr: 3,
    cores: 4,
    memory: null, // iOS does not expose deviceMemory at all
    mobile: true,
    touch: true,
    network: SLOW_4G,
    publishable: true,
    note: 'Spec-sniffing probe. Exists to show what a tier detector sees on iOS specs, not to simulate an iPhone.',
  },
  mid: {
    id: 'mid',
    cpu: 4,
    width: 412,
    height: 915,
    dpr: 2.625,
    cores: 6,
    memory: 4,
    mobile: true,
    touch: true,
    network: SLOW_4G,
    publishable: true,
    note: 'Mid-tier Android proxy.',
  },
  low: {
    id: 'low',
    cpu: 6,
    width: 360,
    height: 800,
    dpr: 2,
    cores: 4,
    memory: 2,
    mobile: true,
    touch: true,
    network: SLOW_4G,
    publishable: true,
    note: 'Low-tier Android proxy.',
  },
};

/**
 * A profile for a real phone reached over the DevTools protocol.
 *
 * Nothing about the screen or the hardware is overridden, because it is real.
 * The CPU throttle still applies if you ask for one, and so does the network
 * emulation. There is no viewport override, no dpr override and no navigator
 * spoofing, so the emulation verification step records what the device reported
 * instead of demanding it match a table.
 *
 * publishable is false. A phone spot check is context for the profile numbers,
 * never a row in the same table. METHODOLOGY section 7 says why.
 */
export function deviceProfile({ cpu = 1, network = null, label = 'device' } = {}) {
  return {
    id: label,
    realDevice: true,
    cpu,
    width: null,
    height: null,
    dpr: null,
    cores: null,
    memory: null,
    mobile: true,
    touch: true,
    network,
    publishable: false,
    note: 'Real hardware over the DevTools protocol. Not comparable with a spoofed profile.',
  };
}

export const PROFILE_IDS = Object.keys(PROFILES);

export function getProfile(id) {
  const p = PROFILES[id];
  if (!p) {
    throw new Error(
      `Unknown profile "${id}". Known profiles: ${PROFILE_IDS.join(', ')}`
    );
  }
  return p;
}

export function resolveProfiles(arg) {
  if (!arg || arg === 'all') return PROFILE_IDS.map(getProfile);
  if (arg === 'publishable') {
    return PROFILE_IDS.map(getProfile).filter((p) => p.publishable);
  }
  return String(arg)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(getProfile);
}
