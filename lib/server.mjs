// Self-hosted static server.
//
// The harness starts this itself on an ephemeral port. That removes the second
// terminal window and the whole class of "did you remember to start the server"
// setup problems, for me and for anyone who downloads this.
//
// Binding to the LAN is opt-in because it is how you point a phone at a fixture,
// and because binding a dev server to 0.0.0.0 without being asked is rude.

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
};

export async function startServer({ root, lan = false, port = 0 } = {}) {
  const absRoot = path.resolve(root);
  const st = await fsp.stat(absRoot).catch(() => null);
  if (!st || !st.isDirectory()) {
    throw new Error(`Static server root is not a directory: ${absRoot}`);
  }

  const requests = [];

  const server = http.createServer(async (req, res) => {
    const started = Date.now();
    let status = 200;
    try {
      const url = new URL(req.url, 'http://localhost');
      let rel = decodeURIComponent(url.pathname);
      if (rel.endsWith('/')) rel += 'index.html';

      // Resolve then verify the result is still inside root. Checking the raw
      // string for ".." is not enough once symlinks and encoded slashes exist.
      const target = path.resolve(absRoot, '.' + rel);
      if (target !== absRoot && !target.startsWith(absRoot + path.sep)) {
        status = 403;
        res.writeHead(403, { 'content-type': 'text/plain' });
        res.end('Outside server root');
        return;
      }

      const stat = await fsp.stat(target).catch(() => null);
      if (!stat) {
        status = 404;
        res.writeHead(404, { 'content-type': 'text/plain' });
        res.end('Not found: ' + rel);
        return;
      }
      if (stat.isDirectory()) {
        res.writeHead(302, { location: rel.replace(/\/?$/, '/') });
        status = 302;
        res.end();
        return;
      }

      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'content-type': MIME[ext] || 'application/octet-stream',
        'content-length': stat.size,
        // A cached fixture between runs would hide an edit and produce a number
        // for code that is no longer on disk.
        'cache-control': 'no-store, no-cache, must-revalidate',
        // Byte accounting reads resource timing. Without this header a resource
        // served from here into a cross-origin context reports 0 bytes, which is
        // exactly the bug that made the glass runs claim jsBytes: 0 while
        // loading three.js.
        'timing-allow-origin': '*',
        // Deliberately NOT setting COOP/COEP. Cross-origin isolation would give
        // slightly finer performance.now() resolution, and would also block any
        // target that pulls a script or font from a CDN, which is most real
        // pages. Frame timing does not need sub-5-microsecond resolution.
        'cross-origin-resource-policy': 'cross-origin',
      });
      fs.createReadStream(target).pipe(res);
    } catch (err) {
      status = 500;
      try {
        res.writeHead(500, { 'content-type': 'text/plain' });
        res.end(String(err && err.message));
      } catch {
        /* response already gone */
      }
    } finally {
      requests.push({ url: req.url, status, ms: Date.now() - started });
    }
  });

  const host = lan ? '0.0.0.0' : '127.0.0.1';
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });

  const actualPort = server.address().port;
  const origin = `http://127.0.0.1:${actualPort}`;
  const lanOrigins = lan
    ? lanAddresses().map((ip) => `http://${ip}:${actualPort}`)
    : [];

  return {
    origin,
    lanOrigins,
    port: actualPort,
    root: absRoot,
    requests,
    url(relPath) {
      const clean = String(relPath).replace(/^\.?\//, '');
      return `${origin}/${clean}`;
    },
    async close() {
      // close() waits for every open connection, and a phone's Chrome keeps
      // its own open. Without the second line the bench never finished after
      // a phone run.
      const closed = new Promise((resolve) => server.close(resolve));
      server.closeAllConnections();
      await closed;
    },
  };
}

export function lanAddresses() {
  const out = [];
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const ni of ifaces[name] || []) {
      if (ni.family === 'IPv4' && !ni.internal) out.push(ni.address);
    }
  }
  return out;
}
