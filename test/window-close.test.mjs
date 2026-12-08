// Browser-free tests for how a phase window closes.
//
// Regression for the bug the 2026-08-28 Mac gate run exposed: the runner ended
// a phase at performance.now() taken straight after the action returned, and
// that evaluate races the next rAF callback behind a blocking handler. When the
// clock reading won, the frame that ENDS the stall fell outside the slice and
// the 300ms gap vanished. The interactive gate row reported a 15ms worst gap in
// two runs out of three.
//
// The monitor source is evaluated here in a synthetic environment with a
// hand-driven frame clock, so the ordering that used to be a race is something
// these tests set deliberately.

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { MONITOR_SOURCE, closeWindowOnFrame } from '../lib/page-monitor.mjs';
import { analyseFrames } from '../lib/metrics.mjs';

function makeMonitor() {
  let now = 0;
  let pending = [];

  const win = {
    requestAnimationFrame(cb) { pending.push(cb); return pending.length; },
    cancelAnimationFrame() {},
    addEventListener() {},
  };

  const context = {
    window: win,
    performance: { now: () => now },
    setTimeout,
    clearTimeout,
    // No PerformanceObserver: the monitor is meant to record that and carry on.
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(MONITOR_SOURCE, context);

  return {
    monitor: win.__fbbMonitor,
    // Serve one frame at ts. Callbacks run in registration order, which is the
    // order a browser uses too, so the monitor's own tick records the frame
    // before anything waiting on it looks for it.
    frame(ts) {
      now = ts;
      const due = pending;
      pending = [];
      for (const cb of due) cb(ts);
    },
    setClock(t) { now = t; },
  };
}

// A fake page whose evaluate runs the function against this monitor, which is
// what lets the real closeWindowOnFrame be tested rather than a copy of it.
function pageFor(env) {
  return {
    async evaluate(fn, arg) {
      const prev = globalThis.window;
      globalThis.window = { __fbbMonitor: env.monitor };
      try {
        return await fn(arg);
      } finally {
        globalThis.window = prev;
      }
    },
  };
}

test('a frame already served closes the window without waiting', async () => {
  const env = makeMonitor();
  env.frame(100);
  const res = await env.monitor.nextFrameAtOrAfter(50, 1000);
  assert.equal(res.ts, 100);
  assert.equal(res.waited, false);
});

test('the window waits for the frame that ends a stall', async () => {
  const env = makeMonitor();
  env.frame(16.7);
  env.frame(33.4);

  // The action returned at 340: the handler blocked from ~33 to ~333 and our
  // clock reading got serviced first. No frame has been served at or after it.
  const pendingClose = env.monitor.nextFrameAtOrAfter(340, 1000);

  // The frame that ends the stall arrives afterwards.
  env.frame(350.1);

  const res = await pendingClose;
  assert.equal(res.ts, 350.1);
  assert.equal(res.waited, true, 'this is the case that used to lose the race');
});

test('a page serving no frames at all times out rather than hanging', async () => {
  const env = makeMonitor();
  env.setClock(500);
  const res = await env.monitor.nextFrameAtOrAfter(500, 30);
  assert.equal(res, null);
});

test('closeWindowOnFrame reports how the boundary was decided', async () => {
  const env = makeMonitor();
  env.frame(100);
  const already = await closeWindowOnFrame(pageFor(env), 50, 1000);
  assert.equal(already.closedOn, 'frame');
  assert.equal(already.closingFrameAt, 100);
  assert.ok(already.t1 > 100, 'the closing frame has to be inside the half-open slice');

  const waiting = closeWindowOnFrame(pageFor(env), 140, 1000);
  env.frame(150);
  const waited = await waiting;
  assert.equal(waited.closedOn, 'frame-waited');

  const timedOut = await closeWindowOnFrame(pageFor(env), 900, 30);
  assert.equal(timedOut.closedOn, 'timeout');
  assert.equal(timedOut.t1, 900, 'a timeout falls back to the clock reading');
});

test('the 300ms stall survives the slice, which is the whole regression', async () => {
  const env = makeMonitor();
  const t0 = 0;
  // Six clean frames, then a 300ms block, then the frame that ends it.
  for (const ts of [0, 16.7, 33.4, 50.1, 66.8, 83.5]) env.frame(ts);
  const actionEndedAt = 384.0; // clock reading won the race
  const closingFrame = 385.2;
  env.frame(closingFrame);

  const oldWindow = env.monitor.slice(t0, actionEndedAt);
  const oldGap = analyseFrames(oldWindow.frames, actionEndedAt - t0).maxGapMs;
  assert.ok(oldGap < 20, `the old boundary hid the stall, saw ${oldGap}ms`);

  const close = await closeWindowOnFrame(pageFor(env), actionEndedAt, 1000);
  const newWindow = env.monitor.slice(t0, close.t1);
  const newGap = analyseFrames(newWindow.frames, close.t1 - t0).maxGapMs;
  assert.ok(
    newGap > 250,
    `the stall has to be inside the window it happened in, saw ${newGap}ms`
  );
  assert.equal(newWindow.frames.at(-1), closingFrame);
});

// A phase window too short to hold a gap.
//
// Regression for the 2026-08-28 smoke run, where setMode returned in 7.9ms
// because the component had nothing built to rebuild yet. One frame cannot
// contain a gap, every threshold came back unmeasured, and the phase was judged
// INVALID: instrument-unavailable, which threw away the five phases that had
// worked. The rule has to separate "nothing happened" from "nothing was drawn".

import { windowTooShortToJudge } from '../lib/runner.mjs';

test('a no-op phase is not applicable, not invalid', () => {
  const r = windowTooShortToJudge({ raf: { frameCount: 1 }, drawframe: { frameCount: 0 } }, 7.9);
  assert.equal(r.tooShort, true);
  assert.equal(r.mostFramesSeen, 1);
});

test('a long window with one frame is a real stall and stays judgeable', () => {
  const r = windowTooShortToJudge({ raf: { frameCount: 1 } }, 5000);
  assert.equal(r.tooShort, false, 'a page that drew once in five seconds has failed, not idled');
});

test('a short window that still holds two frames is judged normally', () => {
  const r = windowTooShortToJudge({ raf: { frameCount: 2 } }, 33);
  assert.equal(r.tooShort, false);
});

test('unavailable instruments do not count as frames seen', () => {
  const r = windowTooShortToJudge(
    { raf: { frameCount: 1 }, drawframe: { unavailable: 'tracing-failed' } },
    10
  );
  assert.equal(r.tooShort, true);
  assert.equal(r.mostFramesSeen, 1);
});
