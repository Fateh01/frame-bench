// Browser-free tests for the outcome rules.
//
// Every test in this file is a direct regression from the 2026-08-25 batch.
// If one of them starts failing, the harness has gone back to reporting
// verdicts on things it did not measure.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  judgePhase,
  rollUp,
  assertValidReason,
  INVALID_REASONS,
  STEADY_THRESHOLDS,
  TRANSIENT_THRESHOLDS,
} from '../lib/verdict.mjs';

const goodSteady = {
  frameCount: 600,
  windowMs: 10000,
  windowFrames: 600,
  sampleTooSmall: false,
  droppedPct: 1.2,
  droppedPctRaw: 1.2,
  p95IntervalMs: 17.1,
  worstIntervalMs: 40,
  maxGapMs: 40,
};
const goodLong = { longTaskCount: 2, blockingMs: 30, longestTaskMs: 70, longTaskSupported: true };

test('a clean steady window passes', () => {
  const j = judgePhase({ kind: 'steady', metrics: goodSteady, longTasks: goodLong });
  assert.equal(j.verdict, 'PASS');
});

test('a page that never drew a frame is INVALID, never PASS', () => {
  const j = judgePhase({
    kind: 'steady',
    metrics: { frameCount: 0, sampleTooSmall: true },
    longTasks: goodLong,
  });
  assert.equal(j.verdict, 'INVALID');
  assert.deepEqual(j.reasons, ['never-drew-a-frame']);
});

test('a scroll pass too short for a percentage is INVALID, never PASS', () => {
  // requiresFullSample defaults to true. A scroll pass or an idle observation
  // that came in under five seconds means the page was too short to measure.
  const j = judgePhase({
    kind: 'steady',
    metrics: { ...goodSteady, frameCount: 31, windowMs: 517, windowFrames: 31, sampleTooSmall: true, droppedPct: null },
    longTasks: goodLong,
  });
  assert.equal(j.verdict, 'INVALID');
  assert.deepEqual(j.reasons, ['sample-too-small']);
});

test('a short action window is judged on the worst gap, and says so', () => {
  // A drag is over in a second because that is how long a drag takes. Refusing
  // every window under five seconds would mean the action driver could never
  // produce a result. It gets the transient treatment and the downgrade is
  // recorded, because a pass that checked one threshold is not the same claim
  // as a pass that checked four.
  const j = judgePhase({
    kind: 'steady',
    requiresFullSample: false,
    metrics: {
      frameCount: 58, windowMs: 980, windowFrames: 59, sampleTooSmall: true,
      droppedPct: null, p95IntervalMs: 22, worstIntervalMs: 61, maxGapMs: 61,
    },
    longTasks: goodLong,
  });
  assert.equal(j.verdict, 'PASS');
  assert.equal(j.downgradedToTransient, true);
  assert.equal(j.judgedAs, 'transient');
  assert.equal(j.checks.length, 1);
  assert.equal(j.checks[0].metric, 'maxGapMs');
  assert.ok(/worst gap only/.test(j.note));
});

test('a downgraded window still fails on a gap over the transient limit', () => {
  const j = judgePhase({
    kind: 'steady',
    requiresFullSample: false,
    metrics: {
      frameCount: 58, windowMs: 980, windowFrames: 59, sampleTooSmall: true,
      droppedPct: null, maxGapMs: 620,
    },
    longTasks: goodLong,
  });
  assert.equal(j.verdict, 'FAIL');
  assert.equal(j.downgradedToTransient, true);
});

test('an unmeasurable threshold is INVALID, not a pass on the others', () => {
  // Safari has no long task API. blockingMs comes back null. Three thresholds
  // passing is not a pass.
  const j = judgePhase({
    kind: 'steady',
    metrics: goodSteady,
    longTasks: { longTaskCount: 0, blockingMs: null, longestTaskMs: null, longTaskSupported: false },
  });
  assert.equal(j.verdict, 'INVALID');
  assert.deepEqual(j.reasons, ['instrument-unavailable']);
});

test('each steady threshold fails on its own', () => {
  const cases = [
    ['droppedPct', { ...goodSteady, droppedPct: 5.1 }, goodLong],
    ['p95', { ...goodSteady, p95IntervalMs: 20.1 }, goodLong],
    ['worst', { ...goodSteady, worstIntervalMs: 100.1 }, goodLong],
  ];
  for (const [name, metrics, longTasks] of cases) {
    const j = judgePhase({ kind: 'steady', metrics, longTasks });
    assert.equal(j.verdict, 'FAIL', `${name} should have failed`);
  }
  const blocking = judgePhase({
    kind: 'steady',
    metrics: goodSteady,
    longTasks: { ...goodLong, blockingMs: 150.1 },
  });
  assert.equal(blocking.verdict, 'FAIL', 'blocking should have failed');
});

test('a transient window is judged on the worst gap only', () => {
  // A cold load with a 3% dropped-frame rate and a tiny sample is fine. The
  // same numbers in a steady window would be INVALID.
  const metrics = {
    frameCount: 40,
    windowMs: 900,
    windowFrames: 54,
    sampleTooSmall: true,
    droppedPct: null,
    droppedPctRaw: 12,
    p95IntervalMs: 60,
    worstIntervalMs: 380,
    maxGapMs: 380,
  };
  const j = judgePhase({ kind: 'transient', metrics, longTasks: goodLong });
  assert.equal(j.verdict, 'PASS');
  assert.equal(j.checks.length, 1, 'only one threshold applies to a transient window');
  assert.equal(j.checks[0].metric, 'maxGapMs');
});

test('a transient window fails on a gap over the declared limit', () => {
  const metrics = { frameCount: 40, sampleTooSmall: true, maxGapMs: TRANSIENT_THRESHOLDS.maxGapMs.max + 1 };
  const j = judgePhase({ kind: 'transient', metrics, longTasks: goodLong });
  assert.equal(j.verdict, 'FAIL');
});

test('INVALID beats FAIL beats PASS when rolling phases up', () => {
  const pass = { name: 'a', verdict: 'PASS', reasons: [] };
  const fail = { name: 'b', verdict: 'FAIL', reasons: [] };
  const invalid = { name: 'c', verdict: 'INVALID', reasons: ['no-driver'] };

  assert.equal(rollUp([pass, pass]).verdict, 'PASS');
  assert.equal(rollUp([pass, fail]).verdict, 'FAIL');
  assert.equal(rollUp([pass, fail, invalid]).verdict, 'INVALID');
  assert.equal(rollUp([]).verdict, 'INVALID', 'no phases means nothing was measured');
});

test('a run with one unmeasured phase does not get a verdict from the others', () => {
  const rolled = rollUp([
    { name: 'scroll-down', verdict: 'PASS', reasons: [] },
    { name: 'scroll-up', verdict: 'INVALID', reasons: ['coverage-below-minimum'] },
  ]);
  assert.equal(rolled.verdict, 'INVALID');
  assert.deepEqual(rolled.reasons, ['coverage-below-minimum']);
});

test('the INVALID reason list is closed', () => {
  assert.throws(() => assertValidReason('something-i-made-up'));
  for (const r of INVALID_REASONS) assert.equal(assertValidReason(r), r);
});

test('the declared thresholds are the ones METHODOLOGY says they are', () => {
  assert.equal(STEADY_THRESHOLDS.droppedPct.max, 5);
  assert.equal(STEADY_THRESHOLDS.p95IntervalMs.max, 20);
  assert.equal(STEADY_THRESHOLDS.worstIntervalMs.max, 100);
  assert.equal(STEADY_THRESHOLDS.blockingMs.max, 150);
  assert.equal(TRANSIENT_THRESHOLDS.maxGapMs.max, 400);
});
