#!/usr/bin/env node
// Environment check. Run this first, and run it again whenever something
// behaves oddly.
//
// Every check here is something that, when broken, produces plausible looking
// numbers rather than an error. That is the failure mode worth spending a
// minute to rule out.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../lib/server.mjs';
import { launchBrowser, loadDriver } from '../lib/browser.mjs';
import { attachCdp } from '../lib/cdp.mjs';
import { installProfile, verifyEmulation } from '../lib/emulation.mjs';
import { installMonitor, sleep } from '../lib/page-monitor.mjs';
import { calibrate } from '../lib/calibrate.mjs';
import { getProfile } from '../lib/profiles.mjs';
import { startTracing, stopTracing, findMarkTs } from '../lib/trace.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];

// Three states, not two. A warning is something that changes what a run means
// but does not stop it being a run, and treating those as failures would train
// you to ignore the output.
function record(name, ok, detail) {
  results.push({ name, ok, detail, level: 'check' });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
}

function warn(name, ok, detail) {
  results.push({ name, ok, detail, level: 'warn' });
  console.log(`${ok ? 'ok  ' : 'warn'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
}

async function main() {
  const major = parseInt(process.versions.node.split('.')[0], 10);
  record('node 20 or newer', major >= 20, process.version);

  let driver = null;
  try {
    driver = loadDriver();
    record('browser driver installed', true, `${driver.source} ${driver.version}`);
  } catch (err) {
    record('browser driver installed', false, err.message.split('\n')[0]);
    finish();
    return;
  }

  const server = await startServer({ root: REPO });
  record('static server starts', true, server.origin);

  let session = null;
  try {
    session = await launchBrowser({});
    record('browser launches', true, session.meta.browserBuild);
  } catch (err) {
    record('browser launches', false, err.message);
    await server.close();
    finish();
    return;
  }

  const page = await session.browser.newPage();
  try {
    const cdp = await attachCdp(page, 'doctor');
    record('CDP session opens', true, '');

    const profile = getProfile('mid');
    await installMonitor(cdp);
    await installProfile(cdp, profile);
    await page.goto(server.url('fixtures/light/'), { waitUntil: 'load', timeout: 30000 });

    const emu = await verifyEmulation(page, profile);
    record(
      'profile spoofing applies',
      emu.ok,
      emu.ok
        ? `page saw dpr ${emu.seen.dpr}, cores ${emu.seen.cores}, memory ${emu.seen.memory}`
        : emu.problems.join('; ')
    );

    const monitor = await page.evaluate(() => ({
      present: !!window.__fbbMonitor,
      longTask: window.__fbbMonitor ? window.__fbbMonitor.snapshot().longTaskSupported : false,
    }));
    record('in-page monitor installed', monitor.present, '');
    record(
      'long task observer works',
      monitor.longTask,
      monitor.longTask ? '' : 'blockingMs will be null and every steady verdict will be INVALID'
    );

    const cal = await calibrate(page);
    record('throttle calibration runs', cal.calibrationMs > 0, `${cal.calibrationMs}ms at 4x`);

    // Real input gestures, one source at a time.
    //
    // This is not a formality. gestureSourceType "touch" is accepted by CDP and
    // then scrolls nothing in some headless builds: the call succeeds, the page
    // does not move, and a scroll pass would report zero coverage with no error
    // anywhere. The scroll driver falls back when that happens, and this tells
    // you whether it will have to.
    const gestureResults = [];
    for (const src of ['touch', 'mouse', 'default']) {
      await page.evaluate(() => {
        (document.scrollingElement || document.documentElement).scrollTop = 0;
      });
      await sleep(120);
      const g = await cdp.send('Input.synthesizeScrollGesture', {
        x: 200, y: 400, xDistance: 0, yDistance: -600,
        speed: 900, gestureSourceType: src, preventFling: true,
      });
      await sleep(200);
      const top = await page.evaluate(
        () => (document.scrollingElement || document.documentElement).scrollTop
      );
      gestureResults.push({ src, ok: g.ok && top > 100, top });
    }
    const anyGesture = gestureResults.some((r) => r.ok);
    const touchWorks = gestureResults.find((r) => r.src === 'touch').ok;
    record(
      'at least one scroll gesture source works',
      anyGesture,
      gestureResults.map((r) => `${r.src}:${r.ok ? 'moved' : 'no'} (${r.top}px)`).join(', ')
    );
    warn(
      'touch gestures work on this build',
      touchWorks,
      touchWorks
        ? 'scroll runs measure the touch path'
        : 'the scroll driver will fall back to "default" and record it. Runs from this machine are not a claim about compositor-thread touch scrolling.'
    );

    // Tracing plus clock alignment. Without the alignment mark every presented
    // frame timestamp is guesswork.
    //
    // This has to run against an animating page. A static page correctly
    // presents no new frames, so checking DrawFrame on fixtures/light would
    // report zero and look like a broken instrument.
    await page.goto(server.url('fixtures/heavy-compositor/l2.html'), {
      waitUntil: 'load',
      timeout: 30000,
    });
    const traceOk = await startTracing(cdp);
    const markStart = await page.evaluate(() => {
      performance.mark('fbb:align');
      const e = performance.getEntriesByName('fbb:align', 'mark');
      return e.length ? e[e.length - 1].startTime : null;
    });
    await sleep(2500);
    const trace = await stopTracing(cdp);
    const drawFrames = trace.events.filter((e) => e.name === 'DrawFrame').length;
    const droppedFrames = trace.events.filter((e) => e.name === 'DroppedFrame').length;
    const rasterTasks = trace.events.filter((e) => e.name === 'RasterTask').length;
    const markTs = findMarkTs(trace.events, 'fbb:align');
    record('Tracing.start accepted', traceOk, '');
    record(
      'trace carries the alignment mark',
      markTs !== null && markStart !== null,
      markTs === null ? 'no fbb:align event, drawframe timestamps cannot be trusted' : ''
    );
    record(
      'trace carries compositor frame events',
      drawFrames + droppedFrames > 0,
      `${drawFrames} DrawFrame and ${droppedFrames} DroppedFrame in 2.5s on an animating page. Zero of both means this build does not report presented frames and drawframe cannot be the primary instrument here.`
    );
    record(
      'trace carries raster work',
      rasterTasks > 0,
      `${rasterTasks} RasterTask events. This is the ground truth the compositor probe compares against, so zero here makes the probe uninterpretable.`
    );

    const cast = await cdp.send('Page.startScreencast', {
      format: 'jpeg', quality: 5, maxWidth: 200, maxHeight: 200, everyNthFrame: 1,
    });
    await cdp.send('Page.stopScreencast');
    record('screencast starts', cast.ok, '');

    record(
      'no protocol errors during the check',
      cdp.errors.length === 0,
      cdp.errors.map((e) => e.method).join(', ')
    );
  } catch (err) {
    record('doctor completed without throwing', false, err.message);
  } finally {
    await page.close().catch(() => {});
    await session.close();
    await server.close();
  }

  finish();
}

function finish() {
  const failed = results.filter((r) => !r.ok && r.level === 'check');
  const warned = results.filter((r) => !r.ok && r.level === 'warn');
  console.log(
    `\n${results.filter((r) => r.ok).length} passed, ${failed.length} failed, ${warned.length} warnings`
  );
  if (warned.length) {
    console.log('\nWarnings. These do not stop a run, they change what it means:');
    for (const w of warned) console.log(`  - ${w.name}: ${w.detail}`);
  }
  if (failed.length) {
    console.log('\nFailures. Fix these before trusting any number:');
    for (const f of failed) console.log(`  - ${f.name}: ${f.detail}`);
  }
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
});
