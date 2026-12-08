// Action driver.
//
// This is the part that works on somebody else's page. METHODOLOGY requires
// testing a vendor's real demo, and we cannot inject an API into a page we do
// not own, so the script is declarative JSON and every step goes through the
// CDP Input domain.
//
// Input domain, not synthetic JavaScript events. A real click goes through the
// browser's input pipeline and reaches the compositor. element.click() does not,
// and plenty of pages do not respond to it at all. This is the difference
// between measuring what a user experiences and measuring something adjacent
// to it.
//
// Unknown verbs are a hard error at load. A silently skipped action would mean
// measuring a page that was never driven, which is the whole class of bug v2
// exists to close.

import { waitForSettle, sleep } from '../page-monitor.mjs';
import { resolveGestureSource } from './gesture.mjs';

export const ACTION_VERBS = Object.freeze([
  'settle',
  'wait',
  'click',
  'hover',
  'drag',
  'scrollGesture',
  'key',
  'type',
]);

const DEFAULT_KIND = {
  settle: 'transient',
  wait: 'steady',
  click: 'transient',
  hover: 'steady',
  drag: 'steady',
  scrollGesture: 'steady',
  key: 'transient',
  type: 'transient',
};

export function validateActionScript(actions, label = 'target') {
  if (!Array.isArray(actions) || actions.length === 0) {
    throw new Error(`${label}: actions must be a non-empty array`);
  }
  actions.forEach((action, i) => {
    const verbs = Object.keys(action).filter((k) => ACTION_VERBS.includes(k));
    if (verbs.length !== 1) {
      const unknown = Object.keys(action).filter(
        (k) => !ACTION_VERBS.includes(k) && !['kind', 'name', 'repeat', 'from', 'to', 'steps'].includes(k)
      );
      throw new Error(
        `${label}: action ${i} must contain exactly one verb from [${ACTION_VERBS.join(', ')}]. ` +
          `Found verbs [${verbs.join(', ')}]` +
          (unknown.length ? `, unknown keys [${unknown.join(', ')}]` : '')
      );
    }
    const verb = verbs[0];
    if (verb === 'drag') {
      if (typeof action.from !== 'number' || typeof action.to !== 'number') {
        throw new Error(`${label}: action ${i} drag needs numeric from and to (0 to 1)`);
      }
    }
    if (verb === 'scrollGesture') {
      const g = action.scrollGesture;
      if (!g || typeof g.distance !== 'number') {
        throw new Error(`${label}: action ${i} scrollGesture needs { distance, velocity }`);
      }
    }
    if (action.kind && !['steady', 'transient'].includes(action.kind)) {
      throw new Error(`${label}: action ${i} kind must be "steady" or "transient"`);
    }
  });
  return true;
}

export function actionsDriver(actions, label = 'target') {
  validateActionScript(actions, label);

  return {
    id: 'actions',

    async probe(ctx) {
      // Every selector the script names has to exist before we start. A missing
      // selector halfway through would leave a partly driven page reporting a
      // verdict on the phases that happened to work.
      const selectors = actions
        .map((a) => a.click || a.hover || a.drag || (a.type && a.type.selector))
        .filter((s) => typeof s === 'string');
      if (selectors.length) {
        const missing = await ctx.page.evaluate(
          (sels) => sels.filter((s) => !document.querySelector(s)),
          selectors
        );
        if (missing.length) {
          return {
            ok: false,
            reason: 'target-error',
            info: { missingSelectors: missing },
          };
        }
      }
      // A scrollGesture step needs to know whether touch works before its
      // window opens, not during it. See gesture.mjs.
      if (actions.some((a) => a.scrollGesture)) await resolveGestureSource(ctx);
      return { ok: true, reason: null, info: { actionCount: actions.length } };
    },

    async phases() {
      return actions.map((action, i) => {
        const verb = Object.keys(action).find((k) => ACTION_VERBS.includes(k));
        return {
          name: action.name || `${i + 1}-${verb}`,
          kind: action.kind || DEFAULT_KIND[verb],
          // An action's duration is set by the action. A drag is over in a
          // second because that is how long a drag takes, and refusing every
          // window shorter than five seconds would mean this driver could never
          // produce a result. Short windows are judged on the worst gap alone
          // and the phase says so.
          requiresFullSample: false,
          run: (ctx) => runAction(ctx, action, verb),
        };
      });
    },
  };
}

async function runAction(ctx, action, verb) {
  switch (verb) {
    case 'settle': {
      const quiet = typeof action.settle === 'number' ? action.settle : 500;
      const res = await waitForSettle(ctx.page, { quietMs: quiet, timeoutMs: quiet + 8000 });
      return { verb, ...res };
    }
    case 'wait': {
      const ms = typeof action.wait === 'number' ? action.wait : 500;
      await sleep(ms);
      return { verb, waitedMs: ms };
    }
    case 'click':
      return clickSelector(ctx, action.click, action.repeat || 1);
    case 'hover':
      return hoverSelector(ctx, action.hover);
    case 'drag':
      return dragSelector(ctx, action);
    case 'scrollGesture':
      return scrollGesture(ctx, action.scrollGesture);
    case 'key':
      return pressKey(ctx, action.key, action.repeat || 1);
    case 'type':
      return typeText(ctx, action.type);
    default:
      throw new Error(`Unreachable: unhandled verb ${verb}`);
  }
}

async function centreOf(page, selector) {
  const box = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  }, selector);
  if (!box) {
    const e = new Error(`Selector not found or has no box: ${selector}`);
    e.fbbReason = 'target-error';
    throw e;
  }
  return {
    box,
    x: Math.round(box.x + box.width / 2),
    y: Math.round(box.y + box.height / 2),
  };
}

async function tap(ctx, x, y) {
  if (ctx.profile.touch) {
    await ctx.cdp.require('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y, radiusX: 12, radiusY: 12, force: 1 }],
    });
    await sleep(40);
    await ctx.cdp.require('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
  } else {
    await ctx.cdp.require('Input.dispatchMouseEvent', {
      type: 'mouseMoved', x, y, button: 'none', clickCount: 0,
    });
    await ctx.cdp.require('Input.dispatchMouseEvent', {
      type: 'mousePressed', x, y, button: 'left', clickCount: 1,
    });
    await sleep(40);
    await ctx.cdp.require('Input.dispatchMouseEvent', {
      type: 'mouseReleased', x, y, button: 'left', clickCount: 1,
    });
  }
}

async function clickSelector(ctx, selector, repeat) {
  const { x, y } = await centreOf(ctx.page, selector);
  for (let i = 0; i < repeat; i++) {
    await tap(ctx, x, y);
    if (repeat > 1) await sleep(120);
  }
  return { verb: 'click', selector, x, y, repeat };
}

async function hoverSelector(ctx, selector) {
  const { x, y, box } = await centreOf(ctx.page, selector);
  if (ctx.profile.touch) {
    // There is no hover on a touch device. Saying so is more useful than
    // pretending, and the phase still measures whatever the move causes.
    await ctx.cdp.require('Input.dispatchMouseEvent', {
      type: 'mouseMoved', x, y, button: 'none',
    });
    return { verb: 'hover', selector, x, y, note: 'touch profile has no real hover state' };
  }
  // Move across the element rather than jumping to its centre. A single
  // teleport can miss enter/leave handlers entirely.
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const px = Math.round(box.x + (box.width * i) / steps);
    await ctx.cdp.require('Input.dispatchMouseEvent', {
      type: 'mouseMoved', x: px, y, button: 'none',
    });
    await sleep(16);
  }
  return { verb: 'hover', selector, x, y, steps };
}

async function dragSelector(ctx, action) {
  const selector = action.drag;
  const { box } = await centreOf(ctx.page, selector);
  const steps = Math.max(2, action.steps || 60);
  const y = Math.round(box.y + box.height / 2);
  const xAt = (f) => Math.round(box.x + box.width * clamp01(f));

  const x0 = xAt(action.from);
  const x1 = xAt(action.to);

  if (ctx.profile.touch) {
    await ctx.cdp.require('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: x0, y, radiusX: 12, radiusY: 12, force: 1 }],
    });
    for (let i = 1; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      await ctx.cdp.require('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y, radiusX: 12, radiusY: 12, force: 1 }],
      });
      await sleep(16);
    }
    await ctx.cdp.require('Input.dispatchTouchEvent', {
      type: 'touchEnd', touchPoints: [],
    });
  } else {
    await ctx.cdp.require('Input.dispatchMouseEvent', {
      type: 'mouseMoved', x: x0, y, button: 'none',
    });
    await ctx.cdp.require('Input.dispatchMouseEvent', {
      type: 'mousePressed', x: x0, y, button: 'left', clickCount: 1,
    });
    for (let i = 1; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      await ctx.cdp.require('Input.dispatchMouseEvent', {
        type: 'mouseMoved', x, y, button: 'left',
      });
      await sleep(16);
    }
    await ctx.cdp.require('Input.dispatchMouseEvent', {
      type: 'mouseReleased', x: x1, y, button: 'left', clickCount: 1,
    });
  }
  return { verb: 'drag', selector, from: action.from, to: action.to, steps, x0, x1, y };
}

async function scrollGesture(ctx, cfg) {
  const distance = cfg.distance;
  const velocity = cfg.velocity || 900;
  const vp = await ctx.page.evaluate(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const x = Math.floor((ctx.profile.width || vp.w) / 2);
  const y = Math.floor((ctx.profile.height || vp.h) / 2);
  const readTop = () =>
    ctx.page.evaluate(() => (document.scrollingElement || document.documentElement).scrollTop);

  const send = async (gestureSourceType) => {
    const r = await ctx.cdp.send('Input.synthesizeScrollGesture', {
      x, y, xDistance: 0, yDistance: -Math.abs(distance),
      speed: velocity, gestureSourceType, preventFling: true,
    });
    if (!r.ok) {
      const e = new Error('synthesizeScrollGesture failed: ' + r.error.message);
      e.fbbReason = 'protocol-error';
      throw e;
    }
  };

  // Same trap as the scroll driver: a touch gesture is accepted and then scrolls
  // nothing at all on some headless builds. Check and fall back, and say so in
  // the phase detail so the run is not described as a touch measurement.
  // Normally decided by the probe before the window opened, see gesture.mjs.
  // The check below only runs when the probe could not decide.
  const decided = ctx.gestureSource || null;
  let gestureSourceType = decided ? decided.source : ctx.profile.touch ? 'touch' : 'mouse';
  const before = await readTop();
  await send(gestureSourceType);
  let after = await readTop();
  let gestureFallbackFrom = null;

  if (Math.abs(after - before) < 2 && gestureSourceType === 'touch') {
    gestureFallbackFrom = 'touch';
    gestureSourceType = 'default';
    await send(gestureSourceType);
    after = await readTop();
  }

  return {
    verb: 'scrollGesture',
    distance,
    velocity,
    gestureSourceType,
    gestureFallbackFrom,
    gestureFellBackFromTouch:
      gestureFallbackFrom === 'touch' || Boolean(decided && decided.fellBackFromTouch),
    gestureCheckedBeforeWindow: Boolean(decided && decided.checked),
    scrolledPx: Math.abs(after - before),
  };
}

async function pressKey(ctx, key, repeat) {
  for (let i = 0; i < repeat; i++) {
    await ctx.cdp.require('Input.dispatchKeyEvent', {
      type: 'rawKeyDown', key, windowsVirtualKeyCode: keyCode(key),
    });
    await ctx.cdp.require('Input.dispatchKeyEvent', {
      type: 'keyUp', key, windowsVirtualKeyCode: keyCode(key),
    });
    await sleep(60);
  }
  return { verb: 'key', key, repeat };
}

async function typeText(ctx, cfg) {
  const text = typeof cfg === 'string' ? cfg : cfg.text;
  if (cfg && cfg.selector) {
    const { x, y } = await centreOf(ctx.page, cfg.selector);
    await tap(ctx, x, y);
  }
  for (const ch of String(text)) {
    await ctx.cdp.require('Input.dispatchKeyEvent', { type: 'char', text: ch });
    await sleep(24);
  }
  return { verb: 'type', length: String(text).length };
}

const KEY_CODES = {
  ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40,
  Enter: 13, Escape: 27, Tab: 9, ' ': 32, Space: 32,
  PageUp: 33, PageDown: 34, Home: 36, End: 35,
};
function keyCode(key) {
  if (KEY_CODES[key]) return KEY_CODES[key];
  if (key && key.length === 1) return key.toUpperCase().charCodeAt(0);
  return 0;
}

function clamp01(n) {
  return Math.min(1, Math.max(0, n));
}
