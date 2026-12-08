// Browser-free tests for the gesture source check.
//
// Regression for the phantom stall found on 2026-12-08: a touch gesture that
// scrolls nothing used to be discovered inside the measured window, and the
// 0.9s it took showed up as a 950ms gap on a cheap page. The check now runs in
// the driver probe. These tests pin down what it decides in each case, using a
// fake page whose scroll position each gesture source either moves or not.

import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveGestureSource } from '../lib/drivers/gesture.mjs';

function fakeCtx({ touch = true, touchMoves = true, defaultMoves = true, startTop = 0 } = {}) {
  const doc = { scrollTop: startTop };
  const sent = [];
  const page = {
    async evaluate(fn, arg) {
      // The module only evaluates three things: the viewport, a scrollTop read,
      // and a scrollTop restore. Run them against the fake document.
      const g = globalThis;
      const saved = { document: g.document, window: g.window };
      g.document = { scrollingElement: doc, documentElement: doc };
      g.window = { innerWidth: 360, innerHeight: 800 };
      try {
        return fn(arg);
      } finally {
        g.document = saved.document;
        g.window = saved.window;
      }
    },
  };
  const cdp = {
    async send(method, params) {
      sent.push(params.gestureSourceType);
      const moves =
        params.gestureSourceType === 'touch' ? touchMoves : defaultMoves;
      if (moves) doc.scrollTop += Math.abs(params.yDistance);
      return { ok: true };
    },
  };
  return { ctx: { page, cdp, profile: { touch, width: 360, height: 800 } }, doc, sent };
}

test('a non-touch profile uses mouse and sends nothing', async () => {
  const { ctx, sent } = fakeCtx({ touch: false });
  const r = await resolveGestureSource(ctx);
  assert.equal(r.source, 'mouse');
  assert.equal(r.fellBackFromTouch, false);
  assert.deepEqual(sent, []);
});

test('touch that works is kept', async () => {
  const { ctx, sent } = fakeCtx({ touchMoves: true });
  const r = await resolveGestureSource(ctx);
  assert.equal(r.source, 'touch');
  assert.equal(r.checked, true);
  assert.deepEqual(sent, ['touch']);
});

test('touch that moves nothing falls back to default before the window', async () => {
  const { ctx, sent } = fakeCtx({ touchMoves: false, defaultMoves: true });
  const r = await resolveGestureSource(ctx);
  assert.equal(r.source, 'default');
  assert.equal(r.fellBackFromTouch, true);
  assert.equal(r.checked, true);
  assert.deepEqual(sent, ['touch', 'default']);
});

test('a page neither source can move is left undecided, not called a touch failure', async () => {
  const { ctx } = fakeCtx({ touchMoves: false, defaultMoves: false });
  const r = await resolveGestureSource(ctx);
  assert.equal(r.checked, false);
  assert.equal(r.fellBackFromTouch, false);
});

test('the page is put back where it started', async () => {
  const { ctx, doc } = fakeCtx({ touchMoves: false, defaultMoves: true, startTop: 40 });
  await resolveGestureSource(ctx);
  assert.equal(doc.scrollTop, 40);
});

test('the answer is cached so a second driver does not scroll the page again', async () => {
  const { ctx, sent } = fakeCtx({ touchMoves: true });
  await resolveGestureSource(ctx);
  await resolveGestureSource(ctx);
  assert.deepEqual(sent, ['touch']);
});
