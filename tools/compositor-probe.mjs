#!/usr/bin/env node
// The compositor probe. This is step one of the v2 build and it is an
// experiment, not a feature.
//
// The question: can this harness detect a page whose entire cost is compositor
// and GPU work, with no JavaScript at all? On 2026-08-25 a 3,187 line template
// with 36 live backdrop-filter elements produced a trace indistinguishable from
// a 784 byte blank page. Either the instrument is blind or the page really was
// free, and until this runs we do not know which.
//
// How it answers it: five rungs of the same fixture, three instruments watching
// the same window, plus an independent ground truth that does not count frames
// at all.
//
// Read the output in this order.
//
// 1. drawCost. This is the ground truth: the mean duration of one compositor
//    draw, taken from the trace. It is a duration, not a frame count, so
//    nothing that fools a frame counter can fool it. If l4 is not at least
//    three times l0, the FIXTURE is wrong and nothing else in the table means
//    anything. Fix that first and ignore the rest.
//
//    rasterMs is printed next to it and is usually near zero here. That is
//    correct and it is worth knowing why: rasterisation happens once at load,
//    and a transform animation over a blurred backdrop re-rasterises nothing.
//    Raster time is the right ground truth for a repainting page and the wrong
//    one for this fixture.
//
// 2. raf. The v1 instrument, included as the negative control. My prediction is
//    that it reports close to 0% dropped on every rung.
//
// 3. drawframe. Candidate A. If this separates l0 from l4, it is the mechanism
//    and it becomes the primary instrument.
//
// 4. screencast. Candidate B. I expect it to show a difference and to be
//    useless as a timing instrument, because it coalesces frames and costs
//    compositor time itself.
//
// If the ground truth says l4 is expensive and neither candidate sees it, that
// is the finding, and METHODOLOGY section 5 has to say plainly that a pass means
// main thread only.

import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { startServer } from '../lib/server.mjs';
import { launchBrowser } from '../lib/browser.mjs';
import { getProfile } from '../lib/profiles.mjs';
import { attachCdp } from '../lib/cdp.mjs';
import { installProfile, applyRuntimeOverrides, verifyEmulation } from '../lib/emulation.mjs';
import { installMonitor, sliceMonitor, sleep } from '../lib/page-monitor.mjs';
import { calibrate } from '../lib/calibrate.mjs';
import { rafInstrument, drawFrameInstrument, screencastInstrument } from '../lib/instruments/index.mjs';
import { PROBE_CATEGORIES } from '../lib/trace.mjs';
import { analyseFrames } from '../lib/metrics.mjs';
import { LEVELS } from '../fixtures/heavy-compositor/generate.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OBSERVE_MS = 10000;

function parseArgs(argv) {
  const out = { headful: false, both: true, cpu: [1, 6], observeMs: OBSERVE_MS, softwareGl: false, out: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--headful-only') { out.headful = true; out.both = false; }
    else if (a === '--headless-only') { out.headful = false; out.both = false; }
    else if (a === '--software-gl') out.softwareGl = true;
    else if (a === '--observe') out.observeMs = parseInt(argv[++i], 10);
    else if (a === '--cpu') out.cpu = argv[++i].split(',').map((n) => parseInt(n, 10));
    else if (a === '--out') out.out = path.resolve(argv[++i]);
    else throw new Error(`Unknown flag: ${a}`);
  }
  return out;
}

async function measureRung({ browser, server, level, cpuRate, observeMs }) {
  const profile = { ...getProfile('desk'), cpu: cpuRate };
  const page = await browser.newPage();
  const cdp = await attachCdp(page, `probe-l${level}-cpu${cpuRate}`);

  const raf = rafInstrument();
  const draw = drawFrameInstrument({ categories: PROBE_CATEGORIES });
  const cast = screencastInstrument();
  const ctx = { page, cdp, profile, target: { label: `l${level}` } };

  try {
    await installMonitor(cdp);
    await installProfile(cdp, profile);
    await draw.startRun(ctx);
    await raf.startRun(ctx);
    await cast.startRun(ctx);

    await page.goto(server.url(`fixtures/heavy-compositor/l${level}.html`), {
      waitUntil: 'load',
      timeout: 60000,
    });
    await applyRuntimeOverrides(cdp, profile);
    await draw.afterNavigation(ctx);
    await cast.afterNavigation(ctx);

    const emu = await verifyEmulation(page, profile);
    const cal = await calibrate(page);

    // Let the animation reach a steady state before the window opens. The first
    // second after load includes layer creation, which is a one-off cost and not
    // what this fixture is about.
    await sleep(1200);

    const t0 = await page.evaluate(() => performance.now());
    await sleep(observeMs);
    const t1 = await page.evaluate(() => performance.now());

    const rafSlice = await sliceMonitor(page, t0, t1);
    await draw.stopRun(ctx);
    await cast.stopRun(ctx);

    const drawGot = await draw.framesIn(ctx, t0, t1);
    const castGot = await cast.framesIn(ctx, t0, t1);
    const work = draw.compositorWork(t0, t1);

    const window = t1 - t0;
    return {
      level,
      cpuRate,
      windowMs: Math.round(window),
      emulationOk: emu.ok,
      emulationProblems: emu.problems,
      calibrationMs: cal.calibrationMs,
      protocolErrors: cdp.errors.length,
      drawFrameError: draw.error(),
      traceEvents: draw.rawEventCount(),
      raf: analyseFrames(rafSlice.frames, window),
      drawframe: analyseFrames(drawGot.frames, window, {
        explicitDropped: drawGot.droppedFrameEvents,
      }),
      screencast: analyseFrames(castGot.frames, window),
      droppedFrameEvents: drawGot.droppedFrameEvents ?? null,
      drawCostMeanMs: work ? work.drawCostMeanMs : null,
      drawCostTotalMs: work ? work.drawCostTotalMs : null,
      drawCostEvent: work ? work.drawCostEvent : null,
      drawCostCount: work ? work.drawCostCount : 0,
      rasterMs: work ? work.rasterMs : null,
      topCosts: work ? work.top : null,
      longTaskCount: rafSlice.longTasks.length,
    };
  } finally {
    await page.close().catch(() => {});
  }
}

async function runMode({ headful, softwareGl, server, cpuRates, observeMs }) {
  const session = await launchBrowser({ headful, softwareGl });
  const rows = [];
  try {
    for (const cpuRate of cpuRates) {
      for (const spec of LEVELS) {
        process.stdout.write(
          `  ${headful ? 'headful' : 'headless'} cpu ${cpuRate}x l${spec.level} ... `
        );
        const row = await measureRung({
          browser: session.browser,
          server,
          level: spec.level,
          cpuRate,
          observeMs,
        });
        rows.push({ ...row, headful });
        console.log(
          `drawCost ${fmt(row.drawCostMeanMs)}ms  raf ${fmt(row.raf.droppedPctRaw)}%  draw ${fmt(row.drawframe.droppedPctRaw)}%  cast ${row.screencast.frameCount}f`
        );
      }
    }
  } finally {
    await session.close();
  }
  return { rows, meta: session.meta };
}

function fmt(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return 'n/a';
  return String(Math.round(n * 10) / 10);
}

function table(rows) {
  const head = [
    'mode', 'cpu', 'rung', 'drawCost ms', 'rasterMs', 'raf drop%', 'raf fps',
    'draw drop%', 'draw fps', 'presented', 'dropped', 'cast frames', 'longTasks',
  ];
  const lines = [head.join(' | ')];
  lines.push(head.map((h) => '-'.repeat(h.length)).join('-|-'));
  for (const r of rows) {
    lines.push(
      [
        r.headful ? 'headful' : 'headless',
        `${r.cpuRate}x`,
        `l${r.level}`,
        fmt(r.drawCostMeanMs),
        fmt(r.rasterMs),
        fmt(r.raf.droppedPctRaw),
        fmt(r.raf.fps),
        fmt(r.drawframe.droppedPctRaw),
        fmt(r.drawframe.fps),
        String(r.drawframe.frameCount),
        String(r.droppedFrameEvents ?? 'n/a'),
        String(r.screencast.frameCount),
        String(r.longTaskCount),
      ].join(' | ')
    );
  }
  return lines.join('\n');
}

function interpret(rows) {
  const out = [];
  const modes = [...new Set(rows.map((r) => (r.headful ? 'headful' : 'headless')))];

  for (const mode of modes) {
    for (const cpu of [...new Set(rows.map((r) => r.cpuRate))]) {
      const set = rows.filter(
        (r) => (r.headful ? 'headful' : 'headless') === mode && r.cpuRate === cpu
      );
      const l0 = set.find((r) => r.level === 0);
      const l4 = set.find((r) => r.level === 4);
      if (!l0 || !l4) continue;
      const tag = `${mode} @ ${cpu}x`;

      // Gate 1: is the fixture actually expensive? Nothing below this line
      // means anything until this passes.
      if (l0.drawCostMeanMs === null || l4.drawCostMeanMs === null) {
        out.push(
          `${tag}: FIXTURE UNVERIFIED. The trace carried no compositor draw events, so there is no ground truth. ` +
            `Look at topCosts in the JSON output: a Chrome update may have renamed the event. Nothing below can be interpreted.`
        );
        continue;
      }
      if (l0.drawCostMeanMs <= 0) {
        out.push(`${tag}: FIXTURE UNVERIFIED. l0 draw cost measured as zero, which is not a usable denominator.`);
        continue;
      }
      const ratio = l4.drawCostMeanMs / l0.drawCostMeanMs;
      if (!Number.isFinite(ratio) || ratio < 3) {
        out.push(
          `${tag}: FIXTURE PROBLEM. l4 draw cost is only ${ratio.toFixed(2)}x l0 ` +
            `(${l4.drawCostMeanMs}ms vs ${l0.drawCostMeanMs}ms per frame). ` +
            `The ladder is not producing a real cost difference, so no conclusion about any instrument is valid. Fix the fixture first.`
        );
        continue;
      }
      out.push(
        `${tag}: fixture verified. Compositor draw cost per frame ${l0.drawCostMeanMs}ms at l0 -> ${l4.drawCostMeanMs}ms at l4 (${ratio.toFixed(1)}x), measured as ${l4.drawCostEvent}.`
      );

      const detects = (name, a, b) => {
        if (a === null || b === null) return { name, verdict: 'no data' };
        if (b >= 20 && a <= 2) return { name, verdict: `DETECTS (l0 ${fmt(a)}%, l4 ${fmt(b)}%)` };
        if (b - a >= 10) return { name, verdict: `partial (l0 ${fmt(a)}%, l4 ${fmt(b)}%)` };
        return { name, verdict: `BLIND (l0 ${fmt(a)}%, l4 ${fmt(b)}%)` };
      };

      const rafR = detects('raf', l0.raf.droppedPctRaw, l4.raf.droppedPctRaw);
      const drawR = detects('drawframe', l0.drawframe.droppedPctRaw, l4.drawframe.droppedPctRaw);
      out.push(`   raf:        ${rafR.verdict}`);
      out.push(`   drawframe:  ${drawR.verdict}${l4.drawFrameError ? ' [error: ' + l4.drawFrameError + ']' : ''}`);
      out.push(
        `   screencast: l0 ${l0.screencast.frameCount} frames, l4 ${l4.screencast.frameCount} frames in ${Math.round(l4.windowMs / 1000)}s`
      );

      if (drawR.verdict.startsWith('DETECTS') && rafR.verdict.startsWith('DETECTS')) {
        out.push(
          `   => Both instruments see it. On this machine the compositor applies back pressure to the main thread, ` +
            `so rAF slows down with it and is not blind here. drawframe stays the primary instrument because it is ` +
            `the one that cannot stop being right if that back pressure ever goes away.`
        );
      } else if (drawR.verdict.startsWith('DETECTS')) {
        out.push(
          `   => drawframe sees it and raf does not. This is the Vitrine failure reproduced. ` +
            `drawframe is the primary instrument and every v1 number is suspect.`
        );
      } else if (drawR.verdict.startsWith('BLIND') && rafR.verdict.startsWith('BLIND')) {
        out.push(
          `   => FINDING. The fixture is ${ratio.toFixed(1)}x more expensive and neither instrument sees it. ` +
            `METHODOLOGY section 5 has to say a pass means main thread only, and no compositor claim ships.`
        );
      }
    }
  }
  return out.join('\n');
}

async function main() {
  const args = parseArgs(process.argv);
  const server = await startServer({ root: REPO });
  console.log(`static server: ${server.origin}`);
  console.log(`observing each rung for ${args.observeMs}ms at cpu ${args.cpu.join('x, ')}x\n`);

  const rows = [];
  const metas = {};
  try {
    if (args.both || !args.headful) {
      const r = await runMode({
        headful: false, softwareGl: args.softwareGl, server,
        cpuRates: args.cpu, observeMs: args.observeMs,
      });
      rows.push(...r.rows);
      metas.headless = r.meta;
    }
    if (args.both || args.headful) {
      console.log('\nheadful pass. A real browser window is about to open. Leave the machine alone.\n');
      const r = await runMode({
        headful: true, softwareGl: args.softwareGl, server,
        cpuRates: args.cpu, observeMs: args.observeMs,
      });
      rows.push(...r.rows);
      metas.headful = r.meta;
    }
  } finally {
    await server.close();
  }

  console.log('\n' + table(rows) + '\n');
  console.log(interpret(rows));

  const outFile = args.out || path.join(REPO, 'results', 'compositor-probe.json');
  await fs.mkdir(path.dirname(outFile), { recursive: true });
  await fs.writeFile(
    outFile,
    JSON.stringify({ generatedAt: new Date().toISOString(), args, metas, rows }, null, 2),
    'utf8'
  );
  console.log(`\nraw output written to ${outFile}`);
}

main().catch((e) => {
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
});
