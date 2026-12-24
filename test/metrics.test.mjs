// Browser-free tests for the metric definitions.
//
// These are the checks that catch a definition drifting. They run in about a
// second with no browser, so there is no excuse for not running them.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyseFrames,
  analyseLongTasks,
  percentile,
  aggregateAcrossRuns,
  VSYNC_MS,
  MIN_WINDOW_FRAMES,
  closeHarnessPauses,
} from '../lib/metrics.mjs';

function evenFrames(count, intervalMs, start = 0) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(start + i * intervalMs);
  return out;
}

test('a clean 60fps window reports zero dropped frames', () => {
  const frames = evenFrames(600, VSYNC_MS);
  const m = analyseFrames(frames, 600 * VSYNC_MS);
  assert.equal(m.sampleTooSmall, false);
  assert.equal(m.droppedPct, 0);
  assert.equal(m.missedFrames, 0);
  assert.ok(m.p95IntervalMs <= 17);
});

test('a window shorter than the floor refuses to report a percentage', () => {
  // This is a mistake from my first runs: 31 frames in 517ms reported "0% dropped".
  const frames = evenFrames(31, 16.7);
  const m = analyseFrames(frames, 517);
  assert.equal(m.sampleTooSmall, true);
  assert.equal(m.droppedPct, null, 'a percentage from half a second is not a measurement');
  assert.ok(m.droppedPctRaw !== null, 'the raw figure is still kept for instrument comparison');
});

test('a genuinely slow page is still measurable, not sample-too-small', () => {
  // 20fps for ten seconds. Only 200 observed frames, which an observed-frame
  // floor would have thrown out. The window covers 600 display frames, so the
  // sample is enormous and the percentage is meaningful.
  const frames = evenFrames(200, 50);
  const m = analyseFrames(frames, 10000);
  assert.equal(m.sampleTooSmall, false, 'the worse a page performs, the more likely a naive floor is to excuse it');
  assert.ok(m.droppedPct > 60, `expected heavy dropping, got ${m.droppedPct}%`);
  assert.equal(m.windowFrames, Math.round(10000 / VSYNC_MS));
});

test('a 17.9ms gap is a late frame, not a dropped one', () => {
  const frames = evenFrames(600, 17.9);
  const m = analyseFrames(frames, 600 * 17.9);
  assert.equal(m.missedFrames, 0, 'rounding, not flooring, is what makes this true');
});

test('a 33.4ms gap costs exactly one frame', () => {
  const frames = evenFrames(400, 33.4);
  const m = analyseFrames(frames, 400 * 33.4);
  assert.equal(m.missedFrames, 399);
  assert.ok(Math.abs(m.droppedPct - 50) < 1, `expected about 50%, got ${m.droppedPct}%`);
});

test('an empty frame list produces no percentage and no crash', () => {
  const m = analyseFrames([], 10000);
  assert.equal(m.frameCount, 0);
  assert.equal(m.droppedPct, null);
  assert.equal(m.worstIntervalMs, null);
});

test('the window floor is 300 display frames', () => {
  const justUnder = analyseFrames(evenFrames(200, VSYNC_MS), (MIN_WINDOW_FRAMES - 1) * VSYNC_MS);
  const justOver = analyseFrames(evenFrames(400, VSYNC_MS), (MIN_WINDOW_FRAMES + 1) * VSYNC_MS);
  assert.equal(justUnder.sampleTooSmall, true);
  assert.equal(justOver.sampleTooSmall, false);
});

test('blocking time is time over 50ms, and is null when unsupported', () => {
  const tasks = [
    { start: 0, duration: 120, overlapMs: 120 },
    { start: 500, duration: 60, overlapMs: 60 },
    { start: 900, duration: 40, overlapMs: 40 },
  ];
  const a = analyseLongTasks(tasks, true);
  assert.equal(a.blockingMs, 70 + 10 + 0);
  assert.equal(a.longTaskCount, 3);
  assert.equal(a.longestTaskMs, 120);

  const b = analyseLongTasks(tasks, false);
  assert.equal(b.blockingMs, null, 'no long task API means no blocking claim, not a claim of zero');
});

test('a long task straddling the window boundary only counts its overlap', () => {
  const a = analyseLongTasks([{ start: 0, duration: 400, overlapMs: 100 }], true);
  assert.equal(a.blockingMs, 50);
});

test('percentile uses nearest rank and never invents a value', () => {
  const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  assert.equal(percentile(values, 50), 5);
  assert.equal(percentile(values, 95), 10);
  assert.equal(percentile(values, 100), 10);
  assert.equal(percentile([], 95), null);
});

test('aggregation reports the max alongside the median', () => {
  // The 2026-08-25 case: a 250ms worst frame existed and the published figure
  // was 16.8ms because five worst frames were medianed.
  const agg = aggregateAcrossRuns([16.8, 16.7, 250, 16.9, 16.6]);
  assert.equal(agg.median, 16.8);
  assert.equal(agg.max, 250, 'the outlier is the whole reason the metric exists');
  assert.equal(agg.n, 5);
});

test('aggregation ignores nulls rather than treating them as zero', () => {
  const agg = aggregateAcrossRuns([null, 10, null, 20]);
  assert.equal(agg.n, 2);
  assert.equal(agg.median, 15);
  assert.equal(agg.max, 20);
});

test('a compositor that slowed itself down cannot hide its skipped frames', () => {
  // The 2026-12-09 case: 119 frames presented 66.67ms apart, 15fps, while the
  // compositor's own DroppedFrame count said 7. The gaps say 3 frames were
  // skipped between every pair, so the honest figure is about 75%.
  const frames = evenFrames(119, 4 * VSYNC_MS);
  const m = analyseFrames(frames, 119 * 4 * VSYNC_MS, { explicitDropped: 7 });
  assert.equal(m.missedFrames, 118 * 3);
  assert.ok(m.droppedPct > 74 && m.droppedPct < 76, `got ${m.droppedPct}`);
  assert.equal(m.droppedFrameSource, 'inferred-from-gaps, above the compositor count');
});

test('a compositor count above the gap count still wins', () => {
  // A dropped frame can leave no visible gap, so the compositor can see drops
  // the gaps miss. Taking the larger of the two must keep those.
  const frames = evenFrames(600, VSYNC_MS);
  const m = analyseFrames(frames, 600 * VSYNC_MS, { explicitDropped: 30 });
  assert.equal(m.missedFrames, 30);
  assert.equal(m.droppedFrameSource, 'compositor-dropped-frame-events');
});

test('a gesture restart pause is taken out of the series', () => {
  // 200 clean frames, a 100ms hole where the driver restarted, 200 more.
  const a = evenFrames(200, VSYNC_MS);
  const last = a[a.length - 1];
  const b = evenFrames(200, VSYNC_MS, last + 100);
  const r = closeHarnessPauses([...a, ...b], [last + 40]);
  assert.deepEqual(r.closed, [100]);
  const m = analyseFrames(r.frames, 400 * VSYNC_MS);
  assert.equal(m.missedFrames, 0);
  assert.ok(m.worstIntervalMs < 17, `worst ${m.worstIntervalMs}`);
});

test('a real stall that coincides with a restart is not hidden', () => {
  const a = evenFrames(200, VSYNC_MS);
  const last = a[a.length - 1];
  const b = evenFrames(200, VSYNC_MS, last + 300);
  const r = closeHarnessPauses([...a, ...b], [last + 40]);
  assert.deepEqual(r.closed, []);
  assert.deepEqual(r.leftOpen, [300]);
  const m = analyseFrames(r.frames, 400 * VSYNC_MS + 300);
  assert.ok(m.worstIntervalMs >= 300);
});

test('a page stall away from any restart is untouched', () => {
  const a = evenFrames(200, VSYNC_MS);
  const last = a[a.length - 1];
  const b = evenFrames(200, VSYNC_MS, last + 120);
  const r = closeHarnessPauses([...a, ...b], [10]);
  assert.equal(r.removedMs, 0);
  const m = analyseFrames(r.frames, 400 * VSYNC_MS + 120);
  assert.ok(m.worstIntervalMs >= 120);
});

test('no restarts means no change', () => {
  const f = evenFrames(300, VSYNC_MS);
  const r = closeHarnessPauses(f, undefined);
  assert.deepEqual(r.frames, f);
  assert.equal(r.removedMs, 0);
});

test('a gesture end and the next start in one gap close it once', () => {
  const a = evenFrames(200, VSYNC_MS);
  const last = a[a.length - 1];
  const b = evenFrames(100, VSYNC_MS, last + 100);
  const lastB = b[b.length - 1];
  const c = evenFrames(100, VSYNC_MS, lastB + 30);
  const r = closeHarnessPauses([...a, ...b, ...c], [last + 20, last + 60]);
  assert.deepEqual(r.closed, [100]);
  const m = analyseFrames(r.frames, 400 * VSYNC_MS + 30);
  assert.ok(m.worstIntervalMs >= 30 && m.worstIntervalMs < 31, `worst ${m.worstIntervalMs}`);
});

test('a gesture end reported after the release frame claims the hold before it', () => {
  // 200 frames, a 100ms hold, one release frame, then the report 15ms later.
  const a = evenFrames(200, VSYNC_MS);
  const last = a[a.length - 1];
  const release = last + 100;
  const tail = evenFrames(50, VSYNC_MS, release + 40);
  const r = closeHarnessPauses([...a, release, ...tail], [{ t: release + 15, lookbackMs: 60 }]);
  assert.deepEqual(r.closed.sort(), [100, 40].sort());
});

test('a lookback point never reaches a gap older than its lookback', () => {
  const a = evenFrames(200, VSYNC_MS);
  const last = a[a.length - 1];
  const b = evenFrames(20, VSYNC_MS, last + 100);
  const r = closeHarnessPauses([...a, ...b], [{ t: b[b.length - 1] + 5, lookbackMs: 60 }]);
  assert.deepEqual(r.closed, []);
});
