// Which scroll gesture source works on this browser build, decided once per
// page and always before any measured window opens.
//
// Why this exists. gestureSourceType "touch" is accepted by CDP and then scrolls
// nothing at all on some Chromium builds. The scroll and actions drivers used to
// find that out on their first gesture, which was inside the measured window. A
// dead touch gesture takes as long as a real one, about 0.9s at 900px/s, and
// nothing on screen changes while it runs, so the compositor draws nothing. A
// cheap page then reported a 950ms stall on every touch profile. Found on
// 2026-12-08, Linux, Chromium 158. The gate row "touch-fallback" fails if it
// comes back.
//
// The check scrolls the page a short way and puts it back. It runs from the
// driver probes, which run after load and before the first phase.

import { sleep } from '../page-monitor.mjs';

const CHECK_DISTANCE_PX = 120;
const CHECK_SPEED_PX_PER_SEC = 900;

const readTop = (page) =>
  page.evaluate(() => (document.scrollingElement || document.documentElement).scrollTop);

/**
 * Returns { source, fellBackFromTouch, checked, note } and caches it on ctx.
 *
 * source              the gestureSourceType every later gesture should use
 * fellBackFromTouch   true when the profile asked for touch and touch moved
 *                     nothing while a default gesture did
 * checked             false when the check could not decide, for example the
 *                     page did not move under either source. Then the drivers
 *                     keep their old in-window fallback as a last resort, and
 *                     the gate row catches it if that ever costs a stall.
 */
export async function resolveGestureSource(ctx) {
  if (ctx.gestureSource) return ctx.gestureSource;

  if (!ctx.profile.touch) {
    ctx.gestureSource = { source: 'mouse', fellBackFromTouch: false, checked: true, note: null };
    return ctx.gestureSource;
  }

  const { page, cdp, profile } = ctx;
  const vp = await page.evaluate(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const x = Math.floor((profile.width || vp.w) / 2);
  const y = Math.floor((profile.height || vp.h) / 2);
  const start = await readTop(page);

  const tryOnce = async (gestureSourceType) => {
    const before = await readTop(page);
    const r = await cdp.send('Input.synthesizeScrollGesture', {
      x, y, xDistance: 0, yDistance: -CHECK_DISTANCE_PX,
      speed: CHECK_SPEED_PX_PER_SEC, gestureSourceType,
      preventFling: true, repeatCount: 0,
    });
    if (!r.ok) return null;
    return Math.abs((await readTop(page)) - before) >= 2;
  };

  let result;
  const touchMoved = await tryOnce('touch');
  if (touchMoved) {
    result = { source: 'touch', fellBackFromTouch: false, checked: true, note: null };
  } else {
    const defaultMoved = await tryOnce('default');
    if (defaultMoved) {
      result = {
        source: 'default',
        fellBackFromTouch: true,
        checked: true,
        note: 'touch gestures scroll nothing on this build, so every gesture used "default". Not a claim about compositor-thread touch scrolling.',
      };
    } else {
      result = {
        source: 'touch',
        fellBackFromTouch: false,
        checked: false,
        note: 'neither gesture source moved the page during the check, so the drivers decide inside the window as before.',
      };
    }
  }

  // Put the page back where it was. Setup, not measurement.
  await page.evaluate((top) => {
    (document.scrollingElement || document.documentElement).scrollTop = top;
  }, start);
  await sleep(120);

  ctx.gestureSource = result;
  return result;
}
