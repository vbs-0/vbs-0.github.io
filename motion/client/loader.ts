/**
 * The opening: a field of glyphs boots, counts to 100 with the real page readiness, then condenses
 * onto the hero's text block and hands over to the hero decode, so the loader's pieces become the hero.
 */
const RAMP = ' .·:-=+*#%@';

export interface LoaderRun {
  /** Resolves when the field has condensed and the hero should decode in. */
  handoff: Promise<void>;
  /** Resolves when the overlay is gone. */
  done: Promise<void>;
  skip(): void;
}

export function runLoader(root: HTMLElement, target: () => DOMRect, ready: Promise<unknown>, ink: string): LoaderRun {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-loader-canvas]')!;
  const count = root.querySelector<HTMLElement>('[data-loader-count]')!;
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  const cw = W < 700 ? 9 : 10, ch = W < 700 ? 15 : 16;
  const cols = Math.ceil(W / cw), rows = Math.ceil(H / ch);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;

  const atlas = document.createElement('canvas');
  atlas.width = Math.round(cw * dpr * RAMP.length);
  atlas.height = Math.round(ch * dpr);
  const a = atlas.getContext('2d')!;
  a.scale(dpr, dpr);
  a.fillStyle = ink;
  a.font = `500 ${ch - 3}px "Monaspace Neon", ui-monospace, monospace`;
  a.textBaseline = 'middle';
  a.textAlign = 'center';
  [...RAMP].forEach((g, i) => a.fillText(g, i * cw + cw / 2, ch / 2 + 1));

  const phase = new Float32Array(cols * rows).map(() => Math.random() * Math.PI * 2);
  const start = performance.now();
  let isReady = false;
  void ready.then(() => { isReady = true; });
  let shown = 0;
  let condense = -1;
  let skipped = false;
  let raf = 0;
  let last = 0;
  let resolveHandoff!: () => void;
  let resolveDone!: () => void;
  const handoff = new Promise<void>((r) => (resolveHandoff = r));
  const done = new Promise<void>((r) => (resolveDone = r));
  const box = target();
  const bx = (box.left + box.width / 2) / cw, by = (box.top + box.height / 2) / ch;
  const rx = Math.max(4, box.width / cw / 2), ry = Math.max(3, box.height / ch / 2);

  const finish = () => {
    cancelAnimationFrame(raf);
    resolveHandoff();
    root.dataset.state = 'out';
    window.setTimeout(() => { root.dataset.state = 'gone'; resolveDone(); }, skipped ? 160 : 420);
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 32) return;
    last = now;
    const t = (now - start) / 1000;
    const goal = skipped ? 1 : Math.min(isReady ? 1 : 0.86, t / 1.05);
    shown += (goal - shown) * 0.22;
    if (goal >= 1 && shown > 0.985) shown = 1;
    count.textContent = String(Math.round(shown * 100));
    if (shown >= 1 && condense < 0) condense = now;
    const c = condense < 0 ? 0 : Math.min(1, (now - condense) / 520);
    const sweep = Math.min(1, t / 0.7);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = cols / 2, cy = rows / 2, maxD = Math.hypot(cx, cy);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const k = y * cols + x;
        const d = Math.hypot(x - cx, (y - cy) * 1.6) / maxD;
        if (d > sweep * 1.15) continue;
        let v = 0.5 + 0.5 * Math.sin(x * 0.11 + t * 2.4 + phase[k]! * 0.25) * Math.cos(y * 0.17 - t * 1.7);
        v = v * 0.75 + 0.25 * (0.5 + 0.5 * Math.sin(phase[k]! + t * 3));
        if (c > 0) {
          const inside = Math.hypot((x - bx) / rx, (y - by) / ry);
          v = inside < 1 ? v * (1 - c) + c * 0.92 : v * Math.max(0, 1 - c * 1.6 * Math.min(1, inside / 2));
        }
        const g = Math.min(RAMP.length - 1, Math.floor(v * (RAMP.length - 0.01)));
        if (g <= 0) continue;
        ctx.drawImage(atlas, g * cw * dpr, 0, cw * dpr, ch * dpr, x * cw * dpr, y * ch * dpr, cw * dpr, ch * dpr);
      }
    }
    if (c >= 1) finish();
  };
  raf = requestAnimationFrame(frame);

  return {
    handoff,
    done,
    skip() {
      if (skipped) return;
      skipped = true;
      shown = 1;
      condense = performance.now() - 520;
    },
  };
}
