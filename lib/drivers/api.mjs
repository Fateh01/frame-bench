// API driver.
//
// Highest fidelity, our own assets only. The component exposes a small surface,
// the adapter names the phases worth measuring, and each phase is exercised
// through that surface instead of through simulated input.
//
// An adapter is a plain module in adapters/. Nothing here is component specific,
// so adding a new asset is a new adapter file and no change to this driver.
//
//   export default {
//     id: 'glass',
//     detect: 'typeof window.Glass === "object"',
//     phases: [
//       { name: 'text-rebuild', kind: 'transient',
//         expression: 'await window.Glass.setText("BUDGET")' },
//       { name: 'idle-spin', kind: 'steady',
//         expression: 'await new Promise(r => setTimeout(r, 5000))' },
//     ],
//   }
//
// A working example is adapters/glass.mjs, which drives my Volumetric Glass
// Typography component through its own window.Glass object. The gate row
// api-component runs this driver against fixtures/api-component/ on every gate,
// so the driver itself is exercised even if you never write an adapter.

import { waitForSettle } from '../page-monitor.mjs';

export function apiDriver(adapter) {
  if (!adapter || typeof adapter !== 'object') {
    throw new Error('api driver needs an adapter object');
  }
  if (!adapter.detect || !Array.isArray(adapter.phases) || !adapter.phases.length) {
    throw new Error(
      `Adapter "${adapter.id || 'unnamed'}" needs a detect expression and a non-empty phases array`
    );
  }
  for (const p of adapter.phases) {
    if (!p.name || !p.expression) {
      throw new Error(`Adapter "${adapter.id}" has a phase missing name or expression`);
    }
    if (p.kind && !['steady', 'transient'].includes(p.kind)) {
      throw new Error(`Adapter "${adapter.id}" phase "${p.name}" has an invalid kind`);
    }
  }

  return {
    id: 'api',
    adapterId: adapter.id,

    async probe(ctx) {
      // Optional readiness poll, ahead of detection.
      //
      // detect is a single expression evaluated once. A component that boots
      // from a CDN module is not on the page yet when that fires under Slow 4G,
      // and the run would come back INVALID: no-driver, which reads as "nothing
      // could drive this page" when the truth is "we looked too early". An
      // adapter that needs a moment says so with ready + readyTimeoutMs, and a
      // component that genuinely never arrives is target-error, not no-driver.
      if (adapter.ready) {
        const timeoutMs = adapter.readyTimeoutMs || 30000;
        const arrived = await waitForExpression(ctx.page, adapter.ready, timeoutMs);
        if (!arrived) {
          return {
            ok: false,
            reason: 'target-error',
            info: {
              adapter: adapter.id,
              ready: adapter.ready,
              readyTimedOutMs: timeoutMs,
              note: 'the component never reported itself ready',
            },
          };
        }
      }

      let settleInfo = null;
      if (adapter.settleMs) {
        // Ready is not the same as quiet.
        //
        // A component can expose its API, and even draw its first frame, while
        // construction is still running: fonts arriving, geometry tessellating,
        // prefetches landing. Measuring on top of that reports the boot cost as
        // if it were the interaction cost. The component's own frame requests
        // are the signal, and they stop when it has genuinely finished.
        settleInfo = await waitForSettle(ctx.page, {
          quietMs: adapter.settleMs,
          timeoutMs: adapter.settleTimeoutMs || 30000,
        });
      }

      let found = false;
      try {
        found = await ctx.page.evaluate(
          (expr) => {
            // eslint-disable-next-line no-new-func
            return !!new Function(`return (${expr});`)();
          },
          adapter.detect
        );
      } catch (err) {
        return {
          ok: false,
          reason: 'target-error',
          info: { adapter: adapter.id, detectError: String(err.message) },
        };
      }
      if (!found) {
        return {
          ok: false,
          reason: 'no-driver',
          info: { adapter: adapter.id, detect: adapter.detect },
        };
      }
      return { ok: true, reason: null, info: { adapter: adapter.id, settle: settleInfo } };
    },

    async phases() {
      return adapter.phases.map((p) => ({
        name: p.name,
        kind: p.kind || 'steady',
        run: async (ctx) => {
          const out = await ctx.page.evaluate(
            (expr) =>
              // eslint-disable-next-line no-new-func
              new Function(`return (async () => { ${expr} })();`)(),
            p.expression
          );
          return { adapter: adapter.id, phase: p.name, returned: out ?? null };
        },
      }));
    },
  };
}

/**
 * Poll an expression in the page until it is truthy or the deadline passes.
 * Errors while evaluating count as not-yet-true: a component mid-boot can throw
 * on a property that does not exist yet.
 */
async function waitForExpression(page, expr, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const hit = await page
      .evaluate(
        (e) =>
          // eslint-disable-next-line no-new-func
          !!new Function(`return (${e});`)(),
        expr
      )
      .catch(() => false);
    if (hit) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}
