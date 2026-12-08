// Compact the raw batch into something a person can read and paste.
//
//   node tools/digest.mjs results/<batchId>/results.json
//
// The raw file keeps every frame interval of every run, which is what
// METHODOLOGY section 6.5 requires published alongside a claim and is also
// thousands of lines. The digest carries every number a verdict rests on and no
// traces. It is a companion to the raw file, never a replacement: a claim still
// ships with results.json attached.

import fs from 'node:fs/promises';
import path from 'node:path';

const NUM = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v);

function agg(a) {
  if (!a || typeof a !== 'object') return null;
  return { median: NUM(a.median), min: NUM(a.min), max: NUM(a.max) };
}

function fmt(a, unit = '') {
  if (!a || a.median === null || a.median === undefined) return 'n/a';
  const spread = a.min === a.max ? '' : ` (${a.min}-${a.max})`;
  return `${a.median}${unit}${spread}`;
}

// One run per cell carries the provenance; they are all the same profile, so
// run 1 is representative and disagreement between runs shows up as an
// emulation problem rather than as a different number here.
// The dropped-frame percentage each instrument reports on its own.
//
// These disagree by design and the disagreement is the point. DrawFrame reports
// the compositor's own DroppedFrame count, measured against whatever cadence
// the renderer is actually running (about 120Hz headless on this machine). The
// rAF figure is inferred from gaps against the 16.667ms display frame that
// METHODOLOGY section 3 declares. On a page holding a steady 74fps the first
// reads 42% and the second reads 8%, and only one of them is the number the
// methodology defines.
function droppedByInstrument(runs, phaseName) {
  const out = {};
  for (const id of ['raf', 'drawframe']) {
    const vals = runs
      .map((r) => (r.phases || []).find((p) => p.name === phaseName))
      .filter(Boolean)
      .map((p) => (p.instruments[id] || {}).droppedPct)
      .filter((v) => typeof v === 'number');
    if (!vals.length) continue;
    vals.sort((a, b) => a - b);
    out[id] = NUM(vals[Math.floor((vals.length - 1) / 2)]);
  }
  return out;
}

function provenanceFor(runs) {
  const r = runs[0];
  if (!r) return null;
  const p = r.provenance || {};
  const closedOn = {};
  for (const run of runs) {
    for (const ph of run.phases || []) {
      // The cold-load window is taken from navigation timing, not from the
      // phase loop, so it has no frame boundary to close on.
      const k = (ph.window && ph.window.closedOn) || (ph.name === 'cold-load' ? 'load-window' : 'unknown');
      closedOn[k] = (closedOn[k] || 0) + 1;
    }
  }
  return {
    driver: r.driver || null,
    driverWhy: r.driverWhy || r.driverSelection || null,
    profileRequested: p.profileRequested || null,
    pageSaw: p.pageSaw || null,
    calibrationMs: p.calibration ? NUM(p.calibration.calibrationMs) : null,
    cadence: p.cadence || null,
    throttleCheck: p.calibration ? p.calibration.check || null : null,
    emulationProblems: p.emulationProblems || [],
    protocolErrors: (p.protocolErrors || []).slice(0, 5),
    pageErrors: (p.pageErrors || []).slice(0, 5),
    bytes: p.bytes || null,
    readbackStart: p.readbackStart || null,
    readbackEnd: p.readbackEnd || null,
    instrumentAvailability: p.instrumentAvailability || {},
    phaseWindowClosedOn: closedOn,
  };
}

export function digest(batch) {
  const byCell = {};
  for (const run of batch.runs || []) {
    const key = `${run.target}::${run.profile}`;
    (byCell[key] = byCell[key] || []).push(run);
  }

  const cells = {};
  for (const [key, cell] of Object.entries(batch.summary || {})) {
    const phases = {};
    for (const [name, ph] of Object.entries(cell.phases || {})) {
      phases[name] = {
        kind: ph.kind,
        droppedByInstrument: droppedByInstrument(byCell[key] || [], name),
        judgedAs: ph.judgedAs,
        downgradedToTransient: ph.downgradedToTransient,
        judgedOn: ph.judgedOn,
        judgingInstruments: ph.judgingInstruments,
        verdicts: ph.verdicts,
        droppedPct: agg(ph.droppedPct),
        p95IntervalMs: agg(ph.p95IntervalMs),
        worstIntervalMs: agg(ph.worstIntervalMs),
        maxGapMs: agg(ph.maxGapMs),
        blockingMs: agg(ph.blockingMs),
        frameCount: agg(ph.frameCount),
        coveragePct: agg(ph.coveragePct),
        divergencePoints: agg(ph.divergencePoints),
      };
    }
    cells[key] = {
      target: cell.target,
      profile: cell.profile,
      publishable: cell.publishable,
      status: cell.status,
      verdict: cell.verdict,
      runsMeasured: `${cell.runsMeasured}/${cell.runsTotal}`,
      invalidReasons: cell.invalidReasons || [],
      notes: cell.notes || [],
      calibrationMs: agg(cell.calibrationMs),
      phases,
      provenance: provenanceFor(byCell[key] || []),
    };
  }

  return {
    schema: 'frame-budget-bench/2-digest',
    note: 'Traces removed. The raw results.json is the published artefact; this is the readable companion.',
    batchId: batch.batchId,
    methodologyVersion: batch.methodologyVersion,
    startedAt: batch.startedAt,
    finishedAt: batch.finishedAt,
    contextMode: batch.contextMode,
    primaryInstrumentSetting: batch.primaryInstrumentSetting,
    host: batch.host,
    git: batch.git,
    browser: batch.browser,
    thresholds: batch.thresholds || null,
    cells,
  };
}

export function markdown(d, extra = {}) {
  const L = [];
  L.push(`# Batch ${d.batchId}`);
  L.push('');
  L.push(`- methodology: ${d.methodologyVersion}`);
  L.push(`- started ${d.startedAt}, finished ${d.finishedAt}`);
  const b = d.browser || {};
  L.push(
    `- browser: ${b.driverKind || b.driver || '?'} ${b.driverVersion || ''}, chromium ${
      b.browserBuild || '?'
    }, ${b.headful ? 'headed' : 'headless'}${b.softwareGl ? ', software GL' : ''}`
  );
  const h = d.host || {};
  L.push(
    `- host: ${h.platform}/${h.arch}, ${h.cpuModel || '?'}, ${h.cpuCount} cpus, ${
      h.totalMemGB
    }GB, node ${h.nodeVersion}`
  );
  L.push(`- git: ${d.git && d.git.commit ? `${d.git.commit}${d.git.dirty ? ' (dirty)' : ''}` : (d.git && d.git.reason) || 'unknown'}`);
  L.push(`- context mode: ${d.contextMode}`);
  if (extra.gate) L.push(`- calibration gate: ${extra.gate}`);
  if (extra.sources) {
    L.push('');
    L.push('## Sources measured');
    L.push('');
    L.push('| label | source file | sha256 (first 16) | bytes | modified |');
    L.push('|---|---|---|---|---|');
    for (const s of extra.sources) {
      L.push(`| ${s.label} | \`${s.source}\` | ${s.sha256.slice(0, 16)} | ${s.bytes} | ${s.modified} |`);
    }
  }

  L.push('');
  L.push('## Verdicts');
  L.push('');
  L.push('| target | profile | publishable | status | verdict | runs | driver |');
  L.push('|---|---|---|---|---|---|---|');
  for (const c of Object.values(d.cells)) {
    L.push(
      `| ${c.target} | ${c.profile} | ${c.publishable ? 'yes' : 'no'} | ${c.status} | ${
        c.verdict || '-'
      } | ${c.runsMeasured} | ${(c.provenance && c.provenance.driver) || '-'} |`
    );
  }

  L.push('');
  L.push('## Phases');
  for (const c of Object.values(d.cells)) {
    L.push('');
    L.push(`### ${c.target} / ${c.profile}: ${c.status}${c.verdict ? ` ${c.verdict}` : ''}`);
    if (c.invalidReasons.length) L.push(`INVALID: ${c.invalidReasons.join(', ')}`);
    for (const n of c.notes) L.push(`note: ${n}`);
    const p = c.provenance || {};
    if (p.pageSaw) {
      L.push(
        `page saw: dpr ${p.pageSaw.dpr}, cores ${p.pageSaw.cores}, memory ${
          p.pageSaw.memoryPropertyPresent ? p.pageSaw.memory : 'absent'
        }, spoof ${p.pageSaw.spoofApplied ? 'applied' : 'NOT APPLIED'}, calibration ${fmt(
          c.calibrationMs,
          'ms'
        )}`
      );
    }
    if (p.cadence) {
      L.push(
        `cadence: renderer served frames at ${p.cadence.observedMs}ms (~${p.cadence.estimatedHz}Hz)` +
          `, METHODOLOGY declares ${p.cadence.declaredMs}ms (${p.cadence.declaredHz}Hz)` +
          (p.cadence.matchesDeclared
            ? ''
            : '. MISMATCH: the compositor dropped-frame count is measured against the renderer cadence, the gap rule against the declared one. Quote neither without saying which.')
      );
    }
    if (p.emulationProblems && p.emulationProblems.length) {
      L.push(`emulation problems: ${p.emulationProblems.join('; ')}`);
    }
    if (p.protocolErrors && p.protocolErrors.length) {
      L.push(`protocol errors: ${p.protocolErrors.length}`);
    }
    if (p.pageErrors && p.pageErrors.length) L.push(`page errors: ${p.pageErrors.join(' | ')}`);
    if (p.bytes) {
      L.push(
        `bytes: ${p.bytes.totalBytes} total, ${p.bytes.completeness}` +
          (p.bytes.requestsStillInFlight ? `, ${p.bytes.requestsStillInFlight} still in flight` : '') +
          (p.bytes.requestsFailed ? `, ${p.bytes.requestsFailed} FAILED` : '')
      );
    }
    if (p.readbackStart || p.readbackEnd) {
      L.push(
        `readback: start ${JSON.stringify(p.readbackStart)} end ${JSON.stringify(p.readbackEnd)}`
      );
    }
    if (p.phaseWindowClosedOn) L.push(`window closed on: ${JSON.stringify(p.phaseWindowClosedOn)}`);
    if (!c.phases || !Object.keys(c.phases).length) continue;
    L.push('');
    L.push(
      '| phase | kind | verdicts | dropped % judged | dropped % raf@60Hz | dropped % compositor | p95 ms | worst ms | maxGap ms | blocking ms | frames | judged on |'
    );
    L.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const [name, ph] of Object.entries(c.phases)) {
      L.push(
        `| ${name} | ${ph.judgedAs || ph.kind}${ph.downgradedToTransient ? ' (downgraded)' : ''} | ${(
          ph.verdicts || []
        ).join(',')} | ${fmt(ph.droppedPct)} | ${
          (ph.droppedByInstrument || {}).raf ?? 'n/a'
        } | ${(ph.droppedByInstrument || {}).drawframe ?? 'n/a'} | ${fmt(ph.p95IntervalMs)} | ${fmt(
          ph.worstIntervalMs
        )} | ${fmt(ph.maxGapMs)} | ${fmt(ph.blockingMs)} | ${fmt(ph.frameCount)} | ${
          (ph.judgingInstruments || []).join('+') || ph.judgedOn || '-'
        } |`
      );
    }
  }
  L.push('');
  return L.join('\n');
}

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: node tools/digest.mjs results/<batchId>/results.json');
    process.exit(2);
  }
  const batch = JSON.parse(await fs.readFile(file, 'utf8'));
  const d = digest(batch);
  const dir = path.dirname(file);
  await fs.writeFile(path.join(dir, 'digest.json'), JSON.stringify(d, null, 2));
  await fs.writeFile(path.join(dir, 'DIGEST.md'), markdown(d));
  console.log(path.join(dir, 'DIGEST.md'));
}

if (import.meta.url === `file://${process.argv[1]}`) main();
