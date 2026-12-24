// Turning a list of frame timestamps into numbers.
//
// Every definition in this file is written out in METHODOLOGY.md. If you change
// one, METHODOLOGY has to change with it and every published result has to be
// re-run. That is the point of writing them down.

export const VSYNC_MS = 1000 / 60; // 16.667

// The sample floor.
//
// The rule is "no dropped-frame percentage below 300 frames in the window", and
// the obvious reading of that is "count the frames we saw". That reading is
// wrong and it took building the compositor fixture to notice.
//
// A page so slow it only presents 90 frames in ten seconds has an enormous and
// perfectly meaningful sample. Counting observed frames would call that
// sample-too-small and return INVALID, which would mean the worse a component
// performs the more likely it is to escape a verdict. So the floor is on how
// much time the window covers, expressed as the number of frames a healthy
// 60Hz display would have shown in it.
//
// The case the floor exists to kill is still killed: my first letter runs measured
// 517ms, which is 31 expected frames, far under the floor.
export const MIN_WINDOW_FRAMES = 300;
export const MIN_WINDOW_MS = MIN_WINDOW_FRAMES * VSYNC_MS; // about 5 seconds

// A separate, much lower guard. Something has to have drawn for a percentage to
// mean anything at all.
export const MIN_OBSERVED_FRAMES = 20;

export const LONG_TASK_THRESHOLD_MS = 50;

/**
 * A frame is late if the gap since the previous frame spans more than one
 * vsync. The number of frames it cost is round(gap / vsync) - 1, floored at 0.
 *
 * Rounding rather than flooring on purpose: a 17.9ms gap is one frame served a
 * little late, not a dropped frame, and flooring would count it as one.
 */
/**
 * Takes the harness's own pauses out of a frame series.
 *
 * A scroll driver that has to start a new gesture stops the page for a moment:
 * the old gesture ends, the driver reads where the page is, and a new touch
 * gesture takes about 100ms to start moving, with or without a CPU slowdown.
 * Nothing scrolls, so nothing is drawn, and the gap that leaves is the
 * harness's doing, not the page's. Found 2026-12-09: on touch profiles this put
 * a 90 to 117ms "worst frame" into every scroll result, a static text page
 * included, which is over the 100ms limit.
 *
 * pausePoints are page-clock times at which the driver sent a new gesture or
 * a gesture finished. A touch gesture sent with preventFling holds the finger
 * still before lifting it, so the page does not fling, and nothing is drawn
 * while it does. That hold is about 100ms and is also the harness's doing.
 * The frame gap that contains each point is shortened to one display frame,
 * and every later frame moves back by the same amount, so the window loses
 * exactly the time the harness was not scrolling. A gap longer than capMs is
 * left alone and counted: a page that stalls for 300ms when a gesture happens
 * to start still has to answer for the stall.
 */
export function closeHarnessPauses(frameTimestamps, pausePoints, { capMs = 250 } = {}) {
  const frames = Array.isArray(frameTimestamps) ? frameTimestamps.slice().sort((a, b) => a - b) : [];
  // A point is a page-clock time, or { t, lookbackMs } for a point that is
  // only known after the pause it marks has ended. A gesture's end is the
  // second kind: the release draws a frame, and only after that does the
  // browser report the gesture done, so the end-of-gesture hold is the gap
  // that finished just before the report. lookbackMs says how far back it may
  // reach for it.
  const points = (pausePoints || [])
    .map((p) => (typeof p === 'number' ? { t: p, lookbackMs: 0 } : p))
    .filter((p) => p && typeof p.t === 'number');
  // Find every gap a point claims on the original timeline first, once each,
  // and only then shorten them. Two points in one gap (a gesture ending and
  // the next one starting) close that gap once.
  const gapIndex = new Set();
  for (const { t, lookbackMs = 0 } of points) {
    let hit = -1;
    for (let i = 0; i < frames.length - 1; i++) {
      if (frames[i] <= t && t < frames[i + 1]) { hit = i; break; }
    }
    if (hit >= 0) gapIndex.add(hit);
    // Also the latest long gap that ended within lookbackMs before the point:
    // the hold before the release frame. The gap the point sits in, if any,
    // is the time after the release, which is harness time too.
    if (lookbackMs > 0) {
      for (let i = frames.length - 2; i >= 0; i--) {
        if (frames[i + 1] > t) continue;
        if (t - frames[i + 1] > lookbackMs) break;
        if (frames[i + 1] - frames[i] > VSYNC_MS * 1.5) { gapIndex.add(i); break; }
      }
    }
  }
  const closed = [];
  const leftOpen = [];
  let removedMs = 0;
  for (const k of [...gapIndex].sort((a, b) => b - a)) {
    const gap = frames[k + 1] - frames[k];
    if (gap <= VSYNC_MS * 1.5) continue;
    if (gap > capMs) { leftOpen.push(round2(gap)); continue; }
    const shift = gap - VSYNC_MS;
    for (let i = k + 1; i < frames.length; i++) frames[i] -= shift;
    removedMs += shift;
    closed.push(round2(gap));
  }
  return { frames, removedMs: round2(removedMs), closed, leftOpen };
}

export function analyseFrames(frameTimestamps, windowMs, opts = {}) {
  const frames = Array.isArray(frameTimestamps) ? frameTimestamps.slice().sort((a, b) => a - b) : [];
  const frameCount = frames.length;

  const intervals = [];
  for (let i = 1; i < frameCount; i++) {
    const d = frames[i] - frames[i - 1];
    if (d > 0) intervals.push(d);
  }

  let missed = 0;
  for (const d of intervals) {
    missed += Math.max(0, Math.round(d / VSYNC_MS) - 1);
  }

  // The compositor counts its own dropped frames and puts them in the trace as
  // DroppedFrame events. That count is a floor, not the whole answer: it only
  // counts frames the compositor tried to make and missed. When it is so far
  // behind that it lowers its own frame rate, the frames it never tries are not
  // counted at all. Found 2026-12-09 on an M-series Mac at 60Hz: a blur page
  // presented one frame every 66.7ms, 15fps, and the DroppedFrame count said
  // 5.56% dropped. The gaps between the presented frames said 75%.
  //
  // So I take whichever is larger. The gap count catches the frames that were
  // never attempted, and the compositor count catches drops that leave no
  // visible gap. Neither can hide a drop the other one saw.
  const explicit =
    typeof opts.explicitDropped === 'number' && Number.isFinite(opts.explicitDropped)
      ? opts.explicitDropped
      : null;

  const missedFrames = explicit !== null ? Math.max(explicit, missed) : missed;
  const expected = frameCount + missedFrames;
  const droppedPct = expected > 0 ? (missedFrames / expected) * 100 : null;

  const windowFrames = windowMs > 0 ? windowMs / VSYNC_MS : 0;
  // A page presenting 10 frames a second is drawing. Counting only presented
  // frames against the observed-frames guard would throw out exactly the runs
  // that fail hardest, so a known dropped-frame count counts as signal too.
  const observedSignal = frameCount + (explicit !== null ? explicit : 0);
  const sampleTooSmall =
    windowFrames < MIN_WINDOW_FRAMES || observedSignal < MIN_OBSERVED_FRAMES;

  return {
    frameCount,
    droppedFrameSource:
      explicit === null ? 'inferred-from-gaps'
        : explicit >= missed ? 'compositor-dropped-frame-events'
        : 'inferred-from-gaps, above the compositor count',
    windowMs: round2(windowMs),
    windowFrames: Math.round(windowFrames),
    fps: windowMs > 0 ? round2(frameCount / (windowMs / 1000)) : null,
    missedFrames,
    missedFramesInferred: missed,
    expectedFrames: expected,
    // Null, not zero, when the window is too short to carry a percentage. A
    // zero here is what made the last batch unpublishable.
    droppedPct: !sampleTooSmall && droppedPct !== null ? round2(droppedPct) : null,
    // The unfloored figure, kept for the instrument comparison. Never publish
    // this one on its own.
    droppedPctRaw: droppedPct === null ? null : round2(droppedPct),
    sampleTooSmall,
    p50IntervalMs: percentile(intervals, 50),
    p95IntervalMs: percentile(intervals, 95),
    p99IntervalMs: percentile(intervals, 99),
    worstIntervalMs: intervals.length ? round2(Math.max(...intervals)) : null,
    maxGapMs: intervals.length ? round2(Math.max(...intervals)) : null,
  };
}

export function analyseLongTasks(longTasks, longTaskSupported) {
  const list = Array.isArray(longTasks) ? longTasks : [];
  let blocking = 0;
  for (const lt of list) {
    const inWindow = typeof lt.overlapMs === 'number' ? lt.overlapMs : lt.duration;
    blocking += Math.max(0, inWindow - LONG_TASK_THRESHOLD_MS);
  }
  return {
    longTaskCount: list.length,
    // Null rather than 0 when the browser cannot report long tasks. Safari
    // cannot. A zero would read as "no blocking", which is a different claim.
    blockingMs: longTaskSupported ? round2(blocking) : null,
    longestTaskMs: list.length
      ? round2(Math.max(...list.map((lt) => lt.duration)))
      : null,
    longTaskSupported: !!longTaskSupported,
  };
}

export function percentile(values, p) {
  if (!values || values.length === 0) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  // Nearest-rank. Simple, and it never invents a value that was not observed.
  const rank = Math.ceil((p / 100) * sorted.length);
  const idx = Math.min(sorted.length - 1, Math.max(0, rank - 1));
  return round2(sorted[idx]);
}

export function median(values) {
  if (!values || values.length === 0) return null;
  const s = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? round2(s[mid]) : round2((s[mid - 1] + s[mid]) / 2);
}

/**
 * Across runs, report both. The median is the headline. The max is there
 * because the whole argument for tracking a worst frame is that one 400ms
 * frame is what a person remembers, and taking a median of five worst frames
 * throws away exactly the thing the metric exists to catch.
 */
export function aggregateAcrossRuns(values) {
  const clean = (values || []).filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!clean.length) return { median: null, max: null, min: null, n: 0, spread: null };
  const med = median(clean);
  const max = round2(Math.max(...clean));
  const min = round2(Math.min(...clean));
  return { median: med, max, min, n: clean.length, spread: round2(max - min) };
}

function round2(n) {
  return typeof n === 'number' && Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}
