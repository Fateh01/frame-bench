// Thresholds and outcomes.
//
// The rule this file exists to enforce: a verdict only exists for a window we
// actually measured. Everything else is INVALID with a reason from a closed
// list. There is no code path that produces PASS from missing data.

export const STEADY_THRESHOLDS = {
  droppedPct: { max: 5, unit: '%' },
  p95IntervalMs: { max: 20, unit: 'ms' },
  worstIntervalMs: { max: 100, unit: 'ms' },
  blockingMs: { max: 150, unit: 'ms' },
};

// A cold load legitimately contains one long task, and calling that the same
// kind of failure as a stuttering scroll would be wrong. Transient windows are
// judged on the single worst gap and nothing else, because the sample is far
// too small to carry a percentage.
//
// 400ms is my number, not a measured one. It is declared here before any v2
// result is recorded so it cannot be tuned to fit a result afterwards. Change
// it before the first run or not at all.
export const TRANSIENT_THRESHOLDS = {
  maxGapMs: { max: 400, unit: 'ms' },
};

export const INVALID_REASONS = Object.freeze([
  'no-driver',
  'no-scroll-range',
  'sample-too-small',
  'throttle-not-applied',
  'protocol-error',
  'target-error',
  'never-drew-a-frame',
  'coverage-below-minimum',
  'emulation-not-applied',
  'instrument-unavailable',
  'display-faster-than-declared',
]);

export function assertValidReason(reason) {
  if (!INVALID_REASONS.includes(reason)) {
    throw new Error(
      `"${reason}" is not in the closed list of INVALID reasons. Add it to INVALID_REASONS in lib/verdict.mjs and to METHODOLOGY before using it.`
    );
  }
  return reason;
}

export const MIN_SCROLL_COVERAGE_PCT = 95;

/**
 * Judge one measured phase.
 * Returns { verdict: 'PASS'|'FAIL'|'INVALID', checks, reasons }.
 */
export function judgePhase({ kind, metrics, longTasks, requiresFullSample = true }) {
  const reasons = [];
  const checks = [];

  if (!metrics || metrics.frameCount === 0) {
    return {
      verdict: 'INVALID',
      checks,
      reasons: [assertValidReason('never-drew-a-frame')],
    };
  }

  const source = { ...metrics, ...(longTasks || {}) };

  // A steady window shorter than the sample floor.
  //
  // Two different situations, and they need different answers. A scroll pass or
  // an idle observation that came in under five seconds means the page was too
  // short to measure, and refusing is right. A slider drag is over in a second
  // because that is how long a drag takes, and refusing every drag would mean
  // the action driver can never produce a result.
  //
  // So a driver that insists on a full sample gets INVALID, and one that does
  // not gets its window judged on the transient set: the worst gap alone, no
  // percentage. The downgrade is recorded on the phase, because a pass that
  // checked one threshold is not the same claim as a pass that checked four.
  let effectiveKind = kind;
  let downgraded = false;

  if (kind !== 'transient' && metrics.sampleTooSmall) {
    if (requiresFullSample) {
      return {
        verdict: 'INVALID',
        checks,
        reasons: [assertValidReason('sample-too-small')],
        note: `window covered ${metrics.windowFrames} display frames (${metrics.windowMs}ms) and observed ${metrics.frameCount}. The floor is 300 display frames, about 5 seconds. Counts are reported, a percentage is not.`,
      };
    }
    effectiveKind = 'transient';
    downgraded = true;
  }

  const thresholds = effectiveKind === 'transient' ? TRANSIENT_THRESHOLDS : STEADY_THRESHOLDS;

  let failed = false;
  for (const [key, rule] of Object.entries(thresholds)) {
    const value = source[key];
    if (value === null || value === undefined) {
      // A threshold we could not evaluate is not a pass. blockingMs is null on
      // any browser without the long task API, which is why this branch exists.
      checks.push({ metric: key, value: null, max: rule.max, unit: rule.unit, result: 'UNMEASURED' });
      failed = true;
      reasons.push(`${key}-unmeasured`);
      continue;
    }
    const ok = value <= rule.max;
    if (!ok) failed = true;
    checks.push({
      metric: key,
      value,
      max: rule.max,
      unit: rule.unit,
      result: ok ? 'PASS' : 'FAIL',
    });
  }

  // An unmeasured threshold is not a FAIL of the component, it is a failure of
  // the instrument, so it comes back INVALID rather than blaming the page.
  if (reasons.some((r) => r.endsWith('-unmeasured'))) {
    return {
      verdict: 'INVALID',
      checks,
      reasons: [assertValidReason('instrument-unavailable')],
      note: reasons.join(', '),
    };
  }

  return {
    verdict: failed ? 'FAIL' : 'PASS',
    checks,
    reasons,
    judgedAs: effectiveKind,
    downgradedToTransient: downgraded,
    note: downgraded
      ? `window covered ${metrics.windowFrames} display frames (${metrics.windowMs}ms), under the 300 frame floor. Judged on the worst gap only. No dropped-frame percentage is reported for this phase.`
      : undefined,
  };
}

/**
 * Roll phases up into one outcome for a run.
 * INVALID beats FAIL beats PASS. A run with one unmeasured phase does not get
 * to report a verdict on the strength of the phases that did work.
 */
export function rollUp(allPhases) {
  // NOT-APPLICABLE means there was nothing in the window to judge, which is a
  // different thing from failing to measure something that was there. It is a
  // window under 50ms holding fewer than two frames: a cold load that finished
  // faster than one frame, or a driver call that returned before the component
  // did any work. It carries no verdict in either direction.
  //
  // A component cannot escape a verdict this way. If every phase comes back
  // NOT-APPLICABLE there is nothing left to roll up, and the run is INVALID
  // below rather than a pass by default.
  const phaseResults = allPhases.filter((p) => p.verdict !== 'NOT-APPLICABLE');

  if (!phaseResults.length) {
    return { verdict: 'INVALID', reasons: [assertValidReason('no-driver')] };
  }
  const invalid = phaseResults.filter((p) => p.verdict === 'INVALID');
  if (invalid.length) {
    return {
      verdict: 'INVALID',
      reasons: dedupe(invalid.flatMap((p) => p.reasons)),
      invalidPhases: invalid.map((p) => p.name),
    };
  }
  const failed = phaseResults.filter((p) => p.verdict === 'FAIL');
  if (failed.length) {
    return {
      verdict: 'FAIL',
      reasons: [],
      failedPhases: failed.map((p) => p.name),
    };
  }
  return { verdict: 'PASS', reasons: [] };
}

function dedupe(arr) {
  return Array.from(new Set(arr));
}
