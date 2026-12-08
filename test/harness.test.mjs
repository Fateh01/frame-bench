// Browser-free tests for the parts of the harness that can be checked without
// launching anything: the profile table, the action script parser, the throttle
// check, instrument selection and divergence.

import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILES, PROFILE_IDS, resolveProfiles, getProfile, SLOW_4G } from '../lib/profiles.mjs';
import { validateActionScript, ACTION_VERBS } from '../lib/drivers/actions.mjs';
import { checkThrottle } from '../lib/calibrate.mjs';
import { combineForVerdict, measureDivergence } from '../lib/runner.mjs';
import { summariseCell } from '../lib/results.mjs';

test('the profile table is the one that was settled', () => {
  assert.deepEqual(PROFILE_IDS, ['desk', 'ios-specs', 'mid', 'low']);
  assert.equal(PROFILES.mid.dpr, 2.625);
  assert.equal(PROFILES.low.cpu, 6);
  assert.equal(PROFILES['ios-specs'].memory, null, 'iOS does not expose deviceMemory');
  assert.equal(PROFILES.desk.publishable, false, 'desk is a sanity check, not a result');
  for (const id of ['ios-specs', 'mid', 'low']) {
    assert.equal(PROFILES[id].network, SLOW_4G, `${id} keeps Slow 4G`);
  }
});

test('there is no profile named after a phone', () => {
  for (const id of PROFILE_IDS) {
    assert.ok(
      !/iphone|pixel|galaxy|ipad/i.test(id),
      `"${id}" names a device the harness is not running on`
    );
  }
});

test('resolveProfiles handles all, publishable and explicit lists', () => {
  assert.equal(resolveProfiles('all').length, 4);
  assert.deepEqual(resolveProfiles('publishable').map((p) => p.id), ['ios-specs', 'mid', 'low']);
  assert.deepEqual(resolveProfiles('mid,low').map((p) => p.id), ['mid', 'low']);
  assert.throws(() => getProfile('iphone14'));
});

test('an unknown action verb is a hard error, never a skip', () => {
  assert.throws(
    () => validateActionScript([{ teleport: '#thing' }], 'test'),
    /exactly one verb/
  );
});

test('a valid action script passes and every documented verb is accepted', () => {
  const script = [
    { settle: 1000 },
    { click: '#play' },
    { drag: 'input[type=range]', from: 0, to: 1, steps: 60 },
    { hover: '.card' },
    { scrollGesture: { distance: 4000, velocity: 900 } },
    { key: 'ArrowRight', repeat: 10 },
    { wait: 250 },
    { type: { selector: '#q', text: 'hello' } },
  ];
  assert.equal(validateActionScript(script, 'test'), true);
  assert.equal(script.length, ACTION_VERBS.length);
});

test('a malformed drag or scrollGesture is rejected at load', () => {
  assert.throws(() => validateActionScript([{ drag: '#s' }], 't'), /numeric from and to/);
  assert.throws(() => validateActionScript([{ scrollGesture: {} }], 't'), /distance, velocity/);
  assert.throws(() => validateActionScript([{ click: '#a', kind: 'sideways' }], 't'), /steady/);
  assert.throws(() => validateActionScript([], 't'), /non-empty/);
});

test('an unthrottled run is caught by the calibration ratio', () => {
  // The failure this exists for: emulation was rejected, the run went at full
  // speed, and nothing in the output said so.
  const unthrottled = checkThrottle({ calibrationMs: 102, baseline1xMs: 100, requestedRate: 6 });
  assert.equal(unthrottled.ok, false);
  assert.equal(unthrottled.reason, 'throttle-not-applied');

  const throttled = checkThrottle({ calibrationMs: 420, baseline1xMs: 100, requestedRate: 6 });
  assert.equal(throttled.ok, true);

  const noBaseline = checkThrottle({ calibrationMs: 420, baseline1xMs: null, requestedRate: 6 });
  assert.equal(noBaseline.ok, false, 'no baseline means the check could not run, which is not a pass');

  const oneX = checkThrottle({ calibrationMs: 100, baseline1xMs: 100, requestedRate: 1 });
  assert.equal(oneX.ok, true);
  assert.equal(oneX.checked, false);
});

test('a verdict is judged on whichever instrument saw the most trouble', () => {
  // The compositor is struggling and script is being served on time. Judging on
  // the main-thread series alone would pass this. This is the Vitrine shape.
  const compositorStall = {
    raf: { frameCount: 600, droppedPct: 0, droppedPctRaw: 0, p95IntervalMs: 16.8, worstIntervalMs: 20, maxGapMs: 20, sampleTooSmall: false, windowMs: 10000, windowFrames: 600 },
    drawframe: { frameCount: 40, missedFrames: 560, droppedPct: 93, droppedPctRaw: 93, p95IntervalMs: 210, worstIntervalMs: 400, maxGapMs: 400, sampleTooSmall: false, windowMs: 10000, windowFrames: 600, notes: [] },
  };
  const a = combineForVerdict(compositorStall, 'steady');
  assert.equal(a.ok, true);
  assert.equal(a.metrics.droppedPct, 93);
  assert.equal(a.sources.droppedPct, 'drawframe');

  // The main thread is blocked and the compositor carries on animating. Judging
  // on presented frames alone would pass this. Measured on the interactive
  // fixture: a 300ms block showed as a 33ms gap on DrawFrame.
  const mainThreadBlock = {
    raf: { frameCount: 30, droppedPct: 40, droppedPctRaw: 40, p95IntervalMs: 60, worstIntervalMs: 305, maxGapMs: 305, sampleTooSmall: false, windowMs: 10000, windowFrames: 600 },
    drawframe: { frameCount: 590, missedFrames: 4, droppedPct: 0.7, droppedPctRaw: 0.7, p95IntervalMs: 17, worstIntervalMs: 33, maxGapMs: 33, sampleTooSmall: false, windowMs: 10000, windowFrames: 600, notes: [] },
  };
  const b = combineForVerdict(mainThreadBlock, 'steady');
  assert.equal(b.metrics.maxGapMs, 305);
  assert.equal(b.sources.maxGapMs, 'raf');
  assert.equal(b.metrics.droppedPct, 40);
});

test('an explicit --primary uses that instrument alone', () => {
  const both = {
    raf: { frameCount: 600, droppedPct: 0, droppedPctRaw: 0, p95IntervalMs: 16.8, worstIntervalMs: 20, maxGapMs: 20, sampleTooSmall: false, windowMs: 10000 },
    drawframe: { frameCount: 40, missedFrames: 560, droppedPct: 93, droppedPctRaw: 93, p95IntervalMs: 210, worstIntervalMs: 400, maxGapMs: 400, sampleTooSmall: false, windowMs: 10000, notes: [] },
  };
  const r = combineForVerdict(both, 'steady', 'raf');
  assert.deepEqual(r.usable, ['raf']);
  assert.equal(r.metrics.droppedPct, 0);
});

test('an instrument that errored is not used, and screencast is never used', () => {
  const errored = {
    raf: { frameCount: 600, droppedPct: 1, droppedPctRaw: 1, p95IntervalMs: 17, worstIntervalMs: 25, maxGapMs: 25, sampleTooSmall: false, windowMs: 10000 },
    drawframe: { frameCount: 0, notes: ['drawframe-error: no stream'] },
    screencast: { frameCount: 500, droppedPct: 80, droppedPctRaw: 80, p95IntervalMs: 300, worstIntervalMs: 900, maxGapMs: 900, sampleTooSmall: false, windowMs: 10000, notes: [] },
  };
  const r = combineForVerdict(errored, 'steady');
  assert.deepEqual(r.usable, ['raf'], 'screencast coalesces frames and is not a timing instrument');
  assert.equal(r.metrics.worstIntervalMs, 25);
});

test('a page nothing drew for cannot be judged', () => {
  const none = { raf: { frameCount: 0, missedFrames: 0 }, drawframe: { unavailable: 'x' } };
  const r = combineForVerdict(none, 'steady');
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'never-drew-a-frame');
});

test('a short window reports no percentage and leaves the refusal to judgePhase', () => {
  const tiny = {
    raf: { frameCount: 31, sampleTooSmall: true, droppedPct: null, droppedPctRaw: 0, maxGapMs: 20, windowMs: 517, windowFrames: 31 },
    drawframe: { frameCount: 30, sampleTooSmall: true, droppedPct: null, droppedPctRaw: 0, maxGapMs: 20, windowMs: 517, windowFrames: 31, notes: [] },
  };
  const r = combineForVerdict(tiny, 'steady');
  assert.equal(r.ok, true, 'the numbers exist, what is missing is the percentage');
  assert.equal(r.metrics.droppedPct, null);
  assert.equal(r.metrics.sampleTooSmall, true);
});

test('a slow page whose presented sample is huge is still judged on it', () => {
  // 11 presented frames and 444 dropped in 8 seconds. An observed-frame rule
  // would have excluded the instrument that is telling the truth.
  const slow = {
    raf: { frameCount: 11, missedFrames: 440, droppedPct: 97.5, droppedPctRaw: 97.5, p95IntervalMs: 700, worstIntervalMs: 900, maxGapMs: 900, sampleTooSmall: false, windowMs: 8000, windowFrames: 480 },
    drawframe: { frameCount: 11, missedFrames: 444, droppedPct: 97.6, droppedPctRaw: 97.6, p95IntervalMs: 720, worstIntervalMs: 950, maxGapMs: 950, sampleTooSmall: false, windowMs: 8000, windowFrames: 480, notes: [] },
  };
  const r = combineForVerdict(slow, 'steady');
  assert.equal(r.ok, true);
  assert.equal(r.metrics.droppedPct, 97.6);
});

test('divergence is the Vitrine detector', () => {
  // Script served on time, compositor struggling. This is exactly the shape of
  // the 2026-08-25 Vitrine result, and it has to be visible as a number.
  const d = measureDivergence({
    raf: { droppedPctRaw: 0 },
    drawframe: { droppedPctRaw: 31.4 },
  });
  assert.equal(d.points, 31.4);
  assert.equal(d.mainThread, 0);
  assert.equal(d.presented, 31.4);

  assert.equal(measureDivergence({ raf: { droppedPctRaw: 0 } }), null);
  assert.equal(
    measureDivergence({ raf: { droppedPctRaw: 0 }, drawframe: { unavailable: 'x' } }),
    null
  );
});

test('a cell where most runs were INVALID does not get a median', () => {
  const runs = [
    { status: 'INVALID', invalidReasons: ['no-driver'], note: 'nothing to drive', phases: [] },
    { status: 'INVALID', invalidReasons: ['no-driver'], note: null, phases: [] },
    { status: 'MEASURED', verdict: 'PASS', invalidReasons: [], phases: [], provenance: {} },
  ];
  const cell = summariseCell(runs);
  assert.equal(cell.status, 'INVALID');
  assert.equal(cell.verdict, null);
  assert.deepEqual(cell.invalidReasons, ['no-driver']);
});

test('a cell where every run was measured reports a verdict', () => {
  const phase = {
    name: 'scroll-down',
    kind: 'steady',
    judgedOn: { droppedPct: 'raf', p95IntervalMs: 'raf' },
    judgingInstruments: ['raf'],
    verdict: 'PASS',
    detail: { coveragePct: 99.4 },
    divergence: { points: 0.2 },
    judged: {
      droppedPct: 1, p95IntervalMs: 17, worstIntervalMs: 40,
      maxGapMs: 40, frameCount: 600,
    },
    instruments: { raf: { blockingMs: 20 } },
  };
  const runs = [0, 1, 2].map(() => ({
    status: 'MEASURED', verdict: 'PASS', invalidReasons: [],
    phases: [phase], provenance: { calibration: { calibrationMs: 300 } },
  }));
  const cell = summariseCell(runs);
  assert.equal(cell.status, 'MEASURED');
  assert.equal(cell.verdict, 'PASS');
  assert.equal(cell.phases['scroll-down'].droppedPct.median, 1);
  assert.equal(cell.phases['scroll-down'].coveragePct.median, 99.4);
});
