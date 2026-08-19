#!/usr/bin/env node
// Dependency-free mock of the CRM contract endpoint (contracts/contact.v1.ts).
// Lets anyone run the app in remote mode before a real backend exists:
//
//   node scripts/mock-contacts-server.mjs            # serves fixture on :8090
//   MOCK_PORT=9000 node scripts/...                  # custom port
//   MOCK_BEARER=secret node scripts/...              # require Authorization: Bearer secret
//   MOCK_FAIL=1 node scripts/...                     # respond 500 (exercise the app's error state)
//
// Then: EXPO_PUBLIC_DATA_PROVIDER=remote EXPO_PUBLIC_CONTACTS_URL=http://localhost:8090/contacts

import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.MOCK_PORT ?? 8090);
const BEARER = process.env.MOCK_BEARER;
const FAIL = process.env.MOCK_FAIL === '1';

const fixturePath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'contracts', 'fixtures', 'contacts.v1.json');
const fixture = readFileSync(fixturePath, 'utf8');

const server = createServer((req, res) => {
  // Wide-open CORS is intentional here: this is a local dev fixture, not a
  // production pattern — see INTEGRATION.md for production CORS guidance.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204).end();
    return;
  }
  if (req.method !== 'GET' || !['/', '/contacts'].includes(req.url.split('?')[0])) {
    res.writeHead(404, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'not found' }));
    return;
  }
  if (FAIL) {
    res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'simulated failure' }));
    return;
  }
  if (BEARER && req.headers.authorization !== `Bearer ${BEARER}`) {
    res.writeHead(401, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'unauthorized' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' }).end(fixture);
});

server.listen(PORT, () => {
  console.log(`Mock contract endpoint: http://localhost:${PORT}/contacts` + (BEARER ? ' (bearer required)' : '') + (FAIL ? ' [FAIL MODE]' : ''));
});
