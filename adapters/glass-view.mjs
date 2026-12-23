// Adapter for glass builds that have Glass.setView (turn and zoom).
//
// Same phases as adapters/glass.mjs, in the same order, so its numbers line up
// with a glass.mjs run of another build. The turn phases come after all of
// them, so they cannot change what the shared phases measure.
//
// The turn phases have no counterpart in the published build, so they are an
// absolute measurement of this build, not an A/B.

import glass from './glass.mjs';

const STEADY_MS = 6500;
const DRAWN = 'await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));';

// A drag that turns the word, at frame rate, for the whole window. Up to 40
// degrees each way, so the sides are always in view.
const TURN_DRAG = `
  const t0 = performance.now();
  let steps = 0;
  while (performance.now() - t0 < ${STEADY_MS}) {
    const a = (performance.now() - t0) / 700;
    window.Glass.setView({ rotX: 15 * Math.sin(a * 0.7), rotY: 40 * Math.sin(a) });
    steps++;
    await new Promise((r) => requestAnimationFrame(r));
  }
  return { steps };
`;

export default {
  ...glass,
  id: 'glass-view',
  detect: glass.detect + ' && typeof window.Glass.setView === "function"',
  phases: [
    ...glass.phases,
    {
      // The first turn away from straight on rebuilds the letters as closed
      // meshes. This is that rebuild.
      name: 'turn-first',
      kind: 'transient',
      expression: 'await window.Glass.setView({ rotX: -10, rotY: 25 }); ' + DRAWN + ' return JSON.stringify(window.Glass.report().view);',
    },
    { name: 'turn-drag-performance', kind: 'steady', expression: TURN_DRAG },
    {
      name: 'mode-fidelity-turned',
      kind: 'transient',
      expression: 'await window.Glass.setMode("fidelity"); ' + DRAWN + ' return window.Glass.config.mode;',
    },
    { name: 'turn-drag-fidelity', kind: 'steady', expression: TURN_DRAG },
    {
      // After movement stops, the engine draws one frame at full resolution.
      // That frame is the slowest single frame a visitor sees, so it gets its
      // own window: wait out the 200ms timer, then the frame itself.
      name: 'rest-after-turn',
      kind: 'transient',
      expression: 'await new Promise((r) => setTimeout(r, 450)); ' + DRAWN + ' return JSON.stringify({ pr: window.Glass.report().pixelRatio, from: window.Glass.report().pixelRatioFrom });',
    },
  ],
};
