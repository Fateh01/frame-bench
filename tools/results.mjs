// Keeps RESULTS.md: the runs that decided something, ten at most.
//
//   node tools/results.mjs
//       lists the runs in results/ that are not on the page
//   node tools/results.mjs <run id> "why it matters"
//       puts one on the page
//   node tools/results.mjs --drop <run id>
//       takes one off
//
// Options when adding: --only <label> shows one page of a run that measured
// several, and says so. --from <folder> reads the raw file from somewhere
// other than results/.
//
// The raw file is the proof behind a number, so keep it for anything on the
// page.

import fs from 'node:fs';
import path from 'node:path';

const OUT = 'RESULTS.md', MOST = 10;
if (!fs.existsSync('bench.mjs')) { console.error('run this from the bench folder'); process.exit(2); }

const args = process.argv.slice(2), opt = {};
for (const k of ['only', 'from', 'drop']) {
  const i = args.indexOf('--' + k);
  if (i >= 0) opt[k] = args.splice(i, 2)[1];
}
const RAW = opt.from || 'results', [id, why] = args;

let text = fs.readFileSync(OUT, 'utf8');
const START = '<!-- runs -->\n', END = '<!-- end of runs -->';
const from = text.indexOf(START) + START.length, to = text.indexOf(END);
if (from < START.length || to < 0) { console.error(`the markers are missing from ${OUT}`); process.exit(1); }
// Each run is one block: a marker with its time and id, then what is shown.
let runs = text.slice(from, to).split(/(?=<!-- run )/).filter((b) => b.startsWith('<!-- run ')).map((block) => {
  const [, at, name] = block.match(/^<!-- run (\S+) (\S+) -->/);
  return { at, name, block: block.trim() };
});

const num = (a) => (a && a.median !== null && a.median !== undefined ? a.median + (a.max !== a.median ? ` (${a.max})` : '') : '-');
const outcome = (t) => (t.status === 'MEASURED' ? t.verdict : t.status);
const cell = (s) => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
const count = (v) => {
  const n = {};
  for (const x of v || []) n[x] = (n[x] || 0) + 1;
  return Object.entries(n).map(([k, c]) => (Object.keys(n).length === 1 ? k : `${c} ${k}`)).join(', ') || '-';
};

function block(b) {
  const every = Object.values(b.summary), shown = opt.only ? every.filter((t) => t.target === opt.only) : every;
  if (!shown.length) { console.error(`no page called ${opt.only} in that run`); process.exit(1); }
  const phone = every.some((t) => t.profile === 'device'), names = new Map();
  for (const t of shown) {
    const k = `${cell(t.target)} ${outcome(t)}`;
    names.set(k, [...(names.get(k) || []), t.profile]);
  }
  const line = [...names].map(([k, p]) => (phone || every.every((t) => t.profile === 'desk') ? k : `${k} (${p.join(', ')})`)).join(', ');
  const out = [`<!-- run ${b.startedAt} ${b.batchId} -->`, `### ${line}\n`, `${why}\n`,
    '<details>', `<summary>The numbers, ${phone ? 'phone' : 'Mac'}, ${String(b.startedAt).slice(0, 10)}</summary>\n`,
    `Run \`${b.batchId}\`, Chrome ${b.browser?.browserBuild || 'unknown'}.${shown.length < every.length ? ' This run also measured another page, which is not shown.' : ''}\n`];
  for (const t of shown) {
    out.push(`**${cell(t.target)}, ${phone ? 'phone' : t.profile}: ${outcome(t)}** (${t.runsMeasured} of ${t.runsTotal} runs measured)\n`);
    const phases = Object.entries(t.phases || {});
    if (phases.length) {
      out.push('| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |\n|---|---|---|---|---|---|\n'
        + phases.map(([n, p]) => `| ${cell(n)} | ${count(p.verdicts)} | ${num(p.droppedPct)} | ${num(p.p95IntervalMs)} | ${num(p.worstIntervalMs)} | ${num(p.blockingMs)} |`).join('\n') + '\n');
    }
  }
  out.push('</details>');
  return out.join('\n');
}

if (opt.drop) {
  if (!runs.some((r) => r.name === opt.drop)) { console.error(`${opt.drop} is not on the page`); process.exit(1); }
  runs = runs.filter((r) => r.name !== opt.drop);
} else if (!id) {
  const fresh = fs.readdirSync(RAW).filter((d) => fs.existsSync(path.join(RAW, d, 'results.json')) && !runs.some((r) => r.name === d)).sort();
  console.log(`${runs.length} of ${MOST} runs on the page.`);
  for (const d of fresh) {
    const b = JSON.parse(fs.readFileSync(path.join(RAW, d, 'results.json'), 'utf8'));
    console.log(`  not on it: ${d}  ${Object.values(b.summary).map((t) => `${t.target} ${outcome(t)}`).join(', ')}`);
  }
  if (fresh.length) console.log(`\nTo add one: node tools/results.mjs ${fresh[fresh.length - 1]} "why it matters"`);
  process.exit(0);
} else {
  if (!why) { console.error('say why it matters, in quotes'); process.exit(2); }
  const f = path.join(RAW, id, 'results.json');
  if (!fs.existsSync(f)) { console.error(`${f} is not there`); process.exit(1); }
  const b = JSON.parse(fs.readFileSync(f, 'utf8'));
  runs = runs.filter((r) => r.name !== id);
  if (runs.length >= MOST) { console.error(`the page is full, ${MOST} runs. Take one off first: node tools/results.mjs --drop <run id>`); process.exit(1); }
  runs.push({ at: String(b.startedAt), name: id, block: block(b) });
}
runs.sort((a, b) => (a.at < b.at ? 1 : -1));
fs.writeFileSync(OUT, text.slice(0, from) + '\n' + runs.map((r) => r.block + '\n\n').join('') + text.slice(to));
console.log(`${runs.length} of ${MOST} runs on the page`);
