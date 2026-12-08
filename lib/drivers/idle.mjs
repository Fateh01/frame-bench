// Idle driver. Watch a page that drives itself.
//
// This one is never chosen by auto-detection, only by an explicit mode. That
// restriction is the whole reason it is safe to have.
//
// Auto-selecting it would reintroduce exactly the bug v2 exists to fix: a page
// that nothing can drive would get "measured" by sitting and watching it do
// nothing, and would come back PASS. Requiring the mode to be named makes it a
// claim a person made, not a guess the harness made.
//
// It is here because a self-animating hero is a real thing people ship and sell,
// and the compositor fixtures have zero JavaScript by design, so there is
// nothing to click and nothing to scroll that would isolate compositor cost.

// 8 seconds by default. The sample floor needs a window covering at least 300
// display frames, which is about 5 seconds, and leaving only 5 would put every
// idle measurement one hiccup away from being thrown out.
export function idleDriver({ durationMs = 8000 } = {}) {
  return {
    id: 'idle',
    explicitOnly: true,

    async probe(ctx) {
      // The only thing worth checking is that the page rendered at all. A page
      // that never drew a frame is caught later by the instrument, but catching
      // it here gives a better reason string.
      const ok = await ctx.page
        .evaluate(() => document.readyState !== 'loading' && !!document.body)
        .catch(() => false);
      return ok
        ? { ok: true, reason: null, info: { durationMs } }
        : { ok: false, reason: 'target-error', info: null };
    },

    async phases() {
      return [
        {
          name: 'idle-observe',
          kind: 'steady',
          run: async () => {
            await new Promise((r) => setTimeout(r, durationMs));
            return { durationMs, note: 'no input dispatched, page animates itself' };
          },
        },
      ];
    },
  };
}
