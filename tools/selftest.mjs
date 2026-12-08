#!/usr/bin/env node
// Harness self-check: the same file in both slots of an A/B has to produce
// near-identical numbers.
//
// If it does not, run-to-run noise on this machine is larger than the
// differences we would be claiming to measure, and no comparison this harness
// produces means anything. That is worth knowing before spending an hour on a
// batch, not after.
//
// This also runs inside the calibration gate. It is here on its own because it
// is the check worth repeating when a machine starts behaving strangely.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../lib/server.mjs';
import { launchBrowser } from '../lib/browser.mjs';
import { getProfile } from '../lib/profiles.mjs';
import { runOne } from '../lib/runner.mjs';
import { attachCdp } from '../lib/cdp.mjs';
import { installProfile } from '../lib/emulation.mjs';
import { installMonitor } from '../lib/page-monitor.mjs';
import { calibrate } from '../lib/calibrate.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPEATS = 4;

const server = await startServer({ root: REPO });
const session = await launchBrowser({ headful: process.argv.includes('--headful') });

try {
  const profile = getProfile('desk');

  const basePage = await session.browser.newPage();
  const cdp = await attachCdp(basePage, 'selftest-baseline');
  await installMonitor(cdp);
  await installProfile(cdp, profile);
  await basePage.goto(server.url('fixtures/blank.html'), { waitUntil: 'load' });
  const baseline1xMs = (await calibrate(basePage)).calibrationMs;
  await basePage.close();

  const samples = [];
  for (let i = 0; i < REPEATS; i++) {
    process.stdout.write(`  run ${i + 1} of ${REPEATS} ... `);
    const r = await runOne({
      browser: session.browser,
      target: { label: `slot-${i}`, url: server.url('fixtures/light/'), mode: 'scroll' },
      profile,
      baseline1xMs,
      runIndex: i,
    });
    const phase = r.phases.find((p) => p.name === 'scroll-down');
    const m = phase ? phase.judged : null;
    samples.push({
      status: r.status,
      p95: m ? m.p95IntervalMs : null,
      dropped: m ? m.droppedPct : null,
      frames: m ? m.frameCount : null,
      instrument: phase ? (phase.judgingInstruments || []).join('+') : null,
    });
    console.log(
      r.status === 'MEASURED'
        ? `p95 ${samples[i].p95}ms, dropped ${samples[i].dropped}%, ${samples[i].frames} frames [${samples[i].instrument}]`
        : `INVALID: ${r.invalidReasons.join(', ')}`
    );
  }

  const p95s = samples.map((s) => s.p95).filter((v) => typeof v === 'number');
  if (p95s.length < REPEATS) {
    console.log('\nFAIL: not every run produced a number. See the INVALID reasons above.');
    process.exit(1);
  }
  const min = Math.min(...p95s);
  const max = Math.max(...p95s);
  const spread = max - min;
  const tolerance = Math.max(3, min * 0.25);
  const ok = spread <= tolerance;

  console.log(
    `\np95 across ${REPEATS} identical runs: min ${min}ms, max ${max}ms, spread ${round2(spread)}ms, tolerance ${round2(tolerance)}ms`
  );
  console.log(ok ? 'PASS' : 'FAIL: this machine is too noisy for the differences we would be claiming.');
  process.exit(ok ? 0 : 1);
} finally {
  await session.close();
  await server.close();
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
