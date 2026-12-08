// Frame sources.
//
// All three run at once over the same window, so a comparison between them is
// never a comparison between two different runs. That is what makes the
// compositor probe possible: rAF and DrawFrame disagreeing about the same
// seconds is evidence, rAF and DrawFrame disagreeing across two runs is not.
//
// Contract:
//   id
//   available(ctx)            -> { ok, reason }
//   startRun(ctx)             -> called once BEFORE navigation
//   afterNavigation(ctx)      -> called once after load, before phases
//   stopRun(ctx)              -> called once after all phases
//   framesIn(ctx, t0, t1)     -> { frames: number[], notes: string[] }
//                                timestamps on the page performance.now scale
//
// The split between startRun and afterNavigation exists because tracing has to
// be running before the navigation to capture the cold load, but the clock
// alignment mark can only be laid down once the new document exists.
//
// Adding a fourth frame source means adding a file here and nothing else. It
// does not touch drivers, thresholds or the results writer.

import { sliceMonitor } from '../page-monitor.mjs';
import {
  startTracing,
  stopTracing,
  buildClockOffset,
  extractDrawFrames,
  extractCompositorWork,
  FRAME_CATEGORIES,
} from '../trace.mjs';

const ALIGN_MARK = 'fbb:align';

/* ------------------------------------------------------------------ raf --- */

export function rafInstrument() {
  let sliceCache = null;
  return {
    id: 'raf',
    kind: 'main-thread',
    async available() {
      return { ok: true, reason: null };
    },
    async startRun() {
      sliceCache = null;
    },
    async afterNavigation() {},
    async stopRun() {},
    async framesIn(ctx, t0, t1) {
      const slice = await sliceMonitor(ctx.page, t0, t1);
      sliceCache = slice;
      return {
        frames: slice.frames,
        longTasks: slice.longTasks,
        longTaskSupported: slice.longTaskSupported,
        notes: slice.capped ? ['frame-buffer-capped'] : [],
      };
    },
    lastSlice: () => sliceCache,
  };
}

/* ----------------------------------------------------------- drawframe --- */

/**
 * Presented frames from the DevTools frames track.
 *
 * This is candidate A from the compositor question. It reports frames the
 * compositor produced, not frames script was served, which is the whole
 * distinction that made a 3,187 line template look identical to a blank page.
 */
export function drawFrameInstrument({ categories = FRAME_CATEGORIES } = {}) {
  let events = [];
  let clock = null;
  let error = null;
  let droppedFrameEvents = [];
  let partialFrameEvents = [];
  let droppedArgKeys = [];
  let drawFrames = [];

  return {
    id: 'drawframe',
    kind: 'presented',
    async available(ctx) {
      const r = await ctx.cdp.send('Tracing.getCategories');
      if (!r.ok) return { ok: false, reason: 'tracing-domain-unavailable' };
      const list = r.result?.categories || [];
      if (list.length && !list.includes('disabled-by-default-devtools.timeline.frame')) {
        return { ok: false, reason: 'frame-trace-category-missing' };
      }
      return { ok: true, reason: null };
    },
    async startRun(ctx) {
      events = [];
      clock = null;
      error = null;
      droppedFrameEvents = [];
      partialFrameEvents = [];
      droppedArgKeys = [];
      drawFrames = [];
      const started = await startTracing(ctx.cdp, categories);
      if (!started) error = 'Tracing.start failed';
    },
    async afterNavigation(ctx) {
      if (error) return;
      // The mark has to land in the document we are about to measure. Its
      // startTime is on that document's performance.now scale and its trace
      // timestamp is on the monotonic clock, so the pair fixes the offset for
      // the whole document, including frames that happened before the mark.
      ctx.alignMarkStartTime = await ctx.page.evaluate((name) => {
        performance.mark(name);
        const e = performance.getEntriesByName(name, 'mark');
        return e.length ? e[e.length - 1].startTime : null;
      }, ALIGN_MARK);
      if (ctx.alignMarkStartTime === null) {
        error = 'could not lay the alignment mark in the page';
      }
    },
    async stopRun(ctx) {
      if (error) return;
      const res = await stopTracing(ctx.cdp);
      if (res.error) {
        error = res.error.message;
        return;
      }
      events = res.events;
      clock = buildClockOffset(events, ALIGN_MARK, ctx.alignMarkStartTime);
      if (!clock) {
        error = 'alignment mark not found in trace, timestamps cannot be trusted';
        return;
      }
      const extracted = extractDrawFrames(events, clock);
      droppedFrameEvents = extracted.droppedFrameEvents;
      partialFrameEvents = extracted.partialFrameEvents || [];
      droppedArgKeys = extracted.droppedArgKeys || [];
      drawFrames = extracted.frames;
    },
    async framesIn(_ctx, t0, t1) {
      if (error) return { frames: [], notes: ['drawframe-error: ' + error] };
      const frames = drawFrames.filter((t) => t >= t0 && t < t1);
      const dropped = droppedFrameEvents.filter((t) => t >= t0 && t < t1);
      // Where in the window the trouble sits, one-second buckets from t0.
      // Diagnostic only, never judged. Drops piled into the first second say
      // the window opened before the page had finished its first paint. Drops
      // spread evenly say something is competing for the GPU the whole time.
      const buckets = Math.max(1, Math.ceil((t1 - t0) / 1000));
      const droppedBySecond = new Array(buckets).fill(0);
      for (const t of dropped) droppedBySecond[Math.min(buckets - 1, Math.floor((t - t0) / 1000))]++;
      const longGapsAt = [];
      for (let i = 1; i < frames.length; i++) {
        if (frames[i] - frames[i - 1] > 25) longGapsAt.push(Math.round(frames[i - 1] - t0));
      }
      return {
        frames,
        notes: [],
        droppedFrameEvents: dropped.length,
        partialFrameEvents: partialFrameEvents.filter((t) => t >= t0 && t < t1).length,
        droppedArgKeys,
        droppedBySecond,
        longGapsAt,
      };
    },
    // The independent ground truth. Duration of compositor draw work, not a
    // frame count, so it cannot be fooled by whatever fools a frame counter.
    // Only populated when the instrument was built with PROBE_CATEGORIES.
    compositorWork(t0, t1) {
      if (!clock || error) return null;
      return extractCompositorWork(events, clock, [t0, t1]);
    },
    error: () => error,
    rawEventCount: () => events.length,
  };
}

/* ---------------------------------------------------------- screencast --- */

/**
 * Candidate B. Counts frames the browser actually handed over as images.
 *
 * Two honest caveats, both of which belong in any result this produces:
 * screencast coalesces frames under load, and the capture itself costs
 * compositor time. It is a cruder instrument than DrawFrame and it perturbs
 * what it measures. Its most defensible use is answering "did this page draw
 * anything at all", which is the never-drew-a-frame check.
 */
export function screencastInstrument({ maxWidth = 240, maxHeight = 240, quality = 5 } = {}) {
  let frames = [];
  let timeOrigin = 0;
  let off = null;
  let started = false;

  return {
    id: 'screencast',
    kind: 'presented-approx',
    async available() {
      return { ok: true, reason: null };
    },
    async startRun() {
      frames = [];
    },
    async afterNavigation(ctx) {
      // Started after navigation on purpose. Reading timeOrigin before the new
      // document exists would give the previous document's origin and every
      // timestamp would be shifted by the navigation time.
      //
      // The cost of that choice: screencast does not cover the cold load. Any
      // transient verdict built on it would be missing its first frames, so the
      // runner does not use screencast for transient phases.
      timeOrigin = await ctx.page.evaluate(() => performance.timeOrigin);
      off = ctx.cdp.on('Page.screencastFrame', async (evt) => {
        // metadata.timestamp is seconds since epoch. Converting through the
        // page's timeOrigin puts it on the same scale as everything else.
        const tsMs = evt.metadata && typeof evt.metadata.timestamp === 'number'
          ? evt.metadata.timestamp * 1000 - timeOrigin
          : null;
        if (tsMs !== null) frames.push(tsMs);
        // Not acking stalls the stream after a few frames.
        await ctx.cdp.send('Page.screencastFrameAck', { sessionId: evt.sessionId });
      });
      const r = await ctx.cdp.send('Page.startScreencast', {
        format: 'jpeg',
        quality,
        maxWidth,
        maxHeight,
        everyNthFrame: 1,
      });
      started = r.ok;
    },
    async stopRun(ctx) {
      if (started) await ctx.cdp.send('Page.stopScreencast');
      if (off) off();
      off = null;
    },
    async framesIn(_ctx, t0, t1) {
      const inWindow = frames.filter((t) => t >= t0 && t < t1);
      return {
        frames: inWindow,
        notes: [
          'screencast coalesces frames under load and costs compositor time itself',
        ],
      };
    },
    total: () => frames.length,
  };
}

export const INSTRUMENTS = {
  raf: rafInstrument,
  drawframe: drawFrameInstrument,
  screencast: screencastInstrument,
};

export function buildInstruments(ids) {
  return ids.map((id) => {
    const factory = INSTRUMENTS[id];
    if (!factory) {
      throw new Error(
        `Unknown instrument "${id}". Known: ${Object.keys(INSTRUMENTS).join(', ')}`
      );
    }
    return factory();
  });
}
