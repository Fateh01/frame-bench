#!/usr/bin/env node
// Start the static server and leave it running.
//
// The bench starts its own server, so you do not need this for a normal run.
// It is here for pointing a phone at a fixture, which is the one case where a
// human needs a URL that outlives the run.
//
//   node tools/serve.mjs --lan
//
// Then open the printed address on the phone. Ctrl-C stops it.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, lanAddresses } from '../lib/server.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const lan = process.argv.includes('--lan');
const portArg = process.argv.indexOf('--port');
const port = portArg > -1 ? parseInt(process.argv[portArg + 1], 10) : 0;

const server = await startServer({ root: REPO, lan, port });

console.log(`serving ${REPO}`);
console.log(`  local:   ${server.origin}`);
if (lan) {
  const addrs = server.lanOrigins;
  if (addrs.length) {
    for (const a of addrs) console.log(`  network: ${a}`);
    console.log('\nOn the phone, open one of the network addresses above.');
    console.log('Both devices have to be on the same wifi, and some networks block');
    console.log('device to device traffic, which looks like the page never loading.');
  } else {
    console.log('  no external network interface found');
    console.log(`  interfaces seen: ${lanAddresses().join(', ') || 'none'}`);
  }
} else {
  console.log('\nPass --lan to make this reachable from a phone.');
}
console.log('\nUseful paths:');
console.log('  /fixtures/heavy-compositor/        the ladder, l0 to l4');
console.log('  /fixtures/light/                   known-good control');
console.log('  /fixtures/heavy-mainthread/        known-bad control');
console.log('\nCtrl-C to stop.');

process.on('SIGINT', async () => {
  await server.close();
  process.exit(0);
});
