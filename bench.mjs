#!/usr/bin/env node
// Frame Bench, command line entry point.
//
// Everything runs from this one command. The static server starts itself, so
// there is no second terminal window and no targets.json to edit for a single
// URL.
//
//   node bench.mjs --target fixtures/light/            local path
//   node bench.mjs --target https://example.com/demo   any URL
//   node bench.mjs                                     everything in targets.json
//   node bench.mjs --gate                              calibration fixtures only
//
// Run `node bench.mjs --help` for the full flag list.

import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { startServer } from './lib/server.mjs';
import { launchBrowser, connectBrowser } from './lib/browser.mjs';
import { resolveProfiles, getProfile, deviceProfile, PROFILE_IDS, SLOW_4G } from './lib/profiles.mjs';
import { runOne } from './lib/runner.mjs';
import { buildBatch, writeBatch, newBatchId } from './lib/results.mjs';
import { attachCdp } from './lib/cdp.mjs';
import { installProfile } from './lib/emulation.mjs';
import { installMonitor } from './lib/page-monitor.mjs';
import { calibrate } from './lib/calibrate.mjs';
import { runGate, GATE_EXPECTATIONS, displayCadence } from './lib/gate.mjs';

const REPO = path.dirname(fileURLToPath(import.meta.url));
const METHODOLOGY_VERSION = '1.2-draft';

class UsageError extends Error {}

function parseArgs(argv) {
  const out = {
    target: null,
    profile: 'publishable',
    runs: 5,
    mode: null,
    context: 'cold',
    out: path.join(REPO, 'results'),
    headful: false,
    softwareGl: false,
    gate: false,
    skipGate: false,
    primary: 'auto',
    instruments: 'raf,drawframe,screencast',
    lan: false,
    label: null,
    adapter: null,
    connect: null,
    port: 0,
    deviceCpu: 1,
    deviceNetwork: false,
    help: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    switch (a) {
      case '--target': out.target = next(); break;
      case '--targets': out.targetsFile = path.resolve(next()); break;
      case '--label': out.label = next(); break;
      case '--adapter': out.adapter = next(); break;
      case '--profile': out.profile = next(); break;
      case '--runs': out.runs = parseInt(next(), 10); break;
      case '--mode': out.mode = next(); break;
      case '--context': out.context = next(); break;
      case '--out': out.out = path.resolve(next()); break;
      case '--primary': out.primary = next(); break;
      case '--instruments': out.instruments = next(); break;
      case '--headful': out.headful = true; break;
      case '--software-gl': out.softwareGl = true; break;
      case '--gate': out.gate = true; break;
      case '--skip-gate': out.skipGate = true; break;
      case '--lan': out.lan = true; break;
      case '--connect': out.connect = next(); break;
      case '--port': out.port = parseInt(next(), 10); break;
      case '--device-cpu': out.deviceCpu = parseInt(next(), 10); break;
      case '--device-network': out.deviceNetwork = true; break;
      case '-h':
      case '--help': out.help = true; break;
      default:
        // An unknown flag is a hard error. Silently ignoring one is how you end
        // up with a run that did not do what the command line said it did.
        throw new UsageError(`Unknown flag: ${a}`);
    }
  }
  if (!Number.isFinite(out.runs) || out.runs < 1) {
    throw new UsageError('--runs must be a positive integer');
  }
  if (!['cold', 'shared'].includes(out.context)) {
    throw new UsageError('--context must be "cold" or "shared"');
  }
  if (out.mode === 'api' && !out.adapter && out.target) {
    // Caught here rather than three minutes into a run, where it surfaces as a
    // target-error and looks like the page's fault.
    throw new UsageError(
      '--mode api needs --adapter <name>, naming a file in adapters/ without the extension'
    );
  }
  return out;
}

const HELP = `
Frame Bench

  node bench.mjs [flags]

Flags
  --target <url|path>   One target. A local path is served by the built-in
                        server. Without this, targets.json is used.
  --targets <file>      Target list to use instead of ./targets.json. One
                        batch, one file, one batchId.
  --label <name>        Name for the target in the results file.
  --adapter <name>      Adapter file in adapters/, without the extension.
                        Required with --mode api.
  --profile <list>      desk, ios-specs, mid, low, "all", or "publishable".
                        Default: publishable (ios-specs, mid, low).
  --runs <n>            Runs per target per profile. Default 5.
  --mode <name>         auto, api, actions, scroll, idle. Default auto.
                        "idle" is never chosen automatically and has to be
                        named here or in targets.json.
  --context <cold|shared>
                        cold  = a fresh browser for every run. Required for any
                                absolute number you intend to publish.
                        shared = one browser for all targets. Better for an A/B
                                because conditions are identical.
                        Default cold. Whichever is used is recorded.
  --primary <name>      Which instrument the verdict is built on.
                        auto (default), raf, drawframe.
  --instruments <list>  Which frame sources to record. Default all three.
  --headful             Run a real browser window. Do not touch the machine.
  --software-gl         Force software rasterisation. A stress ceiling, not a
                        simulation of any real device.
  --gate                Run the calibration fixtures and nothing else.
  --skip-gate           Skip the calibration gate before a normal run.
  --lan                 Bind the static server to the local network so a phone
                        can reach it. Prints the URL.
  --out <dir>           Where results go. Default ./results
  --port <n>            Fix the static server port. Needed with adb reverse so a
                        phone can reach this machine on a known port.

Real device, see phone-setup.md
  --connect <url>       Attach to a browser already running elsewhere, for
                        example Chrome on an Android phone forwarded to
                        http://127.0.0.1:9222 by adb. Implies --skip-gate and
                        marks the result as not publishable.
  --device-cpu <n>      CPU throttle to apply on the connected device. Default 1.
  --device-network      Apply Slow 4G on the connected device as well.

Examples
  node bench.mjs --gate
  node bench.mjs --target fixtures/light/ --profile desk --runs 3
  node bench.mjs --target fixtures/heavy-compositor/l4.html --mode idle
  node bench.mjs --target https://vendor.example/demo --profile mid
`;

async function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    process.stdout.write(HELP);
    return 0;
  }

  if (args.connect) {
    // A phone cannot run the gate: the fixtures assume a browser this process
    // launched and controls. Rather than quietly skipping it, say so.
    args.skipGate = true;
  }

  const server = await startServer({ root: REPO, lan: args.lan, port: args.port });
  console.log(`static server: ${server.origin}`);
  if (args.lan) {
    for (const o of server.lanOrigins) console.log(`  on your network: ${o}`);
    if (!server.lanOrigins.length) {
      console.log('  no external network interface found, nothing to give a phone');
    }
  }

  const batchId = newBatchId(Date.now());
  const startedAt = Date.now();

  try {
    if (args.gate) {
      const gate = await runGate({ server, args, repo: REPO, batchId });
      printGate(gate);
      await saveGate(gate, batchId);
      return gate.ok ? 0 : 1;
    }

    const targets = await resolveTargets(args, server, REPO);
    if (!targets.length) {
      console.error('No targets. Pass --target or fill in targets.json.');
      return 1;
    }
    const profiles = resolveProfiles(args.profile);

    if (!args.skipGate) {
      console.log('\nrunning the calibration gate first. --skip-gate turns this off.');
      const gate = await runGate({ server, args, repo: REPO, batchId });
      printGate(gate);
      await saveGate(gate, batchId);
      if (!gate.ok) {
        console.error(
          '\nThe gate failed, so the harness is not currently trustworthy and no target was run.'
        );
        return 1;
      }
    } else if (!args.connect) {
      // --skip-gate skips the calibration rows, not the display check. Found
      // 2026-12-08: a probe run with --skip-gate measured every page at about
      // 100Hz while METHODOLOGY declares 60, and printed PASS and FAIL with no
      // warning. The per-run cadence in results.json cannot catch this on its
      // own, because a slow page looks like a slow display. This costs about
      // two seconds on a blank page. Not run on --connect, where the phone's
      // own refresh rate is part of what is being measured.
      const session = await launchBrowser({ headful: args.headful, softwareGl: args.softwareGl });
      let cadence;
      try {
        cadence = await displayCadence(session.browser, server);
      } finally {
        await session.close();
      }
      console.log(`\n${cadence.ok ? 'ok  ' : 'FAIL'} ${cadence.name}: ${cadence.detail}`);
      if (!cadence.ok) {
        console.error('\nThe display is not at the cadence METHODOLOGY declares, so no target was run.');
        return 1;
      }
    }

    const instrumentIds = args.instruments.split(',').map((s) => s.trim()).filter(Boolean);
    const runs = [];
    let browserMeta = null;

    let shared = null;
    if (args.context === 'shared' || args.connect) {
      // A connected device is always one shared session. Reconnecting per run
      // would mean asking someone to unplug and replug a phone five times.
      shared = args.connect
        ? await connectBrowser({ cdpUrl: args.connect })
        : await launchBrowser({ headful: args.headful, softwareGl: args.softwareGl });
      browserMeta = shared.meta;
    }

    const profileList = args.connect
      ? [deviceProfile({ cpu: args.deviceCpu, network: args.deviceNetwork ? SLOW_4G : null })]
      : profiles;

    // The order of the runs. On a phone the pages take turns, and the one
    // that goes first changes every round. A phone warms up during a batch,
    // so measuring all of one page and then all of the other is not fair.
    const plan = [];
    for (const profile of profileList) {
      if (args.connect) {
        for (let i = 0; i < args.runs; i++) {
          const round = targets.map((target) => ({ target, profile, i }));
          plan.push(...(i % 2 ? round.reverse() : round));
        }
      } else {
        for (const target of targets) for (let i = 0; i < args.runs; i++) plan.push({ target, profile, i });
      }
    }
    // The first page a phone opens in a batch has to set up its connection
    // first. On 2026-12-24 that took about 640ms against 210ms for every page
    // after it, and it always hit whichever build was listed first. So one
    // run goes before the real ones and is thrown away.
    if (args.connect && plan.length) plan.unshift({ ...plan[0], warmUp: true });

    const adapters = new Map(), baselines = new Map();
    for (const { target, profile, i, warmUp } of plan) {
      if (!adapters.has(target)) adapters.set(target, await loadAdapter(target, REPO));
      const cell = `${targets.indexOf(target)} ${profile.id}`;
      const session =
        shared ||
        (await launchBrowser({
          headful: args.headful,
          softwareGl: args.softwareGl,
          profile,
        }));
      if (!browserMeta) browserMeta = session.meta;
      try {
        if (!baselines.has(cell) && !args.connect) {
          baselines.set(cell, await measureBaseline1x(session.browser, server));
        }
        const baseline1xMs = baselines.get(cell) ?? null;
        process.stdout.write(
          warmUp
            ? '  warm-up, not counted ... '
            : `  ${target.label} / ${profile.id} / run ${i + 1} of ${args.runs} ... `
        );
        const r = await runOne({
          browser: session.browser,
          target,
          profile,
          adapter: adapters.get(target),
          instrumentIds,
          primary: args.primary,
          baseline1xMs,
          runIndex: i,
        });
        if (warmUp) {
          console.log('done');
          continue;
        }
        r.provenance.baseline1xMs = baseline1xMs;
        r.provenance.orderInBatch = runs.length + 1;
        runs.push(r);
        console.log(
          r.status === 'MEASURED'
            ? `${r.verdict} (driver ${r.driver})`
            : `INVALID: ${r.invalidReasons.join(', ')}`
        );
      } finally {
        if (!shared) await session.close();
      }
    }
    if (shared) await shared.close();

    const batch = buildBatch({
      batchId,
      startedAt,
      finishedAt: Date.now(),
      runs,
      browserMeta,
      contextMode: args.context,
      methodologyVersion: METHODOLOGY_VERSION,
      repoRoot: REPO,
      primaryInstrumentSetting: args.primary,
    });
    const file = await writeBatch(batch, args.out);
    printSummary(batch);
    console.log(`\nwritten to ${file}`);
    return Object.values(batch.summary).some((s) => s.status === 'INVALID') ? 2 : 0;
  } finally {
    await server.close();
  }
}

/**
 * A 1x calibration number from this machine, in this browser, in this batch.
 * Absolute milliseconds mean nothing across machines, so the throttle check is
 * always a ratio against this.
 */
async function measureBaseline1x(browser, server) {
  const page = await browser.newPage();
  try {
    const cdp = await attachCdp(page, 'baseline-1x');
    await installMonitor(cdp);
    await installProfile(cdp, getProfile('desk'));
    await page.goto(server.url('fixtures/blank.html'), { waitUntil: 'load', timeout: 30000 });
    const cal = await calibrate(page);
    return cal.calibrationMs;
  } finally {
    await page.close().catch(() => {});
  }
}

async function resolveTargets(args, server, repo) {
  if (args.target) {
    const isUrl = /^https?:\/\//i.test(args.target);
    const url = isUrl ? args.target : server.url(args.target);
    return [
      {
        label: args.label || args.target,
        url,
        mode: args.mode || 'auto',
        actions: null,
        adapter: args.adapter || null,
      },
    ];
  }
  const file = args.targetsFile || path.join(repo, 'targets.json');
  const raw = await fs.readFile(file, 'utf8').catch(() => null);
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  const list = Array.isArray(parsed) ? parsed : parsed.targets || [];
  return list
    .filter((t) => !t.disabled)
    .map((t) => ({
      ...t,
      url: /^https?:\/\//i.test(t.url) ? t.url : server.url(t.url),
      mode: args.mode || t.mode || 'auto',
    }));
}

async function loadAdapter(target, repo) {
  if (!target.adapter) return null;
  const file = path.join(repo, 'adapters', `${target.adapter}.mjs`);
  const mod = await import(`file://${file}`);
  return mod.default;
}

// Every gate run is saved, passed or failed, so an intermittent failure can be
// compared against the runs either side of it. They go in results/gate/, which
// is ignored by git like the rest of results/.
async function saveGate(gate, batchId) {
  try {
    const dir = path.join(REPO, 'results', 'gate');
    await fs.mkdir(dir, { recursive: true });
    const file = path.join(dir, `${batchId}.json`);
    await fs.writeFile(file, JSON.stringify({ savedAt: new Date().toISOString(), ...gate }, null, 2));
    console.log(`gate details: ${path.relative(process.cwd(), file) || file}`);
  } catch (e) {
    console.error(`could not save gate details: ${e.message}`);
  }
}

function printGate(gate) {
  console.log('\ncalibration gate');
  for (const row of gate.rows) {
    const mark = row.ok ? 'ok  ' : 'FAIL';
    console.log(
      `  ${mark} ${row.fixture.padEnd(26)} expected ${String(row.expected).padEnd(22)} got ${row.got}`
    );
    if (row.hint) console.log(`       ${row.hint}`);
    // A failed row says which limit it broke and by how much, so a failure can
    // be told apart from noise without opening a file.
    if (!row.ok && row.run && Array.isArray(row.run.phases)) {
      for (const p of row.run.phases) {
        const broke = (p.checks || []).filter((c) => c.result !== 'PASS');
        for (const c of broke) {
          console.log(`       ${p.name}: ${c.metric} ${c.value ?? 'n/a'}${c.unit || ''}, limit ${c.max}${c.unit || ''} (${c.result})`);
        }
      }
    }
  }
  for (const check of gate.selfChecks) {
    console.log(`  ${check.ok ? 'ok  ' : 'FAIL'} ${check.name}: ${check.detail}`);
  }
  console.log(gate.ok ? '\ngate passed' : '\ngate FAILED');
}

function printSummary(batch) {
  console.log('\nsummary');
  for (const cell of Object.values(batch.summary)) {
    const tag = cell.publishable ? '' : '  [not publishable]';
    if (cell.status === 'INVALID') {
      console.log(
        `  INVALID  ${cell.target} / ${cell.profile}: ${cell.invalidReasons.join(', ')}${tag}`
      );
      continue;
    }
    console.log(`  ${cell.verdict.padEnd(8)} ${cell.target} / ${cell.profile}${tag}`);
    for (const [name, p] of Object.entries(cell.phases)) {
      const d = p.droppedPct;
      const w = p.worstIntervalMs;
      console.log(
        `      ${name.padEnd(16)} dropped ${fmt(d)}%  p95 ${fmt(p.p95IntervalMs)}ms  worst ${fmt(w)}ms  blocking ${fmt(p.blockingMs)}ms  [judged on ${(p.judgingInstruments || ['raf']).join(' + ')}]` +
          (p.downgradedToTransient
            ? '\n        window under the 300 frame floor, judged on the worst gap only'
            : '')
      );
    }
  }
}

function fmt(agg) {
  if (!agg || agg.median === null) return 'n/a';
  return agg.max !== agg.median ? `${agg.median} (max ${agg.max})` : `${agg.median}`;
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    // A usage mistake gets one line and a pointer to --help. A stack trace for
    // a typo teaches you nothing and buries the sentence that would have.
    if (err instanceof UsageError) {
      console.error(`\n${err.message}\n\nRun: node bench.mjs --help`);
      process.exit(2);
    }
    console.error('\n' + (err && err.stack ? err.stack : String(err)));
    process.exit(1);
  });

export { GATE_EXPECTATIONS, PROFILE_IDS, METHODOLOGY_VERSION };
