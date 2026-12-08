// Batch assembly and the results file.
//
// Two rules enforced here rather than documented and hoped for:
//
// 1. A batch summary reports the median AND the max of every per-run figure.
//    Taking a median of five worst-frame numbers throws away the outlier, and
//    the entire justification for tracking a worst frame is that the outlier is
//    what a person remembers.
//
// 2. A number from a profile marked publishable:false is written into the file
//    but flagged, so it cannot be lifted into sales copy by accident.

import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { aggregateAcrossRuns } from './metrics.mjs';

export function newBatchId(nowMs) {
  const d = new Date(nowMs);
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const rand = Math.random().toString(36).slice(2, 10);
  return `${stamp}-${rand}`;
}

export function hostInfo() {
  return {
    platform: process.platform,
    arch: process.arch,
    cpuModel: (os.cpus()[0] || {}).model || 'unknown',
    cpuCount: os.cpus().length,
    totalMemGB: Math.round((os.totalmem() / 1024 / 1024 / 1024) * 10) / 10,
    nodeVersion: process.version,
    osRelease: os.release(),
  };
}

export function gitCommit(cwd) {
  // v1 recorded null here because the folder was not a git repo. Recording the
  // reason is more useful than recording null.
  try {
    const sha = execSync('git rev-parse HEAD', {
      cwd,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
    let dirty = false;
    try {
      dirty =
        execSync('git status --porcelain', { cwd, stdio: ['ignore', 'pipe', 'ignore'] })
          .toString()
          .trim().length > 0;
    } catch {
      /* ignore */
    }
    return { commit: sha, dirty, reason: null };
  } catch {
    return {
      commit: null,
      dirty: null,
      reason: 'not-a-git-repo-or-git-unavailable',
    };
  }
}

/**
 * Collapse the runs for one target+profile into a publishable row.
 * INVALID runs never contribute a number. If a majority of runs are INVALID the
 * whole cell is INVALID, because a median over the two runs that happened to
 * work is not a measurement of anything.
 */
export function summariseCell(runs) {
  const measured = runs.filter((r) => r.status === 'MEASURED');
  const invalid = runs.filter((r) => r.status === 'INVALID');

  if (measured.length === 0 || measured.length < Math.ceil(runs.length / 2)) {
    return {
      status: 'INVALID',
      verdict: null,
      runsTotal: runs.length,
      runsMeasured: measured.length,
      invalidReasons: dedupe(invalid.flatMap((r) => r.invalidReasons)),
      notes: dedupe(invalid.map((r) => r.note).filter(Boolean)).slice(0, 5),
      phases: null,
    };
  }

  const phaseNames = dedupe(measured.flatMap((r) => r.phases.map((p) => p.name)));
  const phases = {};
  for (const name of phaseNames) {
    const records = measured
      .map((r) => r.phases.find((p) => p.name === name))
      .filter(Boolean);
    // The judged figures are the worst of the available instruments, metric by
    // metric, with the instrument that produced each one recorded next to it.
    const pick = (field) => records.map((rec) => (rec.judged || {})[field]);

    phases[name] = {
      kind: records[0]?.kind || 'steady',
      judgedOn: records[0]?.judgedOn || null,
      judgedAs: records[0]?.judgedAs || records[0]?.kind || null,
      downgradedToTransient: records.some((rec) => rec.downgradedToTransient),
      judgingInstruments: records[0]?.judgingInstruments || null,
      verdicts: records.map((rec) => rec.verdict),
      droppedPct: aggregateAcrossRuns(pick('droppedPct')),
      p95IntervalMs: aggregateAcrossRuns(pick('p95IntervalMs')),
      worstIntervalMs: aggregateAcrossRuns(pick('worstIntervalMs')),
      maxGapMs: aggregateAcrossRuns(pick('maxGapMs')),
      blockingMs: aggregateAcrossRuns(
        records.map((rec) => (rec.instruments.raf || {}).blockingMs)
      ),
      frameCount: aggregateAcrossRuns(pick('frameCount')),
      divergencePoints: aggregateAcrossRuns(
        records.map((rec) => (rec.divergence ? rec.divergence.points : null))
      ),
      coveragePct: aggregateAcrossRuns(
        records.map((rec) => (rec.detail ? rec.detail.coveragePct : null))
      ),
    };
  }

  const verdicts = measured.map((r) => r.verdict);
  const verdict = verdicts.includes('FAIL') ? 'FAIL' : 'PASS';

  return {
    status: 'MEASURED',
    verdict,
    runsTotal: runs.length,
    runsMeasured: measured.length,
    invalidReasons: dedupe(invalid.flatMap((r) => r.invalidReasons)),
    calibrationMs: aggregateAcrossRuns(
      measured.map((r) => r.provenance.calibration?.calibrationMs ?? null)
    ),
    phases,
  };
}

export function buildBatch({
  batchId,
  startedAt,
  finishedAt,
  runs,
  browserMeta,
  contextMode,
  methodologyVersion,
  repoRoot,
  primaryInstrumentSetting,
}) {
  const cells = {};
  for (const run of runs) {
    const key = `${run.target}::${run.profile}`;
    (cells[key] = cells[key] || []).push(run);
  }

  const summary = {};
  for (const [key, group] of Object.entries(cells)) {
    const [target, profile] = key.split('::');
    summary[key] = {
      target,
      profile,
      publishable: group[0]?.provenance?.profileRequested?.publishable ?? false,
      ...summariseCell(group),
    };
  }

  return {
    schema: 'frame-budget-bench/2',
    batchId,
    methodologyVersion,
    startedAt: new Date(startedAt).toISOString(),
    finishedAt: new Date(finishedAt).toISOString(),
    contextMode,
    primaryInstrumentSetting,
    host: hostInfo(),
    git: gitCommit(repoRoot),
    browser: browserMeta,
    summary,
    runs,
  };
}

export async function writeBatch(batch, outDir) {
  const dir = path.resolve(outDir, batch.batchId);
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, 'results.json');
  await fs.writeFile(file, JSON.stringify(batch, null, 2), 'utf8');
  return file;
}

function dedupe(arr) {
  return Array.from(new Set(arr.filter((x) => x !== undefined && x !== null)));
}
