// The calibration gate.
//
// Known-good and known-bad fixtures run before anything else. Every row here is
// a regression from something that actually happened, not a hypothetical.
//
// The gate runs in one shared browser. That is deliberately the cheaper context
// mode, because nothing the gate produces is a published number. It is a check
// on the instrument, not a measurement of a component.

import { launchBrowser } from './browser.mjs';
import { getProfile } from './profiles.mjs';
import { runOne } from './runner.mjs';
import { attachCdp } from './cdp.mjs';
import { installProfile } from './emulation.mjs';
import { installMonitor, sliceMonitor, sleep } from './page-monitor.mjs';
import { calibrate } from './calibrate.mjs';
import path from 'node:path';

export const GATE_EXPECTATIONS = [
  {
    fixture: 'light',
    path: 'fixtures/light/',
    profiles: ['desk'],
    mode: 'auto',
    expect: { status: 'MEASURED', verdict: 'PASS' },
    why: 'A cheap page has to pass. If this fails, the thresholds or the instrument are wrong.',
  },
  {
    fixture: 'heavy-mainthread',
    path: 'fixtures/heavy-mainthread/',
    profiles: ['desk', 'ios-specs', 'mid', 'low'],
    mode: 'auto',
    expect: { status: 'MEASURED', verdict: 'FAIL' },
    why: 'Blocking the main thread has to be caught on every profile including the unthrottled one.',
  },
  {
    fixture: 'compositor-cheap',
    path: 'fixtures/heavy-compositor/l0.html',
    profiles: ['desk'],
    mode: 'idle',
    expect: { status: 'MEASURED', verdict: 'PASS' },
    why: 'The cheap twin. Same DOM, same animation, no blur and no overdraw. If this fails the fixture is wrong, not the page under test.',
  },
  {
    fixture: 'compositor-heavy',
    path: 'fixtures/heavy-compositor/l4.html',
    profiles: ['desk'],
    mode: 'idle',
    expect: { status: 'MEASURED', verdict: 'FAIL' },
    why: 'Pure compositor cost, zero JavaScript. If this PASSES while the cheap twin also passes, the instrument is blind to compositor work and METHODOLOGY section 5 has to say a pass means main thread only.',
  },
  {
    fixture: 'no-scroll',
    path: 'fixtures/no-scroll/',
    profiles: ['desk'],
    mode: 'auto',
    expect: { status: 'INVALID', invalidReason: 'no-driver' },
    why: 'A page nothing can drive returns INVALID. Direct regression from the six false passes on 2026-08-25.',
  },
  {
    fixture: 'interactive',
    path: 'fixtures/interactive/',
    profiles: ['desk'],
    mode: 'actions',
    actions: [
      { settle: 400 },
      { click: '#block-300', name: 'block-300', kind: 'transient' },
      { settle: 400, name: 'after-block' },
    ],
    expect: { status: 'MEASURED', phaseGapAtLeast: { phase: 'block-300', ms: 250 } },
    why: 'A button that blocks for 300ms has to show up as a gap of roughly 300ms. Proves the action driver measures what it claims to.',
  },
  {
    fixture: 'actions-full',
    path: 'fixtures/interactive/',
    profiles: ['desk'],
    mode: 'actions',
    actions: [
      { settle: 300 },
      { hover: '.card:nth-child(3)', name: 'hover' },
      { drag: '#slider', from: 0, to: 1, steps: 60, name: 'drag' },
      { key: 'ArrowRight', repeat: 10, name: 'keys' },
      { scrollGesture: { distance: 2000, velocity: 900 }, name: 'flick' },
    ],
    readback: {
      sliderEvents: 'window.__fbbInteractive.sliderEvents()',
      keyEvents: 'window.__fbbInteractive.keyEvents()',
      scrollTop: '(document.scrollingElement || document.documentElement).scrollTop',
    },
    expect: {
      status: 'MEASURED',
      readbackAtLeast: { sliderEvents: 20, keyEvents: 10, scrollTop: 500 },
      someDowngraded: true,
    },
    why: 'Exercises drag, hover, key and scrollGesture, and checks with the page itself that the events landed. A verb the gate never runs is a verb nobody has tested.',
  },
  {
    fixture: 'api-component',
    path: 'fixtures/api-component/',
    profiles: ['desk'],
    mode: 'api',
    adapter: 'demo',
    expect: { status: 'MEASURED', phaseGapAtLeast: { phase: 'mode-switch', ms: 250 } },
    why: 'Runs the api driver against a component that exposes a surface with a known 300ms mode switch. Without this the api driver is code nobody has ever executed.',
  },
  {
    fixture: 'growing-page',
    path: 'fixtures/growing-page/',
    profiles: ['mid'],
    mode: 'scroll',
    expect: { status: 'MEASURED', coverageAtLeast: 98 },
    why: 'content-visibility cards render during the pass and the page grows. Direct regression from the 72% traversal.',
  },
  {
    fixture: 'touch-fallback',
    path: 'fixtures/light/',
    profiles: ['low'],
    mode: 'scroll',
    expect: { status: 'MEASURED', scrollGapBelow: 300, noFallbackInWindow: true },
    why: 'On builds where a touch gesture scrolls nothing, the driver used to find out inside the measured window. Nothing moved for about 0.9s, the compositor drew nothing, and a cheap page reported a 950ms stall on every touch profile. Found 2026-12-08. The touch check now happens before the window opens. Gap only, not the full verdict, because p95 on a 6x throttled cheap page sits near 20ms on a slow machine. The limit is 300ms, not 100. It is set well above any gap the fixed driver should leave and three times below the 950ms stall this row exists to catch.',
  },
];

export async function runGate({ server, args, repo, batchId }) {
  const session = await launchBrowser({
    headful: args.headful,
    softwareGl: args.softwareGl,
  });
  const rows = [];
  const selfChecks = [];
  const calibrationByProfile = {};

  try {
    const baseline1xMs = await baseline(session.browser, server, getProfile('desk'));

    // Clean calibration numbers, measured on the blank control page, one per
    // profile. Scraping these out of fixture runs does not work: the
    // heavy-mainthread fixture blocks the main thread five times a second, so
    // its calibration measures the fixture rather than the throttle, and the
    // scaling check ends up comparing two inflated numbers.
    for (const id of ['mid', 'low']) {
      calibrationByProfile[id] = await baseline(session.browser, server, getProfile(id));
    }

    for (const spec of GATE_EXPECTATIONS) {
      for (const profileId of spec.profiles) {
        const profile = getProfile(profileId);
        const target = {
          label: `${spec.fixture}`,
          url: server.url(spec.path),
          mode: spec.mode,
          actions: spec.actions || null,
          readback: spec.readback || null,
          idleMs: 8000,
        };
        const adapter = spec.adapter
          ? (await import(`file://${path.join(repo, 'adapters', `${spec.adapter}.mjs`)}`)).default
          : null;
        const run = await runOne({
          browser: session.browser,
          target,
          profile,
          adapter,
          baseline1xMs,
          primary: args.primary,
          instrumentIds: args.instruments.split(',').map((s) => s.trim()),
        });

        rows.push(evaluateRow(spec, profileId, run));
      }
    }

    // Self-check 1: the same file measured twice has to produce near-identical
    // numbers. If it does not, run-to-run noise is larger than the effects we
    // are claiming to measure and no A/B from this harness means anything.
    selfChecks.push(await sameFileTwice(session.browser, server, args, baseline1xMs));

    // Self-check 2: the throttle has to scale. If low at 6x and mid at 4x report
    // the same calibration number, throttling did not apply and every profile
    // difference in the batch is imaginary.
    selfChecks.push(throttleScales(calibrationByProfile));

    // Self-check 3: the display has to be running at the cadence METHODOLOGY
    // declares.
    //
    // This is not pedantry, it is the difference between two headlines. The
    // compositor counts its own dropped frames against whatever cadence the
    // renderer is actually running. On a 120Hz ProMotion Mac the trivial
    // control page reads about 4% dropped at 60Hz and enough to fail the gate
    // at 120Hz, and Vitrine read 42% at 120Hz and 11% at 60Hz. Same page, same
    // machine, same code. A benchmark whose headline number depends on an
    // ambient display setting is not measuring the component.
    selfChecks.push(await displayCadence(session.browser, server));
  } finally {
    await session.close();
  }

  const ok = rows.every((r) => r.ok) && selfChecks.every((c) => c.ok);
  return { ok, rows, selfChecks, batchId, calibrationByProfile };
}

function evaluateRow(spec, profileId, run) {
  const label = `${spec.fixture}/${profileId}`;
  const e = spec.expect;
  let ok = false;
  let got = '';

  if (run.status === 'INVALID') {
    got = `INVALID: ${run.invalidReasons.join(', ')}`;
  } else {
    got = `${run.status} ${run.verdict}`;
  }

  if (e.status === 'INVALID') {
    ok = run.status === 'INVALID' && run.invalidReasons.includes(e.invalidReason);
  } else if (e.verdict) {
    ok = run.status === 'MEASURED' && run.verdict === e.verdict;
  } else if (e.phaseGapAtLeast) {
    const phase = run.phases.find((p) => p.name === e.phaseGapAtLeast.phase);
    const gap = phase ? (phase.judged || {}).maxGapMs : null;
    got = `${run.status}, ${e.phaseGapAtLeast.phase} maxGap ${gap ?? 'n/a'}ms`;
    ok = run.status === 'MEASURED' && typeof gap === 'number' && gap >= e.phaseGapAtLeast.ms;
  } else if (e.readbackAtLeast) {
    const seen = run.provenance.readbackEnd || {};
    const misses = Object.entries(e.readbackAtLeast)
      .filter(([k, min]) => typeof seen[k] !== 'number' || seen[k] < min)
      .map(([k, min]) => `${k} ${JSON.stringify(seen[k])} < ${min}`);
    got = `${run.status}, ` +
      Object.entries(e.readbackAtLeast)
        .map(([k]) => `${k}=${JSON.stringify(seen[k])}`)
        .join(' ');
    const downgradeOk =
      !e.someDowngraded || run.phases.some((p) => p.downgradedToTransient);
    if (!downgradeOk) got += ' (no phase was downgraded, so that path was not exercised)';
    ok = run.status === 'MEASURED' && misses.length === 0 && downgradeOk;
  } else if (e.coverageAtLeast !== undefined) {
    const coverages = run.phases
      .map((p) => (p.detail ? p.detail.coveragePct : null))
      .filter((c) => typeof c === 'number');
    const worst = coverages.length ? Math.min(...coverages) : null;
    got = `${run.status}, worst coverage ${worst ?? 'n/a'}%`;
    ok = run.status === 'MEASURED' && worst !== null && worst >= e.coverageAtLeast;
  } else if (e.scrollGapBelow !== undefined) {
    const scrollPhases = run.phases.filter((p) => p.detail && p.detail.direction);
    const gaps = scrollPhases.map((p) => (p.judged || {}).maxGapMs).filter((g) => typeof g === 'number');
    const worst = gaps.length ? Math.max(...gaps) : null;
    const inWindow = scrollPhases.filter((p) => p.detail.gestureFallbackFrom).length;
    got = `${run.status}, worst scroll gap ${worst ?? 'n/a'}ms, fallbacks inside window ${inWindow}`;
    ok =
      run.status === 'MEASURED' &&
      scrollPhases.length > 0 &&
      worst !== null &&
      worst < e.scrollGapBelow &&
      (!e.noFallbackInWindow || inWindow === 0);
  }

  const hint = marginalMachineHint(spec, run, ok);

  return {
    fixture: label,
    expected: describeExpectation(e),
    got,
    ok,
    hint,
    why: spec.why,
    run,
  };
}

/**
 * Tell "this machine is marginal" apart from "the harness is broken".
 *
 * The light fixture failing on p95 alone, by a small margin, with a low
 * dropped-frame figure, is a statement about the computer rather than about the
 * harness or the page. Worth saying out loud, because the fix is different.
 */
function marginalMachineHint(spec, run, ok) {
  // compositor-cheap added 2026-12-08: on a 2-core cloud machine with software
  // raster it failed on p95 alone, 20.2 to 20.5ms with under 3% dropped, in
  // two gate runs out of five. Same pattern, same meaning, same advice.
  const cheap = spec.fixture === 'light' || spec.fixture === 'compositor-cheap';
  if (ok || !cheap || run.status !== 'MEASURED') return null;
  const steady = run.phases.filter((p) => p.kind === 'steady' && p.verdict === 'FAIL');
  if (!steady.length) return null;
  const onlyP95 = steady.every((p) =>
    (p.checks || []).every((c) => c.result !== 'FAIL' || c.metric === 'p95IntervalMs')
  );
  const worstP95 = Math.max(
    ...steady.map((p) => (p.judged || {}).p95IntervalMs || 0)
  );
  const worstDropped = Math.max(
    ...steady.map((p) => (p.judged || {}).droppedPct || 0)
  );
  if (onlyP95 && worstP95 < 26 && worstDropped < 3) {
    return (
      `Only p95 failed, at ${worstP95}ms against a 20ms threshold, with ${worstDropped}% dropped. ` +
      `That is this computer not quite holding 60fps on a cheap page, not a broken harness. ` +
      `Close everything else and try again. If it persists, every number from this machine is pessimistic and none of them should be published.`
    );
  }
  return null;
}

function describeExpectation(e) {
  if (e.status === 'INVALID') return `INVALID: ${e.invalidReason}`;
  if (e.verdict) return `MEASURED ${e.verdict}`;
  if (e.phaseGapAtLeast) return `gap >= ${e.phaseGapAtLeast.ms}ms`;
  if (e.readbackAtLeast) {
    return Object.entries(e.readbackAtLeast).map(([k, v]) => `${k}>=${v}`).join(' ');
  }
  if (e.coverageAtLeast !== undefined) return `coverage >= ${e.coverageAtLeast}%`;
  if (e.scrollGapBelow !== undefined) return `scroll gap < ${e.scrollGapBelow}ms`;
  return JSON.stringify(e);
}

async function sameFileTwice(browser, server, args, baseline1xMs) {
  const profile = getProfile('desk');
  const target = {
    label: 'selftest-a',
    url: server.url('fixtures/light/'),
    mode: 'scroll',
  };
  const a = await runOne({ browser, target, profile, baseline1xMs, primary: args.primary });
  const b = await runOne({
    browser,
    target: { ...target, label: 'selftest-b' },
    profile,
    baseline1xMs,
    primary: args.primary,
  });

  const pick = (r) => {
    const p = r.phases.find((x) => x.name === 'scroll-down');
    if (!p) return null;
    return (p.judged || {}).p95IntervalMs;
  };
  const pa = pick(a);
  const pb = pick(b);
  if (pa === null || pb === null || pa === undefined || pb === undefined) {
    return {
      name: 'same file in both slots',
      ok: false,
      detail: 'could not read p95 from one of the two runs',
    };
  }
  const delta = Math.abs(pa - pb);
  const tolerance = Math.max(3, pa * 0.25);
  return {
    name: 'same file in both slots',
    ok: delta <= tolerance,
    detail: `p95 ${pa}ms vs ${pb}ms, difference ${round2(delta)}ms, tolerance ${round2(tolerance)}ms`,
  };
}

function throttleScales(byProfile) {
  const mid = byProfile.mid;
  const low = byProfile.low;
  if (typeof mid !== 'number' || typeof low !== 'number') {
    return {
      name: 'throttle scales with requested rate',
      ok: false,
      detail: 'mid or low calibration missing, cannot compare',
    };
  }
  const ok = low > mid * 1.15;
  return {
    name: 'throttle scales with requested rate',
    ok,
    detail: `mid (4x) ${mid}ms, low (6x) ${low}ms. low has to be at least 15% slower.`,
  };
}

/**
 * Median frame interval on a blank page: the machine's real display cadence.
 *
 * Measured on blank.html rather than on a target, because a slow component is
 * slower than the display and would make a 60Hz screen look like a 6Hz one.
 * A blank page is served every frame the display offers.
 */
export async function displayCadence(browser, server) {
  const declaredMs = 16.667;
  const page = await browser.newPage();
  try {
    const cdp = await attachCdp(page, 'gate-cadence');
    await installMonitor(cdp);
    await installProfile(cdp, getProfile('desk'));
    await page.goto(server.url('fixtures/blank.html'), { waitUntil: 'load', timeout: 30000 });
    await sleep(400);
    const t0 = await page.evaluate(() => performance.now());
    await sleep(1500);
    const t1 = await page.evaluate(() => performance.now());
    const slice = await sliceMonitor(page, t0, t1);
    const intervals = [];
    for (let i = 1; i < slice.frames.length; i++) intervals.push(slice.frames[i] - slice.frames[i - 1]);
    if (intervals.length < 30) {
      return {
        name: 'display cadence matches METHODOLOGY',
        ok: false,
        detail: `only ${intervals.length} frame intervals on a blank page in 1.5s. The display cadence cannot be established, so no dropped-frame percentage from this machine means anything.`,
      };
    }
    intervals.sort((a, b) => a - b);
    const median = intervals[Math.floor(intervals.length / 2)];
    const hz = Math.round(1000 / median);
    const ok = Math.abs(median - declaredMs) / declaredMs <= 0.2;
    return {
      name: 'display cadence matches METHODOLOGY',
      ok,
      detail: ok
        ? `blank page served frames every ${round2(median)}ms (~${hz}Hz), METHODOLOGY declares ${declaredMs}ms (60Hz).`
        : `blank page served frames every ${round2(median)}ms (~${hz}Hz) and METHODOLOGY section 3 declares ${declaredMs}ms (60Hz). The compositor's dropped-frame count is measured against the real cadence, so every percentage from this machine would be against ${hz}Hz while the document says 60. Set the display to 60Hz (System Settings, Displays, turn ProMotion off) and re-run.`,
    };
  } finally {
    await page.close().catch(() => {});
  }
}

async function baseline(browser, server, profile) {
  const page = await browser.newPage();
  try {
    const cdp = await attachCdp(page, `gate-baseline-${profile.id}`);
    await installMonitor(cdp);
    await installProfile(cdp, profile);
    await page.goto(server.url('fixtures/blank.html'), { waitUntil: 'load', timeout: 30000 });
    // Median of three. One sample per profile failed the throttle self-check in
    // two gate runs out of three on a 2-core cloud machine (2026-12-08), where
    // single readings swung from 71 to 99ms at 6x. The throttle was working;
    // the check was reading one outlier.
    const samples = [];
    for (let i = 0; i < 3; i++) samples.push((await calibrate(page)).calibrationMs);
    samples.sort((a, b) => a - b);
    return samples[1];
  } finally {
    await page.close().catch(() => {});
  }
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
