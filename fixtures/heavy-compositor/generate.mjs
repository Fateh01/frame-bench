#!/usr/bin/env node
// Generates the compositor ladder, l0.html through l4.html.
//
// Why a generator and not five hand-written files: the rungs have to differ in
// exactly one dimension. If I hand-edited five files, the day one of them
// diverged in some other way would be the day the ladder stopped being
// evidence. Run `npm run gen:fixtures` and diff the output to check nothing has
// drifted.
//
// Why a ladder and not one heavy page: a single fixture that reports FAIL
// proves nothing, because an instrument that reports FAIL on everything also
// satisfies it. The pair l0 and l4 is the actual acceptance test. l0 passes,
// l4 fails, same instrument, same profile, same run.
//
// Why the layers move: a static backdrop-filter is cached after the first frame
// and costs almost nothing. Only a moving one invalidates its backdrop region
// every frame. A compositor fixture that forgets this measures nothing, which
// is the same mistake as parking the target iframe off-screen.
//
// Zero JavaScript in the output. Enforced by tools/check-fixtures.mjs.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// 60 layers. I had to raise this twice, because the top rung is only useful if
// it really fails. 12 was too light (2026-12-09), so I went to 36. That held on
// my MacBook's own screen but not on my external monitor, where the same Mac
// drew it at 57fps and the gate failed three times out of four (2026-12-23).
// On that monitor at 60Hz, three runs each: 36 layers dropped 7 to 12%, 48 and
// 60 dropped 75%, and 60 layers with no blur dropped nothing.
const LAYERS = 60;

export const LEVELS = [
  { level: 0, layers: LAYERS, blur: 0, alpha: 1.0, saturate: 100, label: 'cheap twin, no blur, opaque layers' },
  { level: 1, layers: LAYERS, blur: 8, alpha: 0.35, saturate: 140, label: 'light blur' },
  { level: 2, layers: LAYERS, blur: 20, alpha: 0.35, saturate: 160, label: 'moderate blur' },
  { level: 3, layers: LAYERS, blur: 40, alpha: 0.35, saturate: 180, label: 'heavy blur' },
  { level: 4, layers: LAYERS, blur: 64, alpha: 0.35, saturate: 200, label: 'absurd, the FAIL rung' },
];

function layerCss(spec) {
  const rules = [];
  for (let i = 0; i < spec.layers; i++) {
    const delay = -(i * 0.47).toFixed(2);
    const dur = (5 + (i % 4) * 0.8).toFixed(2);
    const hue = (i * 29) % 360;
    if (spec.blur === 0) {
      // Same box, same animation, no backdrop work and no transparency. This is
      // the control, so it must differ from the others in cost and in nothing
      // else structural.
      rules.push(
        `.l${i}{background:hsl(${hue} 30% 12%);opacity:${spec.alpha};` +
          `animation:drift ${dur}s ease-in-out ${delay}s infinite alternate;}`
      );
    } else {
      rules.push(
        `.l${i}{background:hsl(${hue} 60% 50% / 0.10);` +
          `backdrop-filter:blur(${spec.blur}px) saturate(${spec.saturate}%);` +
          `-webkit-backdrop-filter:blur(${spec.blur}px) saturate(${spec.saturate}%);` +
          `opacity:${spec.alpha};` +
          `animation:drift ${dur}s ease-in-out ${delay}s infinite alternate;}`
      );
    }
  }
  return rules.join('\n  ');
}

function layerHtml(spec) {
  const out = [];
  for (let i = 0; i < spec.layers; i++) out.push(`<div class="layer l${i}"></div>`);
  return out.join('\n');
}

export function renderLevel(spec) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>heavy-compositor l${spec.level}</title>
<style>
  /* GENERATED FILE. Edit generate.mjs and re-run npm run gen:fixtures.
     Level ${spec.level}: ${spec.label}
     ${spec.layers} layers, blur ${spec.blur}px, layer opacity ${spec.alpha}.

     Zero JavaScript by design. Everything below is compositor and raster work.
     Drive this with --mode idle. Auto-detection will refuse it, correctly,
     because there is no scroll range and nothing to click. */
  :root { color-scheme: dark; }
  html, body { margin: 0; height: 100%; overflow: hidden; background: #06070a; }

  /* Something worth blurring. A flat colour under a backdrop-filter is much
     cheaper than real detail, and would understate the cost. */
  .bed {
    position: fixed; inset: 0;
    background:
      repeating-linear-gradient(45deg, #12305a 0 18px, #0a1b33 18px 36px),
      radial-gradient(circle at 20% 30%, #7a2f5f 0%, transparent 45%),
      radial-gradient(circle at 80% 70%, #2f7a6a 0%, transparent 45%),
      linear-gradient(160deg, #101425, #1d1030);
  }
  .bed::after {
    content: "";
    position: absolute; inset: 0;
    background: repeating-linear-gradient(0deg, rgba(255,255,255,.06) 0 2px, transparent 2px 5px);
  }

  .layer {
    position: fixed;
    inset: -12%;
    border-radius: 40px;
    will-change: transform;
  }

  @keyframes drift {
    from { transform: translate3d(-6%, -4%, 0) scale(1.04); }
    to   { transform: translate3d(6%, 4%, 0) scale(1.12); }
  }

  .tag {
    position: fixed; left: 12px; bottom: 10px;
    font: 12px/1.3 ui-monospace, SFMono-Regular, Menlo, monospace;
    color: rgba(255,255,255,.55);
    z-index: 99;
  }

  ${layerCss(spec)}
</style>
</head>
<body>
<div class="bed"></div>
${layerHtml(spec)}
<div class="tag">heavy-compositor l${spec.level} &middot; ${spec.layers} layers &middot; blur ${spec.blur}px &middot; no JavaScript</div>
</body>
</html>
`;
}

function renderIndex() {
  const rows = LEVELS.map(
    (s) =>
      `<li><a href="l${s.level}.html">l${s.level}.html</a>: ${s.layers} layers, blur ${s.blur}px, ${s.label}</li>`
  ).join('\n  ');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>heavy-compositor ladder</title>
<style>
  :root { color-scheme: dark; }
  body { margin: 0; padding: 28px; background: #0c0d11; color: #cfd4dd;
         font: 15px/1.6 system-ui, -apple-system, sans-serif; }
  a { color: #79b8ff; }
  code { color: #9fd18a; }
</style>
</head>
<body>
<h1>heavy-compositor ladder</h1>
<p>Five rungs, identical DOM and identical animation, ${LAYERS} layers each. Only blur radius and layer
opacity change. Drive them with <code>--mode idle</code>.</p>
<ul>
  ${rows}
</ul>
<p>l0 has to pass and l4 has to fail, on the same instrument in the same run.
If both pass, the instrument is blind to compositor cost.</p>
</body>
</html>
`;
}

async function main() {
  const written = [];
  for (const spec of LEVELS) {
    const file = path.join(HERE, `l${spec.level}.html`);
    await fs.writeFile(file, renderLevel(spec), 'utf8');
    written.push(path.basename(file));
  }
  await fs.writeFile(path.join(HERE, 'index.html'), renderIndex(), 'utf8');
  written.push('index.html');
  console.log('wrote ' + written.join(', '));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
