// Puts every bench run into one readable file, RESULTS.md, newest first.
//
//   node tools/results.mjs
//
// Run it after a bench. It adds the runs it finds in results/ that are not
// in the file yet, and never changes or removes the ones already there. So
// the raw files can be zipped up or thrown away afterwards without losing
// the numbers. The raw file is still the proof behind a number, so keep it
// for anything you publish.

import fs from 'node:fs';
import path from 'node:path';

// Runs from before this day are left out, so the page stays short.
const SINCE = '2026-12-01';
const RAW = 'results', OUT = 'RESULTS.md';
// New rows go right under the header line of the list.
const LIST = '|---|---|---|---|\n', DETAIL = '<!-- newest details below this line -->';
if (!fs.existsSync('bench.mjs')) { console.error('run this from the bench folder'); process.exit(2); }

const start = `# Results

Every bench run since ${SINCE}, newest first, whether it passed or not. Made
by \`node tools/results.mjs\`. The runs before that were from when I was still
building the bench.

Each number is the middle one of the runs, with the worst in brackets. The
limits: while something moves, 5% or fewer dropped frames, 95% of frames
under 20 ms, worst frame under 100 ms, blocked under 150 ms in total. For a
one-off, like loading or a click, worst frame under 400 ms. METHODOLOGY.md
has the reasons.

INVALID means the bench could not measure it properly, so there is no
result. It is not a pass and not a fail.

## What the names mean

| Name | What it is |
|---|---|
| balloon-next | The first Balloon with my own renderer. It became Balloon |
| balloon-old, balloon | Balloon while it still used three.js |
| balloon-now | Balloon as it is on GitHub |
| thickness-, camera-, controls-, before and after | Balloon around one change: the thickness slider, the camera, the controls |
| glass-published, glass-r1 | The glass text I published before Balloon |
| glass-baseline, glass-before | That glass text before I made it faster |
| glass-r2, glass-r2b, glass-r2b-fixed | Steps between that glass text and Balloon, never published |
| vitrine | VITRINE.html |
| light, heavy, l0 to l4 and the like | Test pages for checking the bench itself |
| Mac desk, mid, low, ios-specs | My Mac, as it is or slowed down to act like a weaker device |

## All runs

| When (UTC) | Run | Where | Result |
${LIST}
## Control checks

Before a real run the bench tests itself on one page that has to pass and
others that have to fail. If this says FAILED, the runs around it are not
worth much.

<details>
<summary>All control checks</summary>

GATES

</details>

## Details

Click a run to open it.

${DETAIL}
`;

const num = (a) => (a && a.median !== null && a.median !== undefined ? a.median + (a.max !== a.median ? ` (${a.max})` : '') : '-');
const when = (s) => String(s).slice(0, 16).replace('T', ' ');
const outcome = (t) => (t.status === 'MEASURED' ? t.verdict : t.status);
const cell = (s) => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
const count = (v) => {
  const n = {};
  for (const x of v || []) n[x] = (n[x] || 0) + 1;
  return Object.entries(n).map(([k, c]) => (Object.keys(n).length === 1 ? k : `${c} ${k}`)).join(', ') || '-';
};

let text = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : start;

const batches = [];
for (const d of fs.readdirSync(RAW)) {
  const f = path.join(RAW, d, 'results.json');
  if (d === 'gate' || !fs.existsSync(f)) continue;
  try { batches.push(JSON.parse(fs.readFileSync(f, 'utf8'))); }
  catch (e) { console.log(`skipped ${f}: ${e.message}`); }
}
batches.sort((a, b) => (a.startedAt < b.startedAt ? -1 : 1));

let added = 0;
for (const b of batches) {
  if (b.startedAt < SINCE || text.includes(`| ${b.batchId} |`)) continue;
  // One line per run. A page measured under several profiles is named once
  // for each result it got: "balloon PASS (desk, mid, low)".
  const all = Object.values(b.summary), phone = all.some((t) => t.profile === 'device'), names = new Map();
  for (const t of all) {
    const k = `${cell(t.target)} ${outcome(t)}`;
    names.set(k, [...(names.get(k) || []), t.profile]);
  }
  const line = [...names].map(([k, p]) => (phone ? k : `${k} (${p.join(', ')})`)).join(', ');
  const parts = [`<details>\n<summary>${b.batchId}, ${phone ? 'phone' : 'Mac'}: ${line}</summary>\n`, `${when(b.startedAt)} UTC, Chrome ${b.browser?.browserBuild || 'unknown'}\n`];
  for (const t of Object.values(b.summary)) {
    const place = t.profile === 'device' ? 'phone' : `Mac, ${t.profile}`;
    parts.push(`**${cell(t.target)}, ${place}: ${outcome(t)}** (${t.runsMeasured} of ${t.runsTotal} runs measured)\n`);
    if (t.invalidReasons?.length) parts.push(`Not measured because: ${cell([...new Set(t.invalidReasons.map((r) => (typeof r === 'string' ? r : JSON.stringify(r))))].join('; '))}\n`);
    const phases = Object.entries(t.phases || {});
    if (phases.length) {
      parts.push('| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |\n|---|---|---|---|---|---|\n'
        + phases.map(([n, p]) => `| ${cell(n)} | ${count(p.verdicts)} | ${num(p.droppedPct)} | ${num(p.p95IntervalMs)} | ${num(p.worstIntervalMs)} | ${num(p.blockingMs)} |`).join('\n') + '\n');
    }
  }
  parts.push('</details>');
  text = text.replace(LIST, () => `${LIST}| ${when(b.startedAt)} | ${b.batchId} | ${phone ? 'phone' : 'Mac'} | ${line} |\n`).replace(DETAIL, () => `${DETAIL}\n\n${parts.join('\n')}`);
  added++;
}

// The control checks, one line each.
const gateDir = path.join(RAW, 'gate'), gates = [];
if (fs.existsSync(gateDir)) {
  for (const f of fs.readdirSync(gateDir).filter((x) => x.endsWith('.json'))) {
    try {
      const g = JSON.parse(fs.readFileSync(path.join(gateDir, f), 'utf8')), wrong = g.rows.filter((r) => !r.ok);
      if (g.savedAt < SINCE) continue;
      gates.push(`- ${when(g.savedAt)}, ${g.batchId || f.replace('.json', '')}: ${g.ok ? 'passed' : 'FAILED'}${wrong.length ? `, ${wrong.map((r) => `${r.fixture} should be ${r.expected}, got ${r.got}`).join('; ')}` : ''}`);
    } catch (e) { console.log(`skipped ${f}: ${e.message}`); }
  }
}
const fresh = gates.filter((l) => !text.includes(l)).sort().reverse();
if (text.includes('\nGATES\n')) text = text.replace('\nGATES\n', () => `\n<!-- newest check below this line -->\n${fresh.join('\n')}\n`);
else if (fresh.length) text = text.replace('<!-- newest check below this line -->', (m) => `${m}\n${fresh.join('\n')}`);

fs.writeFileSync(OUT, text);
console.log(`${added} runs and ${fresh.length} control checks added to ${OUT}`);
