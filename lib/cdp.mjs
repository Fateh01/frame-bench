// Every CDP call goes through here.
//
// Why this file exists: in the 2026-08-25 harness every cdp.send() was fire and
// forget. A rejected emulation override looked exactly like a successful one, so
// a whole run came back unthrottled and nothing in the output said so. The rule
// now is that no CDP call is made anywhere else in the codebase, and any call
// that fails lands in a list that gets written into the result.
//
// puppeteer rejects the promise on a protocol error rather than handing back an
// error object, so "check m.error" becomes "catch and record" here. Same effect.

export class CdpSession {
  constructor(client, { label = 'page' } = {}) {
    this.client = client;
    this.label = label;
    this.errors = [];
    this.calls = 0;
  }

  /**
   * Send a CDP command. Never throws. Returns { ok, result, error }.
   * Callers that genuinely cannot continue check ok themselves.
   */
  async send(method, params = {}) {
    this.calls += 1;
    try {
      const result = await this.client.send(method, params);
      return { ok: true, result, error: null };
    } catch (err) {
      const record = {
        method,
        params: safeParams(params),
        message: String(err && err.message ? err.message : err),
        at: new Date().toISOString(),
        session: this.label,
      };
      this.errors.push(record);
      return { ok: false, result: null, error: record };
    }
  }

  /**
   * Same as send, but a failure is fatal to the run. Use for anything where
   * carrying on would produce a number that lies about its own conditions,
   * for example the CPU throttle or the viewport override.
   */
  async require(method, params = {}) {
    const r = await this.send(method, params);
    if (!r.ok) {
      const e = new Error(
        `Required CDP call failed: ${method}. ${r.error.message}`
      );
      e.protocolError = r.error;
      e.fbbReason = 'protocol-error';
      throw e;
    }
    return r.result;
  }

  on(event, handler) {
    this.client.on(event, handler);
    return () => this.client.off(event, handler);
  }

  hasErrors() {
    return this.errors.length > 0;
  }

  drainErrors() {
    const out = this.errors.slice();
    this.errors.length = 0;
    return out;
  }
}

function safeParams(params) {
  // Trace configs and script sources are long and not useful in a result file.
  try {
    const clone = JSON.parse(JSON.stringify(params));
    for (const key of ['source', 'scriptSource', 'traceConfig', 'expression']) {
      if (key in clone) clone[key] = `[${key} omitted]`;
    }
    return clone;
  } catch {
    return { unserialisable: true };
  }
}

/**
 * Open a CDP session on a page.
 *
 * Three shapes to cope with: current puppeteer, older puppeteer, and
 * playwright. Guessing wrong here produces a page with no session rather than
 * an error, so this fails loudly instead of returning something half-working.
 */
export async function attachCdp(page, label) {
  let client = null;
  if (typeof page.createCDPSession === 'function') {
    client = await page.createCDPSession();
  } else if (typeof page.target === 'function' && page.target()?.createCDPSession) {
    client = await page.target().createCDPSession();
  } else if (typeof page.context === 'function') {
    const ctx = page.context();
    if (ctx && typeof ctx.newCDPSession === 'function') {
      client = await ctx.newCDPSession(page);
    }
  }
  if (!client) {
    throw new Error(
      'Could not open a CDP session on this page. The installed browser driver is not one this harness knows how to talk to. Run npm run doctor.'
    );
  }
  if (typeof client.off !== 'function' && typeof client.removeListener === 'function') {
    client.off = client.removeListener.bind(client);
  }
  return new CdpSession(client, { label });
}
