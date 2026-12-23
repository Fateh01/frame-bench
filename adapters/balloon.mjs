// Adapter for Balloon Type (balloon.html).
//
// The same phases as adapters/glass-view.mjs, in the same order, with the
// component's names swapped: window.Balloon and BALLOON_CONFIG instead of
// window.Glass and GLASS_CONFIG. Generating it from that adapter, rather
// than copying it, keeps the two from drifting apart, so a Balloon run
// still lines up phase for phase with a run of the published glass build.

import view from './glass-view.mjs';

const swap = (s) => (typeof s === 'string'
  ? s.replace(/window\.Glass\b/g, 'window.Balloon').replace(/GLASS_CONFIG/g, 'BALLOON_CONFIG')
  : s);

export default {
  ...view,
  id: 'balloon',
  ready: swap(view.ready),
  detect: swap(view.detect),
  phases: view.phases.map((p) => ({ ...p, expression: swap(p.expression) })),
};
