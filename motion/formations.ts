/**
 * The shapes the particle swarm takes, one per depth of the stack.
 * Each formation is a list of points (x, y, z, w) in "raw" space; the vertex shader in
 * client/swarm.ts turns raw points into world positions and animates them (formPos).
 * The same data draws the still fallback art at build time, so both paths show the same shapes.
 */

export const FORMATION = {
  scatter: 0,
  logo: 1,
  interface: 2,
  protocol: 3,
  services: 4,
  models: 5,
  system: 6,
  ops: 7,
  record: 8,
} as const;

export type FormationName = keyof typeof FORMATION;
export const FORMATION_COUNT = 9;

/** Formations drawn partly as glyphs (bytes on the wire, opcodes in the chip). */
export const GLYPH_FORMATIONS: ReadonlySet<number> = new Set([FORMATION.protocol, FORMATION.system]);

export const LEDGER_ROWS = 18;
export const LEDGER_COLS = 12;

/** Points of the logotype, in [-1, 1] × [-0.5, 0.5]. Provided by the browser (canvas text sampling). */
export type LogoSampler = (count: number, rand: () => number) => Array<[number, number]>;

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: () => number): number {
  const u = Math.max(1e-6, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

type Writer = (i: number, x: number, y: number, z: number, w: number) => void;

function scatter(n: number, rand: () => number, put: Writer): void {
  for (let i = 0; i < n; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = 1.15 + rand() * 1.5;
    put(i, r * Math.sin(phi) * Math.cos(theta) * 1.3, r * Math.cos(phi) * 0.62, r * Math.sin(phi) * Math.sin(theta) * 0.8, 0);
  }
}

/** Block letters "vbs" for environments without canvas text sampling (tests, build). */
function fallbackLogo(count: number, rand: () => number): Array<[number, number]> {
  const strokes: Array<[number, number, number, number]> = [
    [-0.95, 0.1, -0.72, -0.42], [-0.72, -0.42, -0.5, 0.1],
    [-0.32, 0.45, -0.32, -0.42], [-0.32, -0.42, 0.05, -0.42], [0.05, -0.42, 0.05, 0.02], [0.05, 0.02, -0.32, 0.02],
    [0.95, 0.1, 0.3, 0.1], [0.3, 0.1, 0.3, -0.16], [0.3, -0.16, 0.95, -0.16], [0.95, -0.16, 0.95, -0.42], [0.95, -0.42, 0.3, -0.42],
  ];
  const out: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    const s = strokes[i % strokes.length]!;
    const t = rand();
    out.push([s[0] + (s[2] - s[0]) * t + (rand() - 0.5) * 0.06, s[1] + (s[3] - s[1]) * t + (rand() - 0.5) * 0.06]);
  }
  return out;
}

function logo(n: number, rand: () => number, put: Writer, sampler?: LogoSampler): void {
  const letters = Math.floor(n * 0.86);
  const pts = (sampler ?? fallbackLogo)(letters, rand);
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (i < letters && p) put(i, p[0] * 1.5, p[1] * 1.5, (rand() - 0.5) * 0.24, 0);
    else {
      const a = rand() * Math.PI * 2;
      const r = 1.2 + rand() * 1.4;
      put(i, Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.55, (rand() - 0.5) * 1.6, 1);
    }
  }
}

/** Three floating interface panels, each a frame with a header, text lines, a button and an image block. */
function panels(n: number, rand: () => number, put: Writer): void {
  const W = 1.55, H = 1.0;
  for (let i = 0; i < n; i++) {
    const k = i % 3;
    const cx = -0.45 + k * 0.45, cy = 0.24 - k * 0.24, cz = -k * 0.55;
    const pick = rand();
    let x = 0, y = 0;
    if (pick < 0.34) {
      const t = rand() * 2 * (W + H);
      if (t < W) { x = -W / 2 + t; y = H / 2; }
      else if (t < W + H) { x = W / 2; y = H / 2 - (t - W); }
      else if (t < 2 * W + H) { x = W / 2 - (t - W - H); y = -H / 2; }
      else { x = -W / 2; y = -H / 2 + (t - 2 * W - H); }
    } else if (pick < 0.46) {
      x = -W / 2 + rand() * W; y = H / 2 - 0.02 - rand() * 0.12;
    } else if (pick < 0.78) {
      const line = Math.floor(rand() * 4);
      const len = [0.62, 0.5, 0.56, 0.34][line]!;
      x = -W / 2 + 0.12 + rand() * W * len; y = H / 2 - 0.3 - line * 0.13 + (rand() - 0.5) * 0.02;
    } else if (pick < 0.88) {
      x = -W / 2 + 0.12 + rand() * 0.42; y = -H / 2 + 0.12 + rand() * 0.1;
    } else {
      x = W / 2 - 0.12 - rand() * 0.48; y = H / 2 - 0.28 - rand() * 0.44;
    }
    put(i, cx + x, cy + y, cz + (rand() - 0.5) * 0.02, k);
  }
}

/** A dotted strip along x; the shader twists it about its axis and moves the packets along it. */
function ribbon(n: number, rand: () => number, put: Writer): void {
  const rows = 14;
  const grid = Math.floor(n * 0.76);
  const cols = Math.max(1, Math.floor(grid / rows));
  for (let i = 0; i < n; i++) {
    if (i < cols * rows) {
      const c = i % cols, r = Math.floor(i / cols);
      put(i, -1.6 + ((c + 0.5) / cols) * 3.2, -0.34 + ((r + 0.5) / rows) * 0.68, 0, 0);
    } else {
      put(i, -1.6 + rand() * 3.2, (rand() * 2 - 1) * 0.34, 0.05 + rand() * 0.16, 2);
    }
  }
}

/** A ledger: a table of cells; w is the row index so the shader can scan rows. */
function ledger(n: number, rand: () => number, put: Writer): void {
  const cw = 2.6 / LEDGER_COLS, rh = 3.0 / LEDGER_ROWS;
  for (let i = 0; i < n; i++) {
    const cell = Math.floor(rand() * LEDGER_COLS * LEDGER_ROWS);
    const c = cell % LEDGER_COLS, r = Math.floor(cell / LEDGER_COLS);
    const fill = r === 0 ? 0.9 : 0.35 + 0.5 * ((c * 7 + r * 3) % 5) / 5;
    let lx = (rand() - 0.5) * cw * 0.84, ly = (rand() - 0.5) * rh * 0.6;
    if (rand() > fill) { lx = (rand() < 0.5 ? -0.42 : 0.42) * cw; }
    put(i, (c / (LEDGER_COLS - 1) - 0.5) * 2.6 + lx, (0.5 - r / (LEDGER_ROWS - 1)) * 3.0 + ly, 0, r);
  }
}

/** Four clusters; one point in eight migrates between mirrored clusters (w = 1). */
function clusters(n: number, rand: () => number, put: Writer): void {
  const centres: Array<[number, number, number]> = [[0.9, 0.5, 0.35], [-0.9, 0.42, -0.3], [0.35, -0.62, -0.5], [-0.42, -0.55, 0.55]];
  for (let i = 0; i < n; i++) {
    const c = centres[i % 4]!;
    const s = 0.2 + 0.08 * ((i % 4) / 3);
    put(i, c[0] + gauss(rand) * s, c[1] + gauss(rand) * s * 0.8, c[2] + gauss(rand) * s, rand() < 0.125 ? 1 : 0);
  }
}

/** A die: five stacked planes with grid traces and a core; w is the plane index. */
function die(n: number, rand: () => number, put: Writer): void {
  const S = 2.0;
  for (let i = 0; i < n; i++) {
    const plane = i % 5;
    const z = -0.6 + plane * 0.3;
    const pick = rand();
    let x = 0, y = 0;
    if (pick < 0.5) {
      const lane = Math.floor(rand() * 8);
      const along = (rand() - 0.5) * S;
      const pos = -S / 2 + ((lane + 0.5) / 8) * S;
      if (rand() < 0.5) { x = pos; y = along; } else { x = along; y = pos; }
      if (Math.abs(along) < 0.08 * ((lane % 3) + 1)) { x *= 0.98; }
    } else if (pick < 0.8) {
      const t = rand() * 4 * S;
      const side = Math.floor(t / S), u = (t % S) - S / 2;
      x = side % 2 === 0 ? u : (side === 1 ? S / 2 : -S / 2);
      y = side % 2 === 0 ? (side === 0 ? S / 2 : -S / 2) : u;
    } else {
      x = (rand() - 0.5) * 0.55 * (1 - plane * 0.08); y = (rand() - 0.5) * 0.55 * (1 - plane * 0.08);
    }
    put(i, x, y, z, plane);
  }
}

/** A shipping container with ribbed sides, its crane cable (w = 1) and hook (w = 2). */
function container(n: number, rand: () => number, put: Writer): void {
  const L = 2.4, H = 0.95, D = 0.95;
  for (let i = 0; i < n; i++) {
    const pick = rand();
    if (pick < 0.07) { put(i, 0, rand(), 0, 1); continue; }
    if (pick < 0.1) {
      const a = rand() * Math.PI * 1.5;
      put(i, Math.cos(a) * 0.09, 0, 0.02 + Math.sin(a) * 0.09, 2);
      continue;
    }
    const face = rand();
    let x: number, y: number, z: number;
    if (face < 0.62) {
      const rib = Math.round(((rand() - 0.5) * L) / 0.09) * 0.09;
      x = rand() < 0.7 ? rib : (rand() - 0.5) * L;
      y = (rand() - 0.5) * H;
      z = rand() < 0.5 ? -D / 2 : D / 2;
    } else if (face < 0.82) {
      x = (rand() - 0.5) * L; y = rand() < 0.5 ? -H / 2 : H / 2; z = (rand() - 0.5) * D;
    } else {
      x = rand() < 0.5 ? -L / 2 : L / 2; y = (rand() - 0.5) * H; z = (rand() - 0.5) * D;
      if (rand() < 0.45) { y = Math.round(y / 0.12) * 0.12; }
    }
    put(i, x, y, z, 0);
  }
}

/** The contribution calendar: one bar per day, height from the real count; w is the day index. */
function calendar(n: number, rand: () => number, put: Writer, counts: number[]): void {
  const days = Math.max(1, counts.length);
  const max = Math.max(1, ...counts);
  const heights = counts.map((c) => 0.05 + (1.45 * Math.log1p(c)) / Math.log1p(max));
  const weights = heights.map((h) => h + 0.06);
  const total = weights.reduce((a, b) => a + b, 0);
  const cumulative: number[] = [];
  let acc = 0;
  for (const w of weights) { acc += w / total; cumulative.push(acc); }
  for (let i = 0; i < n; i++) {
    const u = (i + rand()) / n;
    let d = 0;
    let lo = 0, hi = days - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cumulative[mid]! < u) lo = mid + 1; else hi = mid; }
    d = lo;
    const week = Math.floor(d / 7), dow = d % 7;
    put(i, week + (rand() - 0.5) * 0.5, dow + (rand() - 0.5) * 0.5, rand() * (heights[d] ?? 0.05), d);
  }
}

export interface FormationOptions {
  logo?: LogoSampler;
  /** Contributions per day, oldest first (from src/data/github.json). */
  calendar: number[];
  seed?: number;
}

/** All formations for `side × side` points, packed as RGBA rows: formation f occupies rows f·side … f·side+side-1. */
export function buildFormations(side: number, options: FormationOptions): Float32Array {
  const n = side * side;
  const data = new Float32Array(n * 4 * FORMATION_COUNT);
  const makers: Array<(n: number, rand: () => number, put: Writer) => void> = [
    scatter,
    (count, rand, put) => logo(count, rand, put, options.logo),
    panels,
    ribbon,
    ledger,
    clusters,
    die,
    container,
    (count, rand, put) => calendar(count, rand, put, options.calendar),
  ];
  makers.forEach((make, f) => {
    const rand = rng((options.seed ?? 7) * 101 + f * 7919);
    const base = f * n * 4;
    make(n, rand, (i, x, y, z, w) => {
      const o = base + i * 4;
      data[o] = x; data[o + 1] = y; data[o + 2] = z; data[o + 3] = w;
    });
  });
  return data;
}

/** Weeks spanned by the calendar, used by the shader to lay bars out across x. */
export function calendarWeeks(counts: number[]): number {
  return Math.max(2, Math.ceil(counts.length / 7));
}
