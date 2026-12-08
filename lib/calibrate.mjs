// Throttle calibration.
//
// A fixed workload, timed inside the page, so a run that was silently
// unthrottled is visible in the output instead of being inferred later.
//
// Two things here are not obvious and both cost a test round to find:
//
// 1. The work is chopped into separate tasks via MessageChannel. Chrome applies
//    CPU throttling at task boundaries. One long synchronous loop runs at close
//    to full speed no matter what rate you asked for, so a single-loop
//    calibration reports "throttling works" on a run that was not throttled.
//
// 2. It runs twice and only the second result counts. JIT warm-up on its own
//    produced a threefold spread between first and second pass.

export const CALIBRATION_CHUNKS = 24;
export const CALIBRATION_ITERATIONS_PER_CHUNK = 250000;

const CALIBRATION_FN = `
(async (chunks, iters) => {
  function work(seed) {
    // Integer mixing. Cheap, deterministic, and the result is returned so the
    // optimiser cannot delete the loop.
    let h = seed | 0;
    for (let i = 0; i < iters; i++) {
      h ^= h << 13; h |= 0;
      h ^= h >>> 17;
      h ^= h << 5;  h |= 0;
      h = (h + 0x6d2b79f5) | 0;
    }
    return h;
  }

  function nextTask() {
    // MessageChannel yields a new macrotask. setTimeout(0) is clamped and
    // rAF is tied to frame production, neither of which we want here.
    return new Promise((resolve) => {
      const ch = new MessageChannel();
      ch.port1.onmessage = () => { ch.port1.close(); resolve(); };
      ch.port2.postMessage(0);
    });
  }

  async function pass() {
    const t0 = performance.now();
    let acc = 1;
    for (let c = 0; c < chunks; c++) {
      acc = work(acc + c);
      await nextTask();
    }
    const t1 = performance.now();
    return { ms: t1 - t0, acc };
  }

  const first = await pass();
  const second = await pass();
  return {
    firstMs: first.ms,
    ms: second.ms,
    chunks,
    iterationsPerChunk: iters,
    checksum: second.acc,
  };
})
`;

export async function calibrate(page, {
  chunks = CALIBRATION_CHUNKS,
  iterations = CALIBRATION_ITERATIONS_PER_CHUNK,
} = {}) {
  const raw = await page.evaluate(
    `(${CALIBRATION_FN})(${chunks}, ${iterations})`
  );
  return {
    calibrationMs: round2(raw.ms),
    firstPassMs: round2(raw.firstMs),
    chunks: raw.chunks,
    iterationsPerChunk: raw.iterationsPerChunk,
    checksum: raw.checksum,
  };
}

/**
 * Did the CPU throttle actually apply?
 *
 * Absolute milliseconds mean nothing across machines, so this is always a
 * comparison against a 1x baseline measured on the same host in the same batch.
 *
 * The tolerance is deliberately loose. Throttling is implemented by pausing the
 * renderer between tasks, so the observed ratio lands below the requested rate,
 * and how far below depends on how much of the work sits inside one task. What
 * we are catching is "not throttled at all", which shows up as a ratio near 1.
 */
export function checkThrottle({ calibrationMs, baseline1xMs, requestedRate }) {
  if (requestedRate === 1) {
    return { ok: true, ratio: 1, reason: null, checked: false };
  }
  if (!baseline1xMs || !Number.isFinite(baseline1xMs) || baseline1xMs <= 0) {
    return {
      ok: false,
      ratio: null,
      reason: 'no-1x-baseline-in-batch',
      checked: false,
    };
  }
  const ratio = calibrationMs / baseline1xMs;
  const floor = 1 + (requestedRate - 1) * 0.4; // 4x must show at least 2.2x
  return {
    ok: ratio >= floor,
    ratio: round2(ratio),
    floor: round2(floor),
    reason: ratio >= floor ? null : 'throttle-not-applied',
    checked: true,
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
