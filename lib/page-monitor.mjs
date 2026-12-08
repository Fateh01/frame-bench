// The in-page monitor.
//
// Installed with Page.addScriptToEvaluateOnNewDocument so it is running before
// any page script, which matters for two reasons: it has to capture the very
// first frame after navigation, and it has to grab a private reference to
// requestAnimationFrame before the page can wrap it.
//
// What it collects:
//   - a timestamp for every rAF callback it is served (the main-thread frame
//     series, which is the one we already know can be blind to compositor cost)
//   - long tasks from PerformanceObserver
//   - how many times the page itself asked for a frame, which is how settle
//     detection works without our own loop keeping the count permanently alive
//
// Everything is a flat buffer with timestamps. Phases are slices taken by the
// runner afterwards, not start/stop calls, so two phases can never disagree
// about where a boundary was.

export const MONITOR_SOURCE = `
(() => {
  if (window.__fbbMonitor) return;

  const RAW_RAF = window.requestAnimationFrame.bind(window);
  const RAW_CAF = window.cancelAnimationFrame.bind(window);

  const state = {
    version: 2,
    startedAt: performance.now(),
    frames: [],          // rAF callback timestamps, ms on the performance timeline
    longTasks: [],       // { start, duration }
    externalRafCalls: 0, // how many times the page asked for a frame
    lastExternalRafAt: -1,
    longTaskSupported: false,
    errors: [],
    capped: false,
  };

  const FRAME_CAP = 500000;

  // Count the page's own frame requests. Our loop uses RAW_RAF so it never
  // shows up in this number. Without the split, "has the page settled" would
  // always answer no, because the monitor itself never stops asking.
  window.requestAnimationFrame = function (cb) {
    state.externalRafCalls++;
    state.lastExternalRafAt = performance.now();
    return RAW_RAF(cb);
  };
  window.cancelAnimationFrame = function (id) { return RAW_CAF(id); };

  function tick(ts) {
    if (state.frames.length < FRAME_CAP) {
      state.frames.push(ts);
    } else {
      state.capped = true;
    }
    RAW_RAF(tick);
  }
  RAW_RAF(tick);

  try {
    const po = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        state.longTasks.push({ start: e.startTime, duration: e.duration });
      }
    });
    po.observe({ type: 'longtask', buffered: true });
    state.longTaskSupported = true;
  } catch (err) {
    // Safari has no longtask entry type at all. On a desktop Chromium run this
    // should never fire, and if it does the result is marked rather than
    // reporting a blocking time of zero.
    state.longTaskSupported = false;
    state.errors.push('longtask-observer-unavailable: ' + String(err && err.message));
  }

  window.addEventListener('error', (e) => {
    state.errors.push('page-error: ' + String(e && e.message));
  });
  window.addEventListener('unhandledrejection', (e) => {
    state.errors.push('page-rejection: ' + String(e && e.reason));
  });

  window.__fbbMonitor = {
    now: () => performance.now(),
    snapshot: () => ({
      version: state.version,
      now: performance.now(),
      frameCount: state.frames.length,
      externalRafCalls: state.externalRafCalls,
      lastExternalRafAt: state.lastExternalRafAt,
      longTaskCount: state.longTasks.length,
      longTaskSupported: state.longTaskSupported,
      capped: state.capped,
      errors: state.errors.slice(),
      heapUsed: (performance.memory && performance.memory.usedJSHeapSize) || null,
    }),
    // Slice by timestamp. Inclusive of t0, exclusive of t1.
    slice: (t0, t1) => ({
      frames: state.frames.filter((t) => t >= t0 && t < t1),
      longTasks: state.longTasks
        .filter((lt) => lt.start + lt.duration > t0 && lt.start < t1)
        .map((lt) => ({
          start: lt.start,
          duration: lt.duration,
          // A long task straddling the window boundary only counts for the part
          // inside the window.
          overlapMs: Math.min(lt.start + lt.duration, t1) - Math.max(lt.start, t0),
        })),
      longTaskSupported: state.longTaskSupported,
      capped: state.capped,
      errors: state.errors.slice(),
    }),
    // Close a phase window on a frame, not on a clock reading.
    //
    // The runner used to end a phase at performance.now() taken straight after
    // the action returned. That evaluate is queued on the main thread behind
    // the page's own handler, so after a blocking click it raced the next rAF
    // callback. When the clock reading won, the frame that ENDS the stall
    // landed at or after t1, the slice dropped it, and the gap the phase exists
    // to measure disappeared: the interactive gate row reported a 15ms worst
    // gap instead of 300ms, in two runs out of three. Ending the window on the
    // first frame at or after the action makes the boundary deterministic. It
    // costs one frame of window.
    //
    // Resolves { ts, waited } or null if no frame arrived before the deadline.
    nextFrameAtOrAfter: (t, timeoutMs) => new Promise((resolve) => {
      let done = false;
      const finish = (v) => { if (!done) { done = true; resolve(v); } };

      const scanFrom = (from) => {
        for (let i = from; i < state.frames.length; i++) {
          if (state.frames[i] >= t) return state.frames[i];
        }
        return null;
      };

      // Frames are monotonic, so walk back from the end rather than scanning a
      // buffer that is allowed to hold half a million entries.
      let idx = state.frames.length;
      while (idx > 0 && state.frames[idx - 1] >= t) idx--;
      const already = scanFrom(idx);
      if (already !== null) { finish({ ts: already, waited: false }); return; }

      const from = state.frames.length;
      const poll = () => {
        const hit = scanFrom(from);
        if (hit !== null) { finish({ ts: hit, waited: true }); return; }
        RAW_RAF(poll);
      };
      RAW_RAF(poll);

      // A page being served no frames at all would never run the poll, so the
      // timer is the floor. It is not the mechanism.
      setTimeout(() => finish(null), timeoutMs > 0 ? timeoutMs : 1000);
    }),
    externalRafCalls: () => state.externalRafCalls,
    lastExternalRafAt: () => state.lastExternalRafAt,
  };
})();
`;

export async function installMonitor(cdp) {
  await cdp.require('Page.addScriptToEvaluateOnNewDocument', {
    source: MONITOR_SOURCE,
  });
}

export async function monitorPresent(page) {
  return page.evaluate(() => !!window.__fbbMonitor).catch(() => false);
}

export async function pageNow(page) {
  return page.evaluate(() => performance.now());
}

/**
 * The end of a phase window.
 *
 * Takes the moment the driver's action returned and gives back the timestamp of
 * the first frame at or after it, plus a hair, so that frame falls inside the
 * half-open slice [t0, t1). Every phase therefore ends on a frame the page
 * actually served, which is what makes the worst-gap number reproducible: the
 * frame that terminates a stall is always inside the window that contains the
 * stall.
 *
 * closedOn is recorded in the result:
 *   'frame'         the closing frame had already been served
 *   'frame-waited'  we waited for it, which is the blocking-handler case
 *   'timeout'       no frame arrived; window falls back to the clock reading
 */
export async function closeWindowOnFrame(page, actionEndedAt, timeoutMs = 1500) {
  const res = await page
    .evaluate(
      ([t, ms]) => window.__fbbMonitor.nextFrameAtOrAfter(t, ms),
      [actionEndedAt, timeoutMs]
    )
    .catch(() => null);

  if (res && typeof res.ts === 'number') {
    return {
      t1: res.ts + 0.0001,
      closedOn: res.waited ? 'frame-waited' : 'frame',
      closingFrameAt: res.ts,
    };
  }
  return { t1: actionEndedAt, closedOn: 'timeout', closingFrameAt: null };
}

export async function sliceMonitor(page, t0, t1) {
  return page.evaluate(
    ([a, b]) => window.__fbbMonitor.slice(a, b),
    [t0, t1]
  );
}

export async function snapshotMonitor(page) {
  return page.evaluate(() => window.__fbbMonitor.snapshot());
}

/**
 * Wait until the page stops asking for animation frames.
 *
 * Settle is defined as the page's own rAF request count staying flat for
 * quietMs. That is a much better signal than "wait 2 seconds", because a
 * component that is still building will keep requesting frames, and one that
 * has finished will stop.
 *
 * Returns { settled, waitedMs, reason }. A timeout is not an error, it just
 * means the page animates continuously, which is true of most of what we test.
 */
export async function waitForSettle(page, { quietMs = 400, timeoutMs = 8000 } = {}) {
  const startedAt = Date.now();
  let lastCount = -1;
  let quietSince = null;

  while (Date.now() - startedAt < timeoutMs) {
    const count = await page
      .evaluate(() => window.__fbbMonitor.externalRafCalls())
      .catch(() => null);
    if (count === null) {
      return { settled: false, waitedMs: Date.now() - startedAt, reason: 'monitor-gone' };
    }
    if (count === lastCount) {
      if (quietSince === null) quietSince = Date.now();
      if (Date.now() - quietSince >= quietMs) {
        return {
          settled: true,
          waitedMs: Date.now() - startedAt,
          reason: 'raf-quiet',
        };
      }
    } else {
      quietSince = null;
      lastCount = count;
    }
    await sleep(50);
  }
  return {
    settled: false,
    waitedMs: Date.now() - startedAt,
    reason: 'still-animating',
  };
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
