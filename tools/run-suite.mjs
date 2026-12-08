// The whole suite, one command, one output file.
//
// This is the script I use to measure my own components, so the ASSETS list
// below names my files. To use it for yours, set BAG_DIR to your folder and
// edit ASSETS. Nothing else needs changing.
//
//   npm run suite
//
// What it does, in order:
//   1. copies each asset into targets-local/ and records path, size, mtime and
//      sha256, because the static server refuses to serve outside its own root
//      and because a result has to name the exact bytes it measured
//   2. writes a generated target list (your targets.json is never touched)
//   3. runs bench.mjs once, so every cell shares one batchId. Per METHODOLOGY
//      section 6.4, results from different batches do not belong in one table,
//      and the way to guarantee that is to produce them in one run
//   4. writes DIGEST.md and digest.json next to the raw results.json
//
// The calibration gate runs first, inside bench.mjs. If it fails, nothing is
// measured and there is no digest, which is the point of a gate.
//
// Options:
//   --runs <n>        runs per cell, default 5 (METHODOLOGY section 8)
//   --profiles <list> default desk,ios-specs,mid,low
//   --quick           2 runs, mid + low only. For checking the plumbing, never
//                     for a number you intend to publish.
//   --smoke           1 run, desk only, all targets. About four minutes, and it
//                     is the cheap way to find out whether the adapter can
//                     drive the component before committing to the full run.
//   --skip-gate       skip the calibration gate. Faster, and the results are
//                     not publishable. Iteration only.
//   --headful         run a real browser window instead of headless. The way to
//                     find out whether a GPU-bound number is a headless
//                     artefact. Do not touch the machine while it runs.
//   --stage-only      find and copy the assets, write the target list, stop.
//                     Confirms the paths are right without a 50 minute run.
//
// Assets are expected under ~/Desktop/BAG. BAG_DIR=/other/path overrides it.

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { digest, markdown } from './digest.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Where the assets live. Override with BAG_DIR=/some/path npm run suite.
const BAG = process.env.BAG_DIR || path.join(process.env.HOME || '', 'Desktop', 'BAG');

// The assets under test. Edit this list to add one; nothing else changes.
const ASSETS = [
  {
    label: 'vitrine',
    source: path.join(BAG, 'VITRINE.html'),
    mode: 'auto',
    note: 'Scrolling template. Auto-selection should pick the scroll driver.',
  },
  {
    label: 'glass-baseline',
    source: path.join(BAG, 'glass', 'glass.html'),
    mode: 'api',
    adapter: 'glass',
    readback: {
      tier: "document.getElementById('s_tier') && document.getElementById('s_tier').textContent",
      mode: "document.getElementById('s_mode') && document.getElementById('s_mode').textContent",
    },
  },
  {
    label: 'glass-r1',
    source: path.join(BAG, 'glass', 'glass-r1.html'),
    mode: 'api',
    adapter: 'glass',
    readback: {
      tier: "document.getElementById('s_tier') && document.getElementById('s_tier').textContent",
      mode: "document.getElementById('s_mode') && document.getElementById('s_mode').textContent",
    },
  },
  {
    // Deliberate control, not a product claim.
    //
    // The same file as glass-r1, watched for ten seconds after load instead of
    // driven. I expected this to show a component doing nothing, because the
    // engine is demand-driven. The 2026-08-28 smoke run showed the opposite:
    // 96.5% dropped, 890ms blocking, worst frame 550ms, on desk at 1x. The ten
    // seconds after load are not idle at all, they are construction: fonts
    // arriving and glyphs tessellating well after the load event has fired.
    //
    // So this cell measures the cost of the page existing, which the load
    // window misses entirely (cold-load reported 2ms blocking on the same run).
    // Keep it. It is the number a visitor experiences before touching anything.
    label: 'glass-r1-untouched-control',
    source: path.join(BAG, 'glass', 'glass-r1.html'),
    mode: 'idle',
    idleMs: 10000,
  },
];

function parseArgs(argv) {
  const out = { runs: 5, profiles: 'desk,ios-specs,mid,low' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--runs') out.runs = parseInt(argv[++i], 10);
    else if (a === '--profiles') out.profiles = argv[++i];
    else if (a === '--quick') {
      out.runs = 2;
      out.profiles = 'mid,low';
      out.quick = true;
    } else if (a === '--smoke') {
      out.runs = 1;
      out.profiles = 'desk';
      out.smoke = true;
    } else if (a === '--skip-gate') out.skipGate = true;
    else if (a === '--headful') out.headful = true;
    else if (a === '--stage-only') out.stageOnly = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error(`unknown option ${a}`);
  }
  if (!Number.isInteger(out.runs) || out.runs < 1) throw new Error('--runs must be a positive integer');
  return out;
}

async function stageAssets() {
  const dir = path.join(REPO, 'targets-local');
  await fs.mkdir(dir, { recursive: true });
  const staged = [];
  const missing = [];

  for (const asset of ASSETS) {
    const stat = await fs.stat(asset.source).catch(() => null);
    if (!stat) {
      missing.push(asset.source);
      continue;
    }
    const bytes = await fs.readFile(asset.source);
    const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    const file = `${asset.label}.html`;
    await fs.writeFile(path.join(dir, file), bytes);
    staged.push({
      ...asset,
      file,
      url: `targets-local/${file}`,
      sha256,
      bytes: stat.size,
      modified: stat.mtime.toISOString(),
    });
  }

  if (missing.length) {
    throw new Error(
      `these assets are not where the suite expects them:\n  ${missing.join(
        '\n  '
      )}\nEdit the ASSETS list at the top of tools/run-suite.mjs.`
    );
  }

  await fs.writeFile(
    path.join(dir, 'MANIFEST.json'),
    JSON.stringify(
      {
        note: 'Copies taken at suite start. A result is about these exact bytes.',
        stagedAt: new Date().toISOString(),
        assets: staged.map((s) => ({
          label: s.label,
          source: s.source,
          sha256: s.sha256,
          bytes: s.bytes,
          modified: s.modified,
        })),
      },
      null,
      2
    )
  );
  return staged;
}

function runBench(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(REPO, 'bench.mjs'), ...args], {
      cwd: REPO,
      stdio: ['inherit', 'pipe', 'pipe'],
    });
    let out = '';
    child.stdout.on('data', (d) => {
      out += d;
      process.stdout.write(d);
    });
    child.stderr.on('data', (d) => {
      out += d;
      process.stderr.write(d);
    });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, out }));
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'usage: npm run suite -- [--runs n] [--profiles list] [--smoke] [--quick] [--skip-gate] [--headful] [--stage-only]'
    );
    return;
  }

  const staged = await stageAssets();
  console.log(`staged ${staged.length} assets into targets-local/`);
  for (const s of staged) {
    console.log(`  ${s.label.padEnd(22)} ${s.sha256.slice(0, 12)}  ${s.bytes} bytes  ${s.source}`);
  }

  const targetsFile = path.join(REPO, 'targets-local', 'suite-targets.json');
  await fs.writeFile(
    targetsFile,
    JSON.stringify(
      {
        _generated: 'by tools/run-suite.mjs. Edited by hand it will be overwritten.',
        targets: staged.map((s) => {
          const t = { label: s.label, url: s.url, mode: s.mode };
          if (s.adapter) t.adapter = s.adapter;
          if (s.actions) t.actions = s.actions;
          if (s.idleMs) t.idleMs = s.idleMs;
          if (s.readback) t.readback = s.readback;
          return t;
        }),
      },
      null,
      2
    )
  );

  if (args.stageOnly) {
    console.log(`\ntarget list written to ${targetsFile}`);
    console.log('nothing measured: --stage-only');
    return;
  }

  const before = new Set(await fs.readdir(path.join(REPO, 'results')).catch(() => []));

  const benchArgs = ['--targets', targetsFile, '--profile', args.profiles, '--runs', String(args.runs)];
  // Passed straight through to bench.mjs. --skip-gate makes the run faster and
  // the numbers unpublishable: my rule is that a result from an unverified
  // harness is not a result. Use it while iterating on a target,
  // never for anything that leaves this machine.
  if (args.skipGate) benchArgs.push('--skip-gate');
  if (args.headful) benchArgs.push('--headful');
  console.log(`\nnode bench.mjs ${benchArgs.join(' ')}\n`);
  const started = Date.now();
  const { code, out } = await runBench(benchArgs);
  const mins = Math.round((Date.now() - started) / 60000);

  // A non-zero exit means something failed or came back INVALID, which is
  // exactly when the digest is most worth having. As long as a batch was
  // written, it gets digested; the exit code is passed on at the end.
  const after = await fs.readdir(path.join(REPO, 'results')).catch(() => []);
  const fresh = after.filter((d) => !before.has(d));
  const batchDir = fresh.sort().pop();
  if (!batchDir) {
    console.error(
      `\nbench exited ${code} after ${mins} min and wrote no results folder. Nothing to digest.`
    );
    process.exit(code || 1);
  }
  if (code !== 0) {
    console.error(`\nbench exited ${code}: at least one cell did not pass. Digest written anyway.`);
  }

  const raw = path.join(REPO, 'results', batchDir, 'results.json');
  const batch = JSON.parse(await fs.readFile(raw, 'utf8'));
  const d = digest(batch);
  const gateLine = /gate (passed|FAILED)/.exec(out);

  await fs.writeFile(path.join(REPO, 'results', batchDir, 'digest.json'), JSON.stringify(d, null, 2));
  await fs.writeFile(
    path.join(REPO, 'results', batchDir, 'DIGEST.md'),
    markdown(d, {
      gate: gateLine ? gateLine[0] : 'not captured',
      sources: staged.map((s) => ({
        label: s.label,
        source: s.source,
        sha256: s.sha256,
        bytes: s.bytes,
        modified: s.modified,
      })),
    })
  );
  await fs.writeFile(path.join(REPO, 'results', batchDir, 'run.log'), out);

  console.log(`\nsuite finished in ${mins} min.`);
  console.log(`raw    ${raw}`);
  console.log(`digest ${path.join(REPO, 'results', batchDir, 'DIGEST.md')}`);
  if (args.skipGate) {
    console.log('\nGATE SKIPPED. These numbers are for iteration only, not for publication.');
  }
  if (args.smoke || args.quick) {
    console.log(
      `\nThis was a ${args.smoke ? '--smoke' : '--quick'} run. Not publishable: ${
        args.runs
      } run(s) per cell against the five METHODOLOGY section 8 requires.`
    );
  }
  console.log('\nSend the DIGEST.md. Keep results.json: it is the file a published claim ships with.');
  if (code !== 0) process.exit(code);
}

main().catch((err) => {
  console.error(`\n${err.message}`);
  process.exit(1);
});
