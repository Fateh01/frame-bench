// Adapter for Balloon Type (balloon.html).
//
// Drives the page through window.Balloon, the same calls its own sliders
// make. There used to be two modes, fidelity and performance, and this
// file switched between them. Performance mode is gone, so these phases
// only measure the page as it opens. They work on the old builds too,
// which open in fidelity, so an old build and a new one can run in the
// same batch, phase for phase.
//
// Numbers from this version do not line up with Balloon results from before
// 24 December 2026: the phases are different.
//
// The page draws nothing while idle, so every steady phase has to keep
// changing something for its whole window.

const STEADY_MS = 6500;
// A call resolves before its result is on screen. Two frames later it is,
// so the frame that shows the change is inside the window.
const DRAWN = 'await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));';

const drive = (body) => `
  const t0 = performance.now(), base = window.Balloon.config.depth;
  let steps = 0;
  while (performance.now() - t0 < ${STEADY_MS}) {
    const t = performance.now() - t0;
    ${body}
    steps++;
    await new Promise((r) => requestAnimationFrame(r));
  }
  return { steps, pixelRatio: window.Balloon.report().pixelRatio };
`;

export default {
  id: 'balloon',

  // Ready means built and drawn, not loaded. window.Balloon exists as soon as
  // the script has run, long before the font has arrived. s_tris is the page's
  // own triangle count, so once it is above zero a word has been drawn.
  ready: `
    (function () {
      if (typeof window.Balloon !== 'object' || typeof window.Balloon.previewDepth !== 'function') return false;
      var el = document.getElementById('s_tris');
      if (!el) return false;
      var n = parseInt(String(el.textContent).replace(/[^0-9]/g, ''), 10);
      return Number.isFinite(n) && n > 0;
    })()
  `,
  readyTimeoutMs: 60000,

  // Ready is not quiet. After the word is up the page fetches more fonts, and
  // that would land in the first phase. So wait until it has asked for no
  // frames for a full second.
  settleMs: 1000,
  settleTimeoutMs: 30000,

  detect:
    'typeof window.Balloon === "object" && typeof window.Balloon.setView === "function" && typeof window.BALLOON_CONFIG === "object"',
  phases: [
    // Dragging the thickness slider.
    { name: 'thickness-drag', kind: 'steady', expression: drive('window.Balloon.previewDepth(base * (1 + 0.35 * Math.sin(t / 900)));') },
    // Letting go of it: the exact letters get built. The call comes back
    // before they are, so this waits until no build is running.
    {
      name: 'thickness-release',
      kind: 'transient',
      expression: 'await window.Balloon.commitDepth(window.Balloon.config.depth * 1.25); while (window.Balloon.report().building) await new Promise((r) => requestAnimationFrame(r)); ' + DRAWN + ' return window.Balloon.report().lastBuildMs;',
    },
    // The first turn away from straight on.
    {
      name: 'turn-first',
      kind: 'transient',
      expression: 'await window.Balloon.setView({ rotX: -10, rotY: 25 }); ' + DRAWN + ' return JSON.stringify(window.Balloon.report().view);',
    },
    // Turning the word, up to 40 degrees each way, so the sides show.
    { name: 'turn-drag', kind: 'steady', expression: drive('window.Balloon.setView({ rotX: 15 * Math.sin(t / 1000), rotY: 40 * Math.sin(t / 700) });') },
    // When movement stops, one frame is drawn at full resolution. It is
    // the slowest frame a visitor gets, so it has its own window.
    {
      name: 'rest-after-turn',
      kind: 'transient',
      expression: 'await new Promise((r) => setTimeout(r, 450)); ' + DRAWN + ' return window.Balloon.report().pixelRatio;',
    },
    // Typing a new word: every letter in it has to be built.
    {
      name: 'new-word',
      kind: 'transient',
      expression: 'await window.Balloon.setText("Quickly"); ' + DRAWN + ' return window.Balloon.report().lastBuildMs;',
    },
    // Opening the controls. It waits for the panel to finish fading in, so
    // the next phase starts on a page that is standing still.
    {
      name: 'controls-open',
      kind: 'transient',
      expression: 'document.querySelector("#fab").click(); ' + DRAWN + ' await new Promise((r) => setTimeout(r, 250)); return document.body.className;',
    },
    // The same thickness drag, but through the page's own slider with the
    // controls open, which is how people do it. The panel is drawn over the
    // letters, so this costs more than thickness-drag.
    {
      name: 'slider-controls-open',
      kind: 'steady',
      expression:
        'const el = document.querySelector("#c_depth");' +
        drive('el.value = base * (1 + 0.35 * Math.sin(t / 900)); el.dispatchEvent(new Event("input", { bubbles: true }));'),
    },
  ],
};
