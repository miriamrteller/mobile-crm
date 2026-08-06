#!/usr/bin/env node
// Stages the freshly-built dist/ into the miriamrteller.com site worker and
// deploys it. Machine-specific by design (prototype): the site repo and the
// authenticated wrangler login live on this machine only.
// Usage: npm run deploy:crm   (runs expo export first — see package.json)

import { cpSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(projectRoot, 'dist');
const SITE_DIR = 'C:/Users/Reuven/Downloads/miriamrteller-site';
const target = path.join(SITE_DIR, 'public', 'crm');

if (!existsSync(dist)) {
  console.error('dist/ not found — run `npx expo export --platform web` first (or use `npm run deploy:crm`).');
  process.exit(1);
}
if (!existsSync(path.join(SITE_DIR, 'wrangler.jsonc'))) {
  console.error(`Site repo not found at ${SITE_DIR} — update SITE_DIR in scripts/deploy-crm.mjs.`);
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
cpSync(dist, target, { recursive: true });
console.log(`Staged dist/ -> ${target}`);

const result = spawnSync('npx', ['wrangler', 'deploy'], { cwd: SITE_DIR, stdio: 'inherit', shell: true });
process.exit(result.status ?? 1);
