#!/usr/bin/env node
// Fixture integrity checks. Runs in about a second and needs no browser.
//
// The compositor ladder only means something if it is genuinely zero
// JavaScript. One stray script tag and it stops being a pure compositor fixture,
// and the conclusion drawn from it stops being true. This is cheap insurance
// against that happening quietly six months from now.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEVELS, renderLevel } from '../fixtures/heavy-compositor/generate.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const passes = [];

function check(name, ok, detail) {
  (ok ? passes : failures).push({ name, detail });
}

const SCRIPT_PATTERNS = [
  [/<script\b/i, 'script tag'],
  [/\son[a-z]+\s*=/i, 'inline event handler attribute'],
  [/javascript:/i, 'javascript: URL'],
];

async function main() {
  // 1. The compositor ladder has to be free of JavaScript.
  for (const spec of LEVELS) {
    const file = path.join(REPO, 'fixtures/heavy-compositor', `l${spec.level}.html`);
    const html = await fs.readFile(file, 'utf8');
    const hits = SCRIPT_PATTERNS.filter(([re]) => re.test(html)).map(([, n]) => n);
    check(
      `l${spec.level}.html contains no JavaScript`,
      hits.length === 0,
      hits.length ? `found ${hits.join(', ')}` : 'clean'
    );
  }

  // 2. The checked-in ladder has to match what the generator produces. If it
  //    does not, somebody hand-edited a rung and the ladder no longer varies in
  //    only one dimension.
  for (const spec of LEVELS) {
    const file = path.join(REPO, 'fixtures/heavy-compositor', `l${spec.level}.html`);
    const onDisk = await fs.readFile(file, 'utf8');
    check(
      `l${spec.level}.html matches generate.mjs`,
      onDisk === renderLevel(spec),
      onDisk === renderLevel(spec) ? 'identical' : 'differs, run npm run gen:fixtures'
    );
  }

  // 3. The ladder has to actually vary in cost, structurally. Same layer count,
  //    same animation, different blur.
  const layerCounts = new Set(LEVELS.map((s) => s.layers));
  check(
    'every rung has the same layer count',
    layerCounts.size === 1,
    `layer counts: ${[...layerCounts].join(', ')}`
  );
  check(
    'l0 has no blur and l4 does',
    LEVELS[0].blur === 0 && LEVELS[LEVELS.length - 1].blur >= 40,
    `l0 blur ${LEVELS[0].blur}px, l4 blur ${LEVELS[LEVELS.length - 1].blur}px`
  );

  // 4. The no-scroll fixture must not accidentally become scrollable.
  const noScroll = await fs.readFile(
    path.join(REPO, 'fixtures/no-scroll/index.html'),
    'utf8'
  );
  check(
    'no-scroll fixture pins overflow hidden',
    /overflow:\s*hidden/.test(noScroll),
    'a scrollable no-scroll fixture would silently start passing'
  );

  // 5. The interactive fixture has to keep the selector the gate clicks.
  const interactive = await fs.readFile(
    path.join(REPO, 'fixtures/interactive/index.html'),
    'utf8'
  );
  check(
    'interactive fixture still has #block-300',
    /id="block-300"/.test(interactive),
    'the gate clicks this selector by name'
  );
  for (const [needle, why] of [
    ['id="slider"', 'the drag verb has nothing to drag without it'],
    ['class="card"', 'the hover verb has nothing to hover'],
    ['__fbbInteractive', 'the gate reads these counters back from the page'],
  ]) {
    check(
      `interactive fixture still has ${needle}`,
      interactive.includes(needle),
      why
    );
  }
  check(
    'interactive controls stay pinned to the viewport',
    /position:\s*fixed/.test(interactive),
    'a control that scrolls out of view gets clicked where it no longer is'
  );

  // 7. The api fixture has to keep the surface the demo adapter detects.
  const apiFixture = await fs.readFile(
    path.join(REPO, 'fixtures/api-component/index.html'),
    'utf8'
  );
  const demoAdapter = await import('../adapters/demo.mjs');
  check(
    'api fixture exposes window.FBBDemo version 1',
    /window\.FBBDemo\s*=/.test(apiFixture) && /version:\s*1/.test(apiFixture),
    'the demo adapter detects on exactly this, and a mismatch makes the api driver untested'
  );
  check(
    'demo adapter names phases the fixture implements',
    demoAdapter.default.phases.every((ph) =>
      ph.expression.includes('FBBDemo')
    ),
    'every phase has to call into the component surface'
  );

  // 6. The growing-page fixture has to keep content-visibility, which is the
  //    whole mechanism it exists to test.
  const growing = await fs.readFile(
    path.join(REPO, 'fixtures/growing-page/index.html'),
    'utf8'
  );
  check(
    'growing-page still uses content-visibility',
    /content-visibility:\s*auto/.test(growing) &&
      /contain-intrinsic-size/.test(growing),
    'without it the page does not grow and the coverage regression is not tested'
  );

  for (const p of passes) console.log(`ok    ${p.name}  (${p.detail})`);
  for (const f of failures) console.log(`FAIL  ${f.name}  (${f.detail})`);
  console.log(`\n${passes.length} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
