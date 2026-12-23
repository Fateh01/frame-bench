// Adapter for Volumetric Glass Typography (glass.html and glass-r1.html).
//
// Written against the component's own public surface, window.Glass, and
// nothing internal. Everything used here is a documented method on that object:
// setMode, previewDepth, commitDepth, setText, config.
//
// WHY THIS ASSET CANNOT BE MEASURED IDLE
//
// The engine is demand-driven. Its own comment: "Nothing is queued while idle.
// No polling loop, no timers." invalidate() schedules exactly one frame and
// draw() clears it. So a window that watches this component without touching it
// measures a canvas that is deliberately doing nothing, and scores it 0%
// dropped. That is precisely what happened on 2026-08-25: 517ms, 31 frames,
// zero dropped, PASS, and none of it about the component.
//
// Every steady phase below therefore drives continuous invalidation for its
// whole window. If a phase here stops driving, its numbers stop meaning
// anything, and that is a property of the component, not a flaw in the harness.

const STEADY_MS = 6500; // clears the 300-display-frame floor with room to spare

// WAIT FOR THE FRAME THAT SHOWS THE CHANGE
//
// A transient phase closes when its call resolves. Both builds resolve before
// the frame that draws the result, and that frame is where new geometry is
// uploaded and a new shader is compiled. On 2026-12-22 r2's commitDepth
// resolved in 13.8ms with one frame in the window, and the bench reported
// nothing to judge. Every transient now waits two frames after the call, so
// the first frame drawn with the change is inside the window. This applies to
// both builds, so the A/B stays fair; numbers from before this change are not
// comparable with numbers after it.
const DRAWN = 'await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));';

// PHASE PARITY
//
// One adapter drives both glass.html and glass-r1.html, and every phase here
// exists on both. r1 adds setText, retessellate, refresh and dispose; the
// baseline has none of them. A text-rebuild phase would therefore measure real
// work on one side and nothing on the other, and the A/B would be reporting the
// difference between two scripts rather than between two builds. If a phase is
// ever added that only r1 supports, it belongs in a separate adapter and a
// separate table, not in this one.

// A depth drag, at frame rate, for the length of the window.
//
// previewDepth is the component's own answer to the fact that a real depth
// change re-tessellates every glyph: during a drag it applies depth as a Z
// scale, one matrix write, and the exact rebuild happens on release. So this
// phase is the cheap path being exercised honestly, and commit-depth below is
// the expensive one. Reporting only one of them would flatter the component.
const DEPTH_DRAG = `
  const base = (window.Glass.config && window.Glass.config.depth) || 0.2;
  const t0 = performance.now();
  let steps = 0;
  while (performance.now() - t0 < ${STEADY_MS}) {
    const phase = (performance.now() - t0) / 900;
    window.Glass.previewDepth(base * (1 + 0.35 * Math.sin(phase)));
    steps++;
    await new Promise((r) => requestAnimationFrame(r));
  }
  return { steps, base };
`;

export default {
  id: 'glass',

  // READY MEANS BUILT AND DRAWN, NOT LOADED
  //
  // The first version of this waited for window.Glass to exist. It exists as
  // soon as the engine module evaluates, which is long before the font has
  // arrived and the glyphs have been tessellated. The 2026-08-28 smoke run
  // measured that gap: setMode returned in 7.9ms because applyMode ends with
  // `return font ? buildWord() : null` and font was still null, and the depth
  // drag that followed ran at 8fps because the real construction was happening
  // underneath it.
  //
  // s_tris is the component's own triangle counter, written by its onFrame
  // callback. Non-zero means geometry was built AND a frame was drawn with it.
  // Both builds expose it.
  ready: `
    (function () {
      if (typeof window.Glass !== 'object' || typeof window.Glass.previewDepth !== 'function') return false;
      var el = document.getElementById('s_tris');
      if (!el) return false;
      var n = parseInt(String(el.textContent).replace(/[^0-9]/g, ''), 10);
      return Number.isFinite(n) && n > 0;
    })()
  `,
  readyTimeoutMs: 60000,

  // Ready is not quiet. After the word is built this component prefetches more
  // fonts, and that work would land inside the first measured phase. Wait for
  // its own frame requests to stop for a full second before measuring anything.
  // It is demand-driven, so when it is finished it genuinely asks for nothing.
  settleMs: 1000,
  settleTimeoutMs: 30000,

  detect:
    'typeof window.Glass === "object" && typeof window.Glass.setMode === "function" && typeof window.GLASS_CONFIG === "object"',

  phases: [
    {
      // Force a known starting point so fidelity and performance are measured
      // from the same place on every run, whatever the tier detector chose.
      name: 'mode-fidelity',
      kind: 'transient',
      expression: 'await window.Glass.setMode("fidelity"); ' + DRAWN + ' return window.Glass.config.mode;',
    },
    {
      name: 'depth-drag-fidelity',
      kind: 'steady',
      expression: DEPTH_DRAG,
    },
    {
      // Pointer release: the exact sliced rebuild the drag was avoiding.
      name: 'commit-depth',
      kind: 'transient',
      expression:
        'const d = (window.Glass.config && window.Glass.config.depth) || 0.2; await window.Glass.commitDepth(d * 1.25); ' + DRAWN + ' return window.Glass.config.depth;',
    },
    {
      name: 'mode-performance',
      kind: 'transient',
      expression: 'await window.Glass.setMode("performance"); ' + DRAWN + ' return window.Glass.config.mode;',
    },
    {
      // The same drag on the cheaper mode. Adaptive degradation is a deliberate
      // trade, so the trade has to be measured on both sides of it, in one run,
      // on one machine. This pair is the whole claim.
      name: 'depth-drag-performance',
      kind: 'steady',
      expression: DEPTH_DRAG,
    },
  ],
};
