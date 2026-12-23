// One run: one target, one profile, one browser context.
//
// The shape of this file is deliberate. Everything that could make a number
// meaningless is checked and recorded before any number is produced, and if a
// check fails the run returns INVALID with a reason from the closed list. There
// is no path through here that reaches a verdict without having measured the
// thing the verdict is about.

import { attachCdp } from './cdp.mjs';
import { installProfile, applyRuntimeOverrides, verifyEmulation } from './emulation.mjs';
import {
  installMonitor,
  sliceMonitor,
  snapshotMonitor,
  closeWindowOnFrame,
  sleep,
} from './page-monitor.mjs';
import { calibrate, checkThrottle } from './calibrate.mjs';
import { buildInstruments } from './instruments/index.mjs';
import { selectDriver } from './drivers/index.mjs';
import { analyseFrames, analyseLongTasks, closeHarnessPauses } from './metrics.mjs';
import { judgePhase, rollUp, assertValidReason, MIN_SCROLL_COVERAGE_PCT } from './verdict.mjs';

const DEFAULT_INSTRUMENT_IDS = ['raf', 'drawframe', 'screencast'];

export async function runOne({
  browser,
  target,
  profile,
  adapter = null,
  instrumentIds = DEFAULT_INSTRUMENT_IDS,
  primary = 'auto',
  baseline1xMs = null,
  runIndex = 0,
  log = () => {},
}) {
  const page = await browser.newPage();
  const cdp = await attachCdp(page, `${target.label}:${profile.id}`);
  const network = attachNetworkAccounting(cdp);
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(String(e && e.message)));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });

  const instruments = buildInstruments(instrumentIds);
  const result = emptyResult(target, profile, runIndex);

  try {
    await installMonitor(cdp);
    await installProfile(cdp, profile);

    const availability = {};
    for (const inst of instruments) {
      const a = await inst.available(ctxOf({ page, cdp, profile, target }));
      availability[inst.id] = a;
    }
    result.provenance.instrumentAvailability = availability;

    for (const inst of instruments) {
      if (availability[inst.id].ok) await inst.startRun(ctxOf({ page, cdp, profile, target }));
    }

    // ---------------------------------------------------------- navigate ---
    const navStart = Date.now();
    let navError = null;
    try {
      await page.goto(target.url, { waitUntil: 'load', timeout: 60000 });
    } catch (err) {
      navError = String(err && err.message);
    }
    result.provenance.navigationMs = Date.now() - navStart;

    if (navError) {
      return finish(result, {
        status: 'INVALID',
        reasons: [assertValidReason('target-error')],
        note: 'navigation failed: ' + navError,
      });
    }

    // Some Chrome builds drop emulation overrides on navigation commit. Cheap
    // to redo, and the alternative is a run that was throttled for 200ms and
    // then quietly was not.
    await applyRuntimeOverrides(cdp, profile);

    const ctx = ctxOf({ page, cdp, profile, target });
    for (const inst of instruments) {
      if (availability[inst.id].ok && inst.afterNavigation) await inst.afterNavigation(ctx);
    }

    // ------------------------------------------------------ verify setup ---
    const emu = await verifyEmulation(page, profile);
    result.provenance.pageSaw = emu.seen;
    result.provenance.emulationProblems = emu.problems;
    if (!emu.ok) {
      return finish(result, {
        status: 'INVALID',
        reasons: [assertValidReason('emulation-not-applied')],
        note: emu.problems.join('; '),
      });
    }

    // Readback expressions, evaluated once before the drivers run and once
    // after. This is how the spec's "component tier at window start and end"
    // gets recorded, and it is also how a fixture proves that an action really
    // reached the page rather than trusting the driver's report of itself.
    result.provenance.readbackStart = await readback(page, target.readback);

    const cal = await calibrate(page);
    const throttle = checkThrottle({
      calibrationMs: cal.calibrationMs,
      baseline1xMs,
      requestedRate: profile.cpu,
    });
    result.provenance.calibration = { ...cal, ...throttle, requestedRate: profile.cpu };
    if (!throttle.ok && throttle.checked) {
      return finish(result, {
        status: 'INVALID',
        reasons: [assertValidReason('throttle-not-applied')],
        note: `calibration ratio ${throttle.ratio} against a 1x baseline of ${baseline1xMs}ms, floor was ${throttle.floor}`,
      });
    }

    // ----------------------------------------------------- select driver ---
    const selection = await selectDriver(ctx, target, adapter);
    result.driver = selection.driver ? selection.driver.id : null;
    result.driverSelectedBy = selection.selectedBy;
    result.driverAttempts = selection.attempts;

    if (!selection.driver) {
      return finish(result, {
        status: 'INVALID',
        reasons: [assertValidReason(selection.invalidReason || 'no-driver')],
        note: 'no driver could drive this page. Probes tried: ' +
          selection.attempts.map((a) => `${a.driver} (${a.reason})`).join(', '),
      });
    }

    // -------------------------------------------------- cold load phase ----
    const timing = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      if (!nav) return null;
      return {
        domContentLoaded: nav.domContentLoadedEventEnd,
        load: nav.loadEventEnd,
        responseEnd: nav.responseEnd,
        firstPaint:
          (performance.getEntriesByName('first-paint')[0] || {}).startTime ?? null,
        firstContentfulPaint:
          (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime ?? null,
      };
    });
    result.loadMetrics = timing;

    const phaseResults = [];
    if (timing && timing.load > 0) {
      const coldSlice = await sliceMonitor(page, 0, timing.load);
      const coldMetrics = analyseFrames(coldSlice.frames, timing.load);
      const coldLong = analyseLongTasks(coldSlice.longTasks, coldSlice.longTaskSupported);

      // A small local file can finish loading in 30ms, and 30ms contains one
      // frame or none. There is no gap to measure between fewer than two
      // frames, so there is nothing to judge.
      //
      // This is recorded as NOT-APPLICABLE rather than INVALID on purpose.
      // INVALID would mean the harness failed to measure something it should
      // have, and would throw away the whole run. Nothing failed here: the page
      // loaded faster than one frame. The numbers are still written out.
      const judged =
        coldMetrics.frameCount < 2
          ? {
              verdict: 'NOT-APPLICABLE',
              checks: [],
              reasons: [],
              note: `load finished in ${round2(timing.load)}ms and produced ${coldMetrics.frameCount} frame(s). Too short to contain a gap, so nothing is judged. This is normal for a small local file.`,
            }
          : judgePhase({ kind: 'transient', metrics: coldMetrics, longTasks: coldLong });

      phaseResults.push({
        name: 'cold-load',
        kind: 'transient',
        window: { t0: 0, t1: round2(timing.load), durationMs: round2(timing.load), closedOn: 'load-window' },
        instruments: { raf: { ...coldMetrics, ...coldLong } },
        judged: { ...coldMetrics, ...coldLong },
        judgedOn: { all: 'raf' },
        judgingInstruments: ['raf'],
        note: 'presented-frame instruments do not cover the cold load in this build, see METHODOLOGY',
        ...judged,
      });
    }

    // ------------------------------------------------------ driver phases --
    const phases = await selection.driver.phases(ctx);
    for (const phase of phases) {
      const t0 = await page.evaluate(() => performance.now());
      let extra = null;
      let phaseError = null;
      try {
        extra = await phase.run(ctx);
      } catch (err) {
        phaseError = { message: String(err && err.message), reason: err.fbbReason || 'target-error' };
      }
      // The window closes on the first frame at or after the action returned,
      // never on a bare clock reading. A blocking handler delays our evaluate
      // and the next rAF callback alike, and whichever won the race decided
      // whether the stall was inside the window at all. See closeWindowOnFrame.
      const actionEndedAt = await page.evaluate(() => performance.now()).catch(() => null);
      const close =
        phaseError || actionEndedAt === null
          ? { t1: actionEndedAt, closedOn: 'action-error', closingFrameAt: null }
          : await closeWindowOnFrame(page, actionEndedAt, 1500);
      const t1 = close.t1;

      if (phaseError) {
        return finish(result, {
          status: 'INVALID',
          reasons: [assertValidReason(phaseError.reason)],
          note: `phase "${phase.name}" threw: ${phaseError.message}`,
        });
      }
      if (extra && extra.error) {
        return finish(result, {
          status: 'INVALID',
          reasons: [assertValidReason(extra.fbbReason || 'target-error')],
          note: `phase "${phase.name}": ${extra.error}`,
        });
      }

      // Only the rAF series is available right now. The presented-frame
      // instruments cannot resolve until tracing stops and the screencast is
      // closed, so their numbers and the verdict are filled in by the second
      // pass below. Nothing is judged twice, the judgement happens once, after
      // every instrument has reported.
      const rafSlice = await sliceMonitor(page, t0, t1);
      const longTasks = analyseLongTasks(rafSlice.longTasks, rafSlice.longTaskSupported);
      const rafPauses = closeHarnessPauses(rafSlice.frames, harnessPausePoints(extra));
      const perInstrument = {
        raf: {
          ...analyseFrames(rafPauses.frames, t1 - t0 - rafPauses.removedMs),
          ...longTasks,
          notes: rafSlice.capped ? ['frame-buffer-capped'] : [],
          harnessPausesClosed: rafPauses.closed,
          harnessPausesLeftOpen: rafPauses.leftOpen,
        },
      };
      for (const inst of instruments) {
        if (inst.id !== 'raf' && !availability[inst.id].ok) {
          perInstrument[inst.id] = { unavailable: availability[inst.id].reason };
        }
      }

      const phaseRecord = {
        name: phase.name,
        kind: phase.kind,
        requiresFullSample: phase.requiresFullSample !== false,
        window: {
          t0: round2(t0),
          t1: round2(t1),
          durationMs: round2(t1 - t0),
          // How the boundary was decided. 'timeout' means no frame arrived
          // within 1.5s of the action, so this window's gap numbers are the
          // untrustworthy kind and say so.
          closedOn: close.closedOn,
          actionEndedAt: round2(actionEndedAt),
        },
        instruments: perInstrument,
        judgedOn: null,
        judgingInstruments: null,
        judged: null,
        divergence: null,
        detail: extra,
        verdict: 'PENDING',
        checks: [],
        reasons: [],
      };

      // Coverage is a driver fact, not a metric, so the driver reports it and
      // the runner is what turns it into an outcome.
      if (extra && extra.coverageBelowMinimum) {
        phaseRecord.verdict = 'INVALID';
        phaseRecord.reasons = [assertValidReason('coverage-below-minimum')];
        phaseRecord.note = `covered ${extra.coveragePct}% of the scrollable range, minimum is ${MIN_SCROLL_COVERAGE_PCT}%`;
      }

      phaseResults.push(phaseRecord);
    }

    for (const inst of instruments) {
      if (availability[inst.id].ok) await inst.stopRun(ctx);
    }

    // Instruments that only resolve their data at stopRun need a second pass.
    for (const phase of phaseResults) {
      if (phase.name === 'cold-load') continue;
      for (const inst of instruments) {
        if (!availability[inst.id].ok) continue;
        if (inst.id === 'raf') continue;
        const got = await inst.framesIn(ctx, phase.window.t0, phase.window.t1);
        const longTasks = {
          longTaskCount: phase.instruments.raf.longTaskCount,
          blockingMs: phase.instruments.raf.blockingMs,
          longestTaskMs: phase.instruments.raf.longestTaskMs,
          longTaskSupported: phase.instruments.raf.longTaskSupported,
        };
        const pauses = closeHarnessPauses(got.frames, harnessPausePoints(phase.detail));
        const m = analyseFrames(pauses.frames, phase.window.durationMs - pauses.removedMs, {
          // Only the trace-based instrument knows the compositor's own dropped
          // frame count. The others have to infer from gaps.
          explicitDropped: inst.id === 'drawframe' ? got.droppedFrameEvents : undefined,
        });
        phase.instruments[inst.id] = {
          ...m,
          ...longTasks,
          notes: got.notes || [],
          droppedFrameEvents: got.droppedFrameEvents ?? null,
          harnessPausesClosed: pauses.closed,
          harnessPausesLeftOpen: pauses.leftOpen,
          ...(got.droppedBySecond
            ? {
                droppedBySecond: got.droppedBySecond,
                longGapsAt: got.longGapsAt,
                partialFrameEvents: got.partialFrameEvents,
                droppedArgKeys: got.droppedArgKeys,
              }
            : {}),
        };
      }
      phase.divergence = measureDivergence(phase.instruments);

      // A window too short to contain a gap.
      //
      // Same rule the cold load already uses, applied to driver phases. A mode
      // switch that returns in 8ms because the component had nothing to rebuild
      // produced one frame, and one frame cannot contain a gap. Judging it gave
      // INVALID: instrument-unavailable, which blamed the instrument for the
      // component doing nothing, and threw away five good phases with it.
      //
      // The window length is what separates the two cases. A SHORT window with
      // fewer than two frames means the call returned before any work started:
      // nothing to judge, NOT-APPLICABLE, the run stands. A LONG window with
      // fewer than two frames means the page stopped drawing, which is a real
      // failure and stays INVALID via never-drew-a-frame.
      // A steady window in which the compositor presented nothing.
      //
      // rAF keeps ticking on a page that draws nothing at all, so judging on it
      // alone gives a perfect score to a component that is idle. That is the
      // 2026-08-25 false pass exactly, and on 2026-08-28 it came back in a new
      // place: the untouched glass control scored 0% dropped and PASS on 1201
      // rAF frames while DrawFrame reported zero presented frames.
      //
      // Zero presented AND zero dropped means nothing was drawn, so there is
      // nothing to have an opinion about. Zero presented with drops recorded is
      // different: the compositor tried and failed, which is a real result and
      // stays a FAIL.
      const df = phase.instruments.drawframe;
      // Presented plus dropped is what the compositor accounted for. If that
      // covers almost none of the window, the compositor was never asked to
      // draw: the page chose not to, and there is nothing to have an opinion
      // about. If it covers the window but is mostly drops, the compositor was
      // asked and failed, which is a real FAIL and must stay one.
      //
      // This is what separates the demand-driven glass component sitting idle
      // (6 presented, 2 dropped in 10s, headed) from the compositor ladder
      // drowning (15 presented, ~1,180 dropped in the same window). Blocking
      // time cannot tell them apart, because neither of them blocks.
      const accountedFor = df && !df.unavailable
        ? (df.frameCount || 0) + (df.droppedFrameEvents || 0)
        : null;
      const windowDisplayFrames = phase.window.durationMs / 16.667;
      const presentedNothing =
        phase.kind === 'steady' &&
        df &&
        !df.unavailable &&
        accountedFor !== null &&
        windowDisplayFrames > 0 &&
        accountedFor / windowDisplayFrames < 0.1;

      if (phase.verdict !== 'INVALID' && presentedNothing) {
        phase.verdict = 'INVALID';
        phase.reasons = [assertValidReason('never-drew-a-frame')];
        phase.checks = [];
        phase.judgedOn = null;
        phase.judgingInstruments = null;
        phase.note =
          `the compositor presented ${df.frameCount} frames and dropped ${
            df.droppedFrameEvents || 0
          } in a ${round2(phase.window.durationMs)}ms steady window, accounting for ${round2(
            (accountedFor / windowDisplayFrames) * 100
          )}% of it, while rAF was served ${phase.instruments.raf.frameCount}. ` +
          'The compositor was not asked to draw. A component that drew nothing cannot be given ' +
          'a verdict on the strength of a rAF loop that ticks whether or not anything is on screen.';
      }

      const { tooShort: tooShortToContainAGap, mostFramesSeen } = windowTooShortToJudge(
        phase.instruments,
        phase.window.durationMs
      );

      if (phase.verdict !== 'INVALID' && tooShortToContainAGap) {
        phase.verdict = 'NOT-APPLICABLE';
        phase.reasons = [];
        phase.checks = [];
        phase.judgedOn = null;
        phase.judgingInstruments = null;
        phase.note =
          `the window was ${round2(phase.window.durationMs)}ms and held ${mostFramesSeen} frame(s). ` +
          'Fewer than two frames cannot contain a gap, so there is nothing to judge: the call ' +
          'returned before the component did any work. Not a failure of either side.';
      } else if (phase.verdict !== 'INVALID') {
        const combined = combineForVerdict(phase.instruments, phase.kind, primary);
        phase.judgedOn = combined.sources;
        phase.judgingInstruments = combined.usable;

        if (!combined.ok) {
          phase.verdict = 'INVALID';
          phase.reasons = [assertValidReason(combined.reason)];
          phase.checks = [];
        } else {
          const rejudged = judgePhase({
            kind: phase.kind,
            requiresFullSample: phase.requiresFullSample !== false,
            metrics: combined.metrics,
            // Blocking time is a main-thread quantity. There is no presented
            // frame equivalent, so it always comes from the in-page monitor.
            longTasks: {
              longTaskCount: phase.instruments.raf.longTaskCount,
              blockingMs: phase.instruments.raf.blockingMs,
              longestTaskMs: phase.instruments.raf.longestTaskMs,
              longTaskSupported: phase.instruments.raf.longTaskSupported,
            },
          });
          phase.verdict = rejudged.verdict;
          phase.judgedAs = rejudged.judgedAs;
          phase.downgradedToTransient = !!rejudged.downgradedToTransient;
          phase.checks = rejudged.checks.map((c) => ({
            ...c,
            source: c.metric === 'blockingMs' ? 'raf' : combined.sources[c.metric] || null,
          }));
          phase.reasons = rejudged.reasons;
          phase.judged = combined.metrics;
          if (rejudged.note) phase.note = rejudged.note;
        }
      }
    }

    result.provenance.readbackEnd = await readback(page, target.readback);

    const snap = await snapshotMonitor(page).catch(() => null);
    result.provenance.monitorSnapshot = snap;
    result.provenance.pageErrors = consoleErrors.slice(0, 50);
    result.provenance.bytes = network.summary();
    result.provenance.protocolErrors = cdp.errors.slice();
    result.phases = phaseResults;
    result.provenance.cadence = observedCadence(phaseResults);

    // A page can draw slower than the display but never faster. So frames
    // arriving well under 16.667ms apart mean the display itself is faster
    // than the 60Hz every threshold assumes. The gate checks this once, in
    // its own window, but each run opens a new one, and on a machine with two
    // screens it can land on the other one. Found 2026-12-22: the gate saw
    // 60Hz and every run after it measured on a 100Hz monitor.
    const cad = result.provenance.cadence;
    if (cad && cad.observedMs < cad.declaredMs * 0.8) {
      return finish(result, {
        status: 'INVALID',
        reasons: [assertValidReason('display-faster-than-declared')],
        note: `frames arrived every ${cad.observedMs}ms (~${cad.estimatedHz}Hz), declared ${cad.declaredMs}ms (60Hz). Move the browser window to a 60Hz screen, or set this one to 60Hz, and run again.`,
      });
    }

    if (cdp.errors.length) {
      return finish(result, {
        status: 'INVALID',
        reasons: [assertValidReason('protocol-error')],
        note: `${cdp.errors.length} CDP call(s) failed. See provenance.protocolErrors.`,
      });
    }

    const rolled = rollUp(phaseResults);
    return finish(result, {
      status: rolled.verdict === 'INVALID' ? 'INVALID' : 'MEASURED',
      verdict: rolled.verdict === 'INVALID' ? null : rolled.verdict,
      reasons: rolled.reasons,
      note: null,
    });
  } catch (err) {
    result.provenance.protocolErrors = cdp.errors.slice();
    return finish(result, {
      status: 'INVALID',
      reasons: [assertValidReason(err.fbbReason || 'target-error')],
      note: String(err && err.stack ? err.stack.split('\n')[0] : err),
    });
  } finally {
    await page.close().catch(() => {});
  }
}

/* ------------------------------------------------------------- helpers --- */

function ctxOf(o) {
  return { ...o };
}

/**
 * Evaluate a map of named expressions in the page.
 *
 * Every value is captured with its own try/catch, so one expression that throws
 * records an error against that key instead of taking down the run. A readback
 * is evidence, not a dependency.
 */
async function readback(page, spec) {
  if (!spec || typeof spec !== 'object') return null;
  const out = {};
  for (const [key, expr] of Object.entries(spec)) {
    try {
      out[key] = await page.evaluate(
        // eslint-disable-next-line no-new-func
        (e) => new Function(`return (${e});`)(),
        expr
      );
    } catch (err) {
      out[key] = { error: String(err && err.message) };
    }
  }
  return out;
}

function emptyResult(target, profile, runIndex) {
  return {
    target: target.label || target.url,
    url: target.url,
    profile: profile.id,
    runIndex,
    status: null,
    verdict: null,
    invalidReasons: [],
    note: null,
    driver: null,
    driverSelectedBy: null,
    driverAttempts: [],
    phases: [],
    loadMetrics: null,
    provenance: {
      profileRequested: {
        cpu: profile.cpu,
        width: profile.width,
        height: profile.height,
        dpr: profile.dpr,
        cores: profile.cores,
        memory: profile.memory,
        network: profile.network ? 'slow-4g' : 'none',
        publishable: profile.publishable,
      },
      pageSaw: null,
      emulationProblems: [],
      calibration: null,
      protocolErrors: [],
      instrumentAvailability: {},
      bytes: null,
      pageErrors: [],
      monitorSnapshot: null,
      navigationMs: null,
      readbackStart: null,
      readbackEnd: null,
    },
  };
}

function finish(result, { status, verdict = null, reasons = [], note = null }) {
  result.status = status;
  result.verdict = status === 'MEASURED' ? verdict : null;
  result.invalidReasons = status === 'INVALID' ? reasons : [];
  result.note = note;
  return result;
}

/**
 * Which instruments can carry a verdict.
 *
 * Screencast is never one of them. It coalesces frames under load and costs
 * compositor time itself, so it is a presence check, not a timing instrument.
 */
const JUDGING_INSTRUMENTS = ['raf', 'drawframe'];

/**
 * A window shorter than this, holding fewer than two frames, is NOT-APPLICABLE
 * rather than INVALID. Three 60Hz frames. Long enough that a real stall cannot
 * hide inside it, short enough that an immediate no-op return lands under it.
 */
const NOT_APPLICABLE_WINDOW_MS = 50;

/**
 * Was this window too short to contain a gap?
 *
 * Exported so the rule can be tested without a browser. Returns the frame count
 * it judged on alongside the answer, because that number goes in the note.
 */
/**
 * What cadence was this run actually measured against?
 *
 * METHODOLOGY §3 declares one display frame as 16.667ms, 60Hz. The renderer
 * does not have to agree. On a ProMotion Mac, headed and headless both serve
 * frames at about 120Hz, and the compositor's own DroppedFrame count is
 * measured against that, not against the declared frame. A page holding a
 * steady 74fps then reads 42% dropped from the compositor and 8% from the gap
 * rule, and only the second one is the number the methodology defines.
 *
 * The best-case median interval across the run's steady phases is the closest
 * thing to the display's own cadence that this data contains: a phase can be
 * slower than the display but never faster. Recorded on every run so the
 * mismatch is visible in the file rather than inferred later.
 */
// Every moment a driver reported that it, not the page, held scrolling still.
function harnessPausePoints(detail) {
  if (!detail) return [];
  // 60ms covers the release frame, the protocol reply and one evaluate round
  // trip, measured at 10 to 25ms on an M-series Mac.
  return [
    ...(detail.restartsAt || []),
    ...(detail.gestureEndsAt || []).map((t) => ({ t, lookbackMs: 60 })),
  ];
}

export function observedCadence(phases) {
  const medians = (phases || [])
    .filter((p) => p.name !== 'cold-load')
    .map((p) => (p.instruments && p.instruments.raf ? p.instruments.raf.p50IntervalMs : null))
    .filter((v) => typeof v === 'number' && v > 0);
  if (!medians.length) return null;
  const fastest = Math.min(...medians);
  const declared = 16.667;
  return {
    observedMs: round2(fastest),
    estimatedHz: Math.round(1000 / fastest),
    declaredMs: declared,
    declaredHz: 60,
    // More than 20% away from the declared frame and the two disagree about
    // what a dropped frame is. Not INVALID, but no number from this run should
    // be quoted without saying which yardstick it used.
    matchesDeclared: Math.abs(fastest - declared) / declared <= 0.2,
  };
}

export function windowTooShortToJudge(instruments, durationMs) {
  const observed = Object.values(instruments || {})
    .filter((m) => m && !m.unavailable && typeof m.frameCount === 'number')
    .map((m) => m.frameCount);
  const mostFramesSeen = observed.length ? Math.max(...observed) : 0;
  return {
    mostFramesSeen,
    tooShort: mostFramesSeen < 2 && durationMs < NOT_APPLICABLE_WINDOW_MS,
  };
}

function instrumentUsable(m) {
  if (!m || m.unavailable) return false;
  if ((m.notes || []).some((n) => String(n).startsWith('drawframe-error'))) return false;
  return m.frameCount > 0 || (m.missedFrames || 0) > 0;
}

/**
 * Judge on whichever instrument saw the most trouble.
 *
 * This replaced a "pick one primary instrument" rule after the gate caught the
 * reason it could not work. Both instruments have a blind spot and they are
 * different blind spots:
 *
 *   A 300ms main-thread block, on a page whose animation runs on the
 *   compositor, is invisible to DrawFrame. The compositor carries on presenting
 *   frames while script is stuck. Measured: the interactive fixture blocks for
 *   300ms and DrawFrame reported a 33ms worst gap.
 *
 *   A compositor stall can be invisible to rAF whenever the compositor does not
 *   apply back pressure to the main thread.
 *
 * Picking one instrument means accepting one of those blind spots on every run.
 * Taking the worse figure of the two accepts neither. It cannot produce a false
 * PASS from an instrument that was looking the wrong way, and the cost is that
 * a false FAIL from a broken instrument is possible, which is the direction we
 * want to be wrong in.
 *
 * Every threshold records which instrument produced the number it was judged
 * on, so nothing here is hidden.
 */
export function combineForVerdict(perInstrument, kind, primary = 'auto') {
  const ids =
    primary && primary !== 'auto'
      ? JUDGING_INSTRUMENTS.filter((id) => id === primary)
      : JUDGING_INSTRUMENTS;

  const usable = ids.filter((id) => instrumentUsable(perInstrument[id]));
  if (!usable.length) {
    return { ok: false, reason: 'never-drew-a-frame', metrics: null, sources: {}, usable: [] };
  }

  // Only an instrument with a big enough sample may carry a percentage. Below
  // the floor the percentage is simply absent, and judgePhase decides whether
  // that is a refusal or a downgrade to gap-only judging.
  const forPercentage = usable.filter((id) => !perInstrument[id].sampleTooSmall);

  const sources = {};
  const worst = (field, pool) => {
    let best = null;
    let from = null;
    for (const id of pool) {
      const v = perInstrument[id][field];
      if (typeof v !== 'number' || !Number.isFinite(v)) continue;
      if (best === null || v > best) {
        best = v;
        from = id;
      }
    }
    sources[field] = from;
    return best;
  };

  return {
    ok: true,
    reason: null,
    usable,
    sources,
    metrics: {
      droppedPct: worst('droppedPct', forPercentage),
      p95IntervalMs: worst('p95IntervalMs', forPercentage.length ? forPercentage : usable),
      worstIntervalMs: worst('worstIntervalMs', usable),
      maxGapMs: worst('maxGapMs', usable),
      frameCount: Math.max(...usable.map((id) => perInstrument[id].frameCount || 0)),
      windowMs: perInstrument[usable[0]].windowMs,
      windowFrames: perInstrument[usable[0]].windowFrames,
      sampleTooSmall: !forPercentage.length,
    },
  };
}

/**
 * How far apart the two frame sources are on dropped frames.
 * This is the Vitrine detector. A large positive number means the compositor
 * was struggling while script kept being served frames on time.
 */
export function measureDivergence(perInstrument) {
  const raf = perInstrument.raf;
  const df = perInstrument.drawframe;
  if (!raf || !df || df.unavailable) return null;
  const a = raf.droppedPctRaw;
  const b = df.droppedPctRaw;
  if (a === null || b === null || a === undefined || b === undefined) {
    return { points: null, mainThread: a ?? null, presented: b ?? null };
  }
  return {
    points: round2(b - a),
    mainThread: a,
    presented: b,
  };
}

/**
 * Byte accounting from CDP Network events rather than the page's resource
 * timing.
 *
 * Resource timing reports 0 bytes for any cross-origin response without a
 * Timing-Allow-Origin header, which is why the glass runs reported jsBytes: 0
 * while loading three.js from unpkg. The browser always knows the real number,
 * so we ask it instead of asking the page.
 *
 * Requests still in flight when the window closes are counted separately rather
 * than silently omitted, because that is the other half of the same bug: the
 * same file reported 44KB on one profile and 88KB on another.
 */
function attachNetworkAccounting(cdp) {
  const started = new Map();
  const finished = [];
  const failed = [];

  cdp.on('Network.requestWillBeSent', (e) => {
    started.set(e.requestId, { url: e.request.url, type: e.type || null });
  });
  cdp.on('Network.loadingFinished', (e) => {
    const s = started.get(e.requestId);
    finished.push({
      url: s ? s.url : null,
      type: s ? s.type : null,
      encodedDataLength: e.encodedDataLength || 0,
    });
    started.delete(e.requestId);
  });
  cdp.on('Network.loadingFailed', (e) => {
    const s = started.get(e.requestId);
    failed.push({ url: s ? s.url : null, error: e.errorText });
    started.delete(e.requestId);
  });

  return {
    summary() {
      const byType = {};
      let total = 0;
      for (const r of finished) {
        total += r.encodedDataLength;
        const key = (r.type || 'other').toLowerCase();
        byType[key] = (byType[key] || 0) + r.encodedDataLength;
      }
      const inFlight = Array.from(started.values()).map((s) => s.url);
      return {
        source: 'cdp-network-events',
        totalBytes: total,
        byType,
        requestsFinished: finished.length,
        requestsStillInFlight: inFlight.length,
        stillInFlightUrls: inFlight.slice(0, 20),
        requestsFailed: failed.length,
        failedUrls: failed.slice(0, 20),
        // Complete means nothing was still downloading when the window closed.
        // Anything else is partial and has to be labelled that way.
        completeness: inFlight.length === 0 ? 'complete' : 'partial',
      };
    },
  };
}

function round2(n) {
  return typeof n === 'number' && Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}
