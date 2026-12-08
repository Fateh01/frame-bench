#!/usr/bin/env node
// Verify the --connect path without needing a phone.
//
// --connect exists so the harness can drive Chrome on a real Android device over
// adb. That path has a lot of small differences from a locally launched browser:
// no viewport override, no navigator spoofing, no calibration baseline, one
// shared session for every run, and the emulation verification step has nothing
// to check against.
//
// None of that needs a phone to test. It needs a browser this process did not
// configure, reached over the protocol. So this launches one with a debugging
// port open, attaches to it exactly the way it would attach to a phone, and runs
// a real measurement through it.
//
// If this passes, everything about --connect works except adb. If it fails,
// plugging in a phone is not going to help.
//
//   node tools/verify-connect.mjs

import path from 'node:path';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { startServer } from '../lib/server.mjs';
import { launchBrowser, connectBrowser } from '../lib/browser.mjs';
import { deviceProfile, SLOW_4G } from '../lib/profiles.mjs';
import { runOne } from '../lib/runner.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
}

async function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
  });
}

async function main() {
  const debugPort = await freePort();
  const server = await startServer({ root: REPO });

  // The stand-in for the phone. Everything after this line treats it as one.
  const host = await launchBrowser({
    extraArgs: [`--remote-debugging-port=${debugPort}`],
  });

  let session = null;
  try {
    const cdpUrl = `http://127.0.0.1:${debugPort}`;

    try {
      session = await connectBrowser({ cdpUrl });
      record('connectBrowser attaches over the protocol', true, session.meta.browserBuild);
    } catch (err) {
      record('connectBrowser attaches over the protocol', false, err.message);
      return;
    }

    record(
      'the connection is marked remote in provenance',
      session.meta.remote === true && session.meta.connectedTo === cdpUrl,
      `connectedTo ${session.meta.connectedTo}`
    );

    const profile = deviceProfile({ cpu: 4, network: SLOW_4G });
    record(
      'the device profile is not publishable',
      profile.publishable === false && profile.realDevice === true,
      'a phone spot check never goes in the same table as a profile result'
    );

    const run = await runOne({
      browser: session.browser,
      target: { label: 'connect-check', url: server.url('fixtures/light/'), mode: 'scroll' },
      profile,
      // No 1x baseline exists on a device, so the throttle ratio check cannot
      // run. It has to be skipped rather than failed.
      baseline1xMs: null,
      runIndex: 0,
    });

    record(
      'a measurement completes over the connection',
      run.status === 'MEASURED',
      run.status === 'MEASURED'
        ? `${run.verdict}, driver ${run.driver}`
        : `INVALID: ${run.invalidReasons.join(', ')} ${run.note || ''}`
    );

    record(
      'nothing about the screen was overridden',
      run.provenance.emulationProblems.length === 0 &&
        run.provenance.pageSaw &&
        run.provenance.pageSaw.spoofApplied === false,
      run.provenance.pageSaw
        ? `device reported dpr ${run.provenance.pageSaw.dpr}, cores ${run.provenance.pageSaw.cores}, ${run.provenance.pageSaw.innerWidth}x${run.provenance.pageSaw.innerHeight}`
        : 'no readback'
    );

    record(
      'the CPU throttle was still applied',
      run.provenance.calibration && run.provenance.calibration.calibrationMs > 0,
      run.provenance.calibration
        ? `${run.provenance.calibration.calibrationMs}ms at 4x, ratio check ${run.provenance.calibration.checked ? 'ran' : 'skipped, no baseline'}`
        : 'no calibration recorded'
    );

    record(
      'no protocol errors',
      (run.provenance.protocolErrors || []).length === 0,
      (run.provenance.protocolErrors || []).map((e) => e.method).join(', ')
    );

    const scroll = run.phases.find((p) => p.name === 'scroll-down');
    record(
      'the scroll driver worked out the viewport from the page',
      !!scroll && scroll.detail && typeof scroll.detail.coveragePct === 'number',
      scroll && scroll.detail
        ? `covered ${scroll.detail.coveragePct}%, gesture ${scroll.detail.gestureSourceType}${scroll.detail.gestureFellBackFromTouch ? ' (fell back from touch)' : ''}`
        : 'no scroll phase'
    );
  } finally {
    if (session) await session.close();
    await host.close();
    await server.close();
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
  if (failed.length) {
    console.log('\nThe --connect path is not working. A phone will not fix these:');
    for (const f of failed) console.log(`  - ${f.name}: ${f.detail}`);
  } else {
    console.log('\nEverything --connect needs works except adb itself. See phone-setup.md.');
  }
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
});
