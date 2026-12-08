// Adapter for fixtures/api-component/.
//
// This is the worked example of the adapter format, and it is also the thing
// that makes the api driver a tested code path rather than an assumption. The
// gate runs it every time.
//
// An adapter names the phases worth measuring separately and how to exercise
// each one. Nothing in lib/drivers/api.mjs is component specific, so a new
// component is a new file here and no change anywhere else.
//
// kind matters. A mode switch is a one-off, judged on its worst gap alone. A
// steady window is judged on all four thresholds.

export default {
  id: 'demo',

  // Truthy means "this component is on the page and ready". Keep it cheap and
  // specific: a loose check that matches some other page would make the harness
  // measure the wrong thing and call it a success.
  detect: 'typeof window.FBBDemo === "object" && window.FBBDemo.version === 1',

  phases: [
    {
      name: 'mode-switch',
      kind: 'transient',
      expression: 'return window.FBBDemo.setMode("dense");',
    },
    {
      name: 'steady-render',
      kind: 'steady',
      // Long enough to clear the sample floor, which needs a window covering at
      // least 300 display frames.
      expression: 'await window.FBBDemo.idle(6000); return window.FBBDemo.mode;',
    },
  ],
};
