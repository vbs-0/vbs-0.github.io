#!/usr/bin/env node
/**
 * First-screen JavaScript budget for the Descent build: the module scripts index.html loads before
 * anything is imported on demand. Fails above 150 KB compressed (gzip, as a lower bound for what
 * GitHub Pages serves).
 *   node scripts/motion-budget.mjs [dist-motion]
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = process.argv[2] ?? 'dist-motion';
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entries = [...html.matchAll(/<script type="module"[^>]*src="([^"]+)"/g), ...html.matchAll(/<link rel="modulepreload"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
let total = 0;
for (const src of new Set(entries)) {
  const size = gzipSync(readFileSync(join(dist, src.replace(/^\//, '')))).length;
  total += size;
  console.log(`${(size / 1024).toFixed(1).padStart(7)} KB  ${src}`);
}
const limit = 150 * 1024;
console.log(`${(total / 1024).toFixed(1).padStart(7)} KB  first-screen JavaScript (limit ${limit / 1024} KB)`);
if (total > limit) { console.error('Over budget.'); process.exit(1); }
