// CDP Tracing helper.
//
// Two things this file is careful about.
//
// Clock alignment. Trace event timestamps are microseconds on a monotonic clock
// that has nothing to do with performance.now(). Rather than guess an offset, we
// drop a performance.mark() at each phase boundary. The mark shows up in the
// trace under blink.user_timing with a trace timestamp, and its startTime is
// readable from the performance timeline, so the pair gives an exact offset.
//
// Transport. Traces get large fast. ReturnAsStream plus IO.read is more code
// than ReportEvents but it does not drop events under load, and a trace that
// silently lost its DrawFrame records would look exactly like a page that never
// dropped a frame.

// Normal runs. Enough for DrawFrame, DroppedFrame and RasterTask, and small
// enough that a two minute batch does not produce a gigabyte of trace.
export const FRAME_CATEGORIES = [
  'blink.user_timing',
  'devtools.timeline',
  'disabled-by-default-devtools.timeline',
  'disabled-by-default-devtools.timeline.frame',
];

// The compositor probe only. cc and viz are verbose, and they are the only
// place the per-frame draw cost lives.
//
// Finding, measured rather than assumed: RasterTask is useless as a ground
// truth for backdrop-filter cost. Rasterisation happens once at load, and a
// transform animation over a blurred backdrop re-rasterises nothing. All the
// per-frame cost sits in DirectRenderer::DrawFrame, which went from a 2.6ms
// mean on the cheap rung to a 322ms mean on the expensive one in the same
// environment. That is the number to compare.
export const PROBE_CATEGORIES = [
  ...FRAME_CATEGORIES,
  'benchmark',
  'cc',
  'viz',
  'gpu',
];

export async function startTracing(cdp, categories = FRAME_CATEGORIES) {
  const r = await cdp.send('Tracing.start', {
    transferMode: 'ReturnAsStream',
    streamFormat: 'json',
    traceConfig: {
      recordMode: 'recordAsMuchAsPossible',
      includedCategories: categories,
      excludedCategories: ['*'],
    },
  });
  return r.ok;
}

export async function stopTracing(cdp, { timeoutMs = 60000 } = {}) {
  const completed = new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Tracing.tracingComplete never arrived')),
      timeoutMs
    );
    const off = cdp.on('Tracing.tracingComplete', (evt) => {
      clearTimeout(timer);
      off();
      resolve(evt);
    });
  });

  const r = await cdp.send('Tracing.end');
  if (!r.ok) return { events: [], error: r.error };

  const evt = await completed;
  if (!evt.stream) return { events: [], error: { message: 'no trace stream handle' } };

  const chunks = [];
  let eof = false;
  while (!eof) {
    const read = await cdp.send('IO.read', { handle: evt.stream, size: 1 << 20 });
    if (!read.ok) return { events: [], error: read.error };
    const { data, base64Encoded, eof: isEof } = read.result;
    chunks.push(base64Encoded ? Buffer.from(data, 'base64').toString('utf8') : data);
    eof = isEof;
  }
  await cdp.send('IO.close', { handle: evt.stream });

  const text = chunks.join('');
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    return { events: [], error: { message: 'trace JSON did not parse: ' + err.message } };
  }
  const events = Array.isArray(parsed) ? parsed : parsed.traceEvents || [];
  return { events, error: null };
}

/**
 * Find the trace-clock timestamp of a performance.mark by name.
 * Returns milliseconds on the trace clock, or null.
 */
export function findMarkTs(events, markName) {
  for (const e of events) {
    if (e.name !== markName) continue;
    if (typeof e.ts !== 'number') continue;
    // blink.user_timing marks are instant events. Anything else with this exact
    // name would be a collision, and the names are prefixed fbb: to avoid it.
    return e.ts / 1000;
  }
  return null;
}

/**
 * Build a converter from trace-clock ms to performance.now() ms using one
 * matched mark. Returns null if the mark is missing from the trace, which is
 * itself worth reporting rather than papering over.
 */
export function buildClockOffset(events, markName, markStartTimeMs) {
  const traceMs = findMarkTs(events, markName);
  if (traceMs === null || markStartTimeMs === null || markStartTimeMs === undefined) {
    return null;
  }
  const offset = traceMs - markStartTimeMs;
  return {
    offsetMs: offset,
    toPerfNow: (traceTsUs) => traceTsUs / 1000 - offset,
  };
}

/**
 * Presented-frame timestamps from the DevTools frames track.
 * DrawFrame is what the frames track in DevTools draws, and it reports frames
 * the compositor actually produced rather than frames script was served.
 */
export function extractDrawFrames(events, clock) {
  const out = [];
  const dropped = [];
  const partial = [];
  const argKeys = new Set();
  for (const e of events) {
    if (typeof e.ts !== 'number') continue;
    if (e.name === 'DrawFrame') out.push(clock.toPerfNow(e.ts));
    else if (e.name === 'DroppedFrame') {
      const args = e.args || {};
      for (const k of Object.keys(args)) argKeys.add(k);
      for (const k of Object.keys(args.data || {})) argKeys.add('data.' + k);
      // Chrome fires DroppedFrame for two different things. A frame that never
      // reached the screen, and a frame that did reach it, scrolled correctly,
      // but was missing a main-thread update (DevTools draws these as
      // "partially presented"). On a static page the second kind is invisible,
      // and the raf instrument already catches main-thread misses on a page
      // where it is not. So only the first kind counts as dropped here. If the
      // flag is absent on a browser build, every event counts, as before.
      const isPartial = Boolean(args.hasPartialUpdate ?? (args.data && args.data.hasPartialUpdate));
      (isPartial ? partial : dropped).push(clock.toPerfNow(e.ts));
    }
  }
  out.sort((a, b) => a - b);
  dropped.sort((a, b) => a - b);
  partial.sort((a, b) => a - b);
  return { frames: out, droppedFrameEvents: dropped, partialFrameEvents: partial, droppedArgKeys: [...argKeys] };
}

// The per-frame compositor draw cost. This is the ground truth the probe
// compares instruments against: a duration, not a frame count, so nothing that
// fools a frame counter can fool it.
//
// DirectRenderer::DrawFrame is the compositor drawing one frame, including
// backdrop filters. Display::DrawAndSwap wraps it. Both are recorded because
// names move between Chrome versions and a missing name has to be visible as
// zero events rather than as zero cost.
const DRAW_COST_NAMES = [
  'DirectRenderer::DrawFrame',
  'Display::DrawAndSwap',
  'DisplayScheduler::DrawAndSwap',
];
const DRAW_DETAIL_NAMES = ['DirectRenderer::DrawRenderPass', 'SoftwareRenderer::DoDrawQuad'];
const RASTER_NAMES = ['RasterTask', 'Rasterize', 'GPUTask', 'ImageDecodeTask'];

/**
 * Compositor and raster work inside a window.
 *
 * rasterMs is kept because it is the right ground truth for a page that keeps
 * re-painting. It is NOT the right one for a transform animation over a blurred
 * backdrop: that re-rasterises nothing and rasterMs comes back at zero while
 * the page is drowning. drawCostMeanMs is the number that moves in that case.
 */
export function extractCompositorWork(events, clock, window = null) {
  const byName = {};
  const inWindow = (e) => {
    if (!window || !clock) return true;
    const t = clock.toPerfNow(e.ts);
    return t >= window[0] && t <= window[1];
  };

  for (const e of events) {
    if (typeof e.dur !== 'number' || typeof e.ts !== 'number') continue;
    if (!inWindow(e)) continue;
    const bucket = (byName[e.name] = byName[e.name] || { n: 0, ms: 0 });
    bucket.n += 1;
    bucket.ms += e.dur / 1000;
  }

  const pick = (names) => {
    for (const n of names) {
      if (byName[n] && byName[n].n > 0) {
        return { name: n, count: byName[n].n, totalMs: round2(byName[n].ms), meanMs: round2(byName[n].ms / byName[n].n) };
      }
    }
    return null;
  };

  const draw = pick(DRAW_COST_NAMES);
  const detail = pick(DRAW_DETAIL_NAMES);
  const rasterMs = RASTER_NAMES.reduce((sum, n) => sum + (byName[n] ? byName[n].ms : 0), 0);
  const rasterCount = RASTER_NAMES.reduce((sum, n) => sum + (byName[n] ? byName[n].n : 0), 0);

  return {
    drawCostEvent: draw ? draw.name : null,
    drawCostMeanMs: draw ? draw.meanMs : null,
    drawCostTotalMs: draw ? draw.totalMs : null,
    drawCostCount: draw ? draw.count : 0,
    drawDetailEvent: detail ? detail.name : null,
    drawDetailMeanMs: detail ? detail.meanMs : null,
    rasterMs: round2(rasterMs),
    rasterCount,
    // Everything with a duration in the window, biggest first. Useful when a
    // Chrome update moves a name and the numbers above go null.
    top: Object.entries(byName)
      .map(([name, v]) => ({ name, count: v.n, totalMs: round2(v.ms), meanMs: round2(v.ms / v.n) }))
      .sort((a, b) => b.totalMs - a.totalMs)
      .slice(0, 12),
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
