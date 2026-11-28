#!/usr/bin/env node
/**
 * Generates the material textures for the cloth-and-paper build: cotton weave and paper grain.
 * Deterministic (seeded), no external assets. Written to motion/.media/tex/.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const out = process.argv[2] ?? 'motion/.media/tex';
mkdirSync(out, { recursive: true });

function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Cotton: warp and weft threads with slub variation, soft shadow in the gaps, faint fibre noise.
function cloth(size) {
  const rand = seeded(11);
  const px = Buffer.alloc(size * size * 3);
  const period = size / 128;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const wx = (x % period) / period, wy = (y % period) / period;
      const warp = Math.sin(wx * Math.PI);          // thread running vertically
      const weft = Math.sin(wy * Math.PI);          // thread running horizontally
      const over = ((Math.floor(x / period) + Math.floor(y / period)) % 2) === 0 ? warp : weft;
      const slub = 0.035 * Math.sin(y * 0.021 + Math.sin(x * 0.013) * 2) + 0.025 * Math.sin(x * 0.017);
      const shade = 0.84 + 0.13 * Math.pow(over, 0.8) + slub * 0.5;
      const fibre = (rand() - 0.5) * 0.06;
      const v = Math.max(0, Math.min(1, shade + fibre));
      const i = (y * size + x) * 3;
      px[i] = Math.round(244 * v + 10);
      px[i + 1] = Math.round(236 * v + 9);
      px[i + 2] = Math.round(220 * v + 8);
    }
  }
  return sharp(px, { raw: { width: size, height: size, channels: 3 } }).png({ palette: false, compressionLevel: 9 });
}

// Paper: warm unbleached sheet, low-frequency mottling, fine grain and a few darker fibres.
function paper(size) {
  const rand = seeded(29);
  const px = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const mottle = 0.5 + 0.5 * Math.sin(x * 0.013 + Math.sin(y * 0.017) * 2.1) * Math.cos(y * 0.011);
      const grain = (rand() - 0.5) * 0.05;
      const fibre = rand() > 0.9975 ? -0.12 : 0;
      const v = 0.965 + (mottle - 0.5) * 0.035 + grain + fibre;
      const i = (y * size + x) * 3;
      px[i] = Math.round(239 * v);
      px[i + 1] = Math.round(231 * v);
      px[i + 2] = Math.round(215 * v);
    }
  }
  return sharp(px, { raw: { width: size, height: size, channels: 3 } }).png({ palette: false, compressionLevel: 9 });
}

for (const [name, image] of [['cloth', cloth(512)], ['paper', paper(512)]]) {
  const buf = await image.toBuffer();
  writeFileSync(`${out}/${name}.png`, buf);
  console.log(`${name}.png ${(buf.length / 1024).toFixed(0)} KB`);
}
