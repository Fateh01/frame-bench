// Driver selection.
//
// The rule, and it is the single most important behavioural change in v2:
// if no driver can drive the page, the result is INVALID. Never PASS.
//
// The trap this avoids: auto-detection can work out THAT scrolling is the wrong
// way to exercise a page. It cannot invent what to do instead. There is no
// generic way to know a page has a mode toggle worth pressing. So the harness
// says "I cannot measure this" rather than measuring something else and
// printing a verdict on it.

import { scrollDriver } from './scroll.mjs';
import { actionsDriver } from './actions.mjs';
import { apiDriver } from './api.mjs';
import { idleDriver } from './idle.mjs';

export { scrollDriver, actionsDriver, apiDriver, idleDriver };

/**
 * Build the ordered list of candidate drivers for a target.
 * Order is api, then actions, then scroll. Highest fidelity first.
 */
export function candidatesFor(target, adapter) {
  const list = [];
  if (adapter) list.push(apiDriver(adapter));
  if (target.actions) list.push(actionsDriver(target.actions, target.label || target.url));
  list.push(scrollDriver());
  return list;
}

/**
 * Pick a driver.
 *
 * Explicit mode always wins and is never second-guessed. Auto runs each probe
 * in order and takes the first that succeeds. Every probe that was tried and
 * why it was rejected goes into the result, because "why did it pick scroll"
 * is a question the last batch could not answer about itself.
 */
export async function selectDriver(ctx, target, adapter) {
  const attempts = [];

  if (target.mode && target.mode !== 'auto') {
    const driver = buildExplicit(target, adapter);
    const probe = await driver.probe(ctx);
    attempts.push({ driver: driver.id, ok: probe.ok, reason: probe.reason, info: probe.info });
    if (!probe.ok) {
      return {
        driver: null,
        selectedBy: 'explicit',
        attempts,
        invalidReason: probe.reason || 'no-driver',
      };
    }
    return { driver, selectedBy: 'explicit', attempts, invalidReason: null };
  }

  for (const driver of candidatesFor(target, adapter)) {
    if (driver.explicitOnly) continue;
    let probe;
    try {
      probe = await driver.probe(ctx);
    } catch (err) {
      probe = { ok: false, reason: err.fbbReason || 'target-error', info: { error: String(err.message) } };
    }
    attempts.push({ driver: driver.id, ok: probe.ok, reason: probe.reason, info: probe.info });
    if (probe.ok) {
      return { driver, selectedBy: 'auto', attempts, invalidReason: null };
    }
  }

  return {
    driver: null,
    selectedBy: 'auto',
    attempts,
    invalidReason: 'no-driver',
  };
}

function buildExplicit(target, adapter) {
  switch (target.mode) {
    case 'api':
      if (!adapter) {
        throw new Error(
          `Target "${target.label}" asks for mode "api" but names no adapter.`
        );
      }
      return apiDriver(adapter);
    case 'actions':
      if (!target.actions) {
        throw new Error(
          `Target "${target.label}" asks for mode "actions" but has no actions array.`
        );
      }
      return actionsDriver(target.actions, target.label);
    case 'scroll':
      return scrollDriver();
    case 'idle':
      return idleDriver({ durationMs: target.idleMs || 8000 });
    default:
      throw new Error(
        `Unknown mode "${target.mode}" on target "${target.label}". Known: auto, api, actions, scroll, idle.`
      );
  }
}
