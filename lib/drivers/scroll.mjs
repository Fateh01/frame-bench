// Scroll driver, rewritten.
//
// Three defects in the old one, all confirmed by the 2026-08-25 batch:
//
// 1. The scroll limit was computed once per pass. Vitrine uses
//    content-visibility, so the page grows as deferred cards render, and the
//    pass stopped at where the bottom used to be. Measured coverage was 72%.
//    The limit is now recomputed before every step.
//
// 2. It set scrollTop from JavaScript. That is a main-thread programmatic
//    scroll. A real scroll on a phone is a touch gesture handled on the
//    compositor thread. They take different code paths and only one of them is
//    what a visitor experiences. Now it sends real gestures through the Input
//    domain.
//
// 3. (Added 2026-12-09.) It scrolled in screen-sized steps and stopped between
//    them, which put a stall of its own into every second of every scroll
//    result. It now scrolls the whole remaining distance in one gesture.
//
// 4. Coverage was not recorded, so a partial traversal had to be inferred from
//    arithmetic afterwards. It is now a field in the result.
//
// The scroll speed is fixed at 900 px/s. A faster scroll produces fewer, heavier
// frames and makes a slow component look better than it is, so this is not a
// knob.

import { MIN_SCROLL_COVERAGE_PCT } from '../verdict.mjs';
import { sleep } from '../page-monitor.mjs';
import { resolveGestureSource } from './gesture.mjs';

export const SCROLL_SPEED_PX_PER_SEC = 900;
const MIN_RANGE_VIEWPORTS = 1.5;
const MAX_STEPS = 200;

async function readGeometry(page) {
  return page.evaluate(() => {
    const doc = document.scrollingElement || document.documentElement;
    return {
      scrollY: doc.scrollTop,
      scrollHeight: doc.scrollHeight,
      clientHeight: doc.clientHeight,
      limit: Math.max(0, doc.scrollHeight - doc.clientHeight),
    };
  });
}

export function scrollDriver() {
  return {
    id: 'scroll',

    async probe(ctx) {
      const g = await readGeometry(ctx.page).catch(() => null);
      if (!g) return { ok: false, reason: 'target-error', info: null };
      const viewports = g.clientHeight > 0 ? g.limit / g.clientHeight : 0;
      if (viewports < MIN_RANGE_VIEWPORTS) {
        return {
          ok: false,
          reason: 'no-scroll-range',
          info: {
            scrollHeight: g.scrollHeight,
            clientHeight: g.clientHeight,
            scrollableViewports: Math.round(viewports * 100) / 100,
            needed: MIN_RANGE_VIEWPORTS,
          },
        };
      }
      // Decide touch or default here, before any window opens. See gesture.mjs.
      const gesture = await resolveGestureSource(ctx);
      return {
        ok: true,
        reason: null,
        info: {
          scrollableViewports: Math.round(viewports * 100) / 100,
          gestureSource: gesture.source,
          gestureCheckedBeforeWindow: gesture.checked,
        },
      };
    },

    async phases(ctx) {
      return [
        {
          name: 'scroll-down',
          kind: 'steady',
          run: (c) => scrollPass(c, 'down'),
        },
        {
          name: 'scroll-up',
          kind: 'steady',
          run: (c) => scrollPass(c, 'up'),
        },
      ];
    },
  };
}

async function scrollPass(ctx, direction) {
  const { page, cdp, profile } = ctx;

  // Measured, not assumed: gestureSourceType "touch" is accepted by CDP and
  // then scrolls nothing at all in some headless Chromium builds. The call
  // returns success, the page does not move, and the pass would report a
  // coverage of zero with no error anywhere.
  //
  // So the first gesture is checked. If a touch gesture moves nothing, the pass
  // falls back to "default" and records that it did. A run that fell back is
  // not a claim about compositor-thread touch scrolling, and METHODOLOGY has to
  // read it that way.
  //
  // That check now normally happens in probe(), before the window opens, and
  // its answer is used here. The in-window fallback below only runs when the
  // probe could not decide. gestureFallbackFrom records an in-window fallback
  // only, which is the case that costs a phantom stall.
  const decided = ctx.gestureSource || null;
  let gestureSourceType = decided ? decided.source : profile.touch ? 'touch' : 'mouse';
  let gestureFallbackFrom = null;

  // On a real device the profile has no width or height, because the screen is
  // whatever the phone's screen is. Ask the page.
  const vp = await page.evaluate(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const startX = Math.floor((profile.width || vp.w) / 2);
  const startY = Math.floor((profile.height || vp.h) / 2);

  let travelled = 0;
  let maxScrollY = 0;
  let steps = 0;
  let stalls = 0;
  const growth = [];
  // Page-clock time of every gesture after the first. The runner takes the
  // pause around each one out of the frame series. See closeHarnessPauses.
  const restartsAt = [];
  // Page-clock time at which each gesture finished, after its no-fling hold.
  const gestureEndsAt = [];
  const nowOnPage = () => page.evaluate(() => performance.now()).catch(() => null);

  if (direction === 'down') {
    // Start from the top without a gesture. This is setup, not measurement, and
    // it happens before the phase window opens.
    await page.evaluate(() => {
      (document.scrollingElement || document.documentElement).scrollTop = 0;
    });
    await sleep(120);
  }

  let geo = await readGeometry(page);
  growth.push(geo.scrollHeight);

  while (steps < MAX_STEPS) {
    steps += 1;
    geo = await readGeometry(page);
    growth.push(geo.scrollHeight);
    maxScrollY = Math.max(maxScrollY, geo.scrollY);

    const remaining =
      direction === 'down' ? geo.limit - geo.scrollY : geo.scrollY;
    if (remaining <= 2) break;
    // A gesture that lands a few pixels short is not worth a restart. Stop if
    // what is left is under 2% of the range or 48px, whichever is bigger.
    // Coverage is still recorded, and the 95% minimum still applies.
    if (steps > 1 && remaining <= Math.max(48, geo.limit * 0.02)) break;

    // One gesture for everything that is left, not one per screen. Found
    // 2026-12-09: screen-sized steps stopped dead between gestures for two
    // CDP round trips and a fresh gesture start, about once a second. On a
    // static text page that cost 3 to 5% dropped frames and a 100ms gap at 6x,
    // all of it the harness's own doing. The loop still runs again if the page
    // grew during the gesture, so a growing page costs one stop per growth,
    // not one per screen.
    const step = remaining;
    // CDP: positive yDistance scrolls up, negative scrolls down.
    const yDistance = direction === 'down' ? -step : step;

    const before = geo.scrollY;
    if (steps > 1) restartsAt.push(await nowOnPage());
    const r = await cdp.send('Input.synthesizeScrollGesture', {
      x: startX,
      y: startY,
      xDistance: 0,
      yDistance,
      speed: SCROLL_SPEED_PX_PER_SEC,
      gestureSourceType,
      // Momentum would make the distance travelled non-deterministic, and the
      // point of a fixed speed is that two runs cover the same ground.
      preventFling: true,
      repeatCount: 0,
    });
    if (!r.ok) {
      return {
        error: 'synthesizeScrollGesture failed: ' + r.error.message,
        fbbReason: 'protocol-error',
      };
    }

    gestureEndsAt.push(await nowOnPage());
    let after = await readGeometry(page);
    let moved = Math.abs(after.scrollY - before);

    if (moved < 2 && gestureSourceType === 'touch' && gestureFallbackFrom === null) {
      gestureFallbackFrom = 'touch';
      gestureSourceType = 'default';
      restartsAt.push(await nowOnPage());
      const retry = await cdp.send('Input.synthesizeScrollGesture', {
        x: startX,
        y: startY,
        xDistance: 0,
        yDistance,
        speed: SCROLL_SPEED_PX_PER_SEC,
        gestureSourceType,
        preventFling: true,
        repeatCount: 0,
      });
      if (!retry.ok) {
        return {
          error: 'synthesizeScrollGesture failed on fallback: ' + retry.error.message,
          fbbReason: 'protocol-error',
        };
      }
      gestureEndsAt.push(await nowOnPage());
      after = await readGeometry(page);
      moved = Math.abs(after.scrollY - before);
    }

    travelled += moved;
    maxScrollY = Math.max(maxScrollY, after.scrollY);

    if (moved < 2) {
      stalls += 1;
      // Two consecutive gestures that moved nothing means something is eating
      // the scroll, for example a scroll-jacking library or an overlay.
      if (stalls >= 2) break;
    } else {
      stalls = 0;
    }
  }

  const finalGeo = await readGeometry(page);
  const denominator = Math.max(1, finalGeo.limit);
  const coveragePct =
    direction === 'down'
      ? clamp((maxScrollY / denominator) * 100, 0, 100)
      : clamp(100 - (finalGeo.scrollY / denominator) * 100, 0, 100);

  return {
    direction,
    steps,
    travelledPx: Math.round(travelled),
    maxScrollY: Math.round(maxScrollY),
    finalScrollHeight: finalGeo.scrollHeight,
    initialScrollHeight: growth[0],
    pageGrewDuringPass: finalGeo.scrollHeight > growth[0],
    coveragePct: Math.round(coveragePct * 10) / 10,
    coverageMinimumPct: MIN_SCROLL_COVERAGE_PCT,
    // The runner turns this into INVALID: coverage-below-minimum. The driver
    // reports, it does not judge.
    coverageBelowMinimum: coveragePct < MIN_SCROLL_COVERAGE_PCT,
    stalled: stalls >= 2,
    restartsAt: restartsAt.filter((t) => t !== null),
    gestureEndsAt: gestureEndsAt.filter((t) => t !== null),
    gestureSourceType,
    gestureFallbackFrom,
    // True means the touch path was asked for and did not work, so this run
    // measured a scroll the browser routed some other way. Do not describe it
    // as a phone-like touch scroll.
    gestureFellBackFromTouch:
      gestureFallbackFrom === 'touch' || Boolean(decided && decided.fellBackFromTouch),
    gestureCheckedBeforeWindow: Boolean(decided && decided.checked),
    speedPxPerSec: SCROLL_SPEED_PX_PER_SEC,
  };
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}
