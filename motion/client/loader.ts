/**
 * The opening: a seam is sewn across the sheet, stitch by stitch, while the page gets ready.
 * When the last stitch lands, the thread's line becomes the seam under the header and the hero
 * is already printed behind it, so nothing cuts.
 */
const STITCHES = 46;

export interface LoaderRun {
  handoff: Promise<void>;
  done: Promise<void>;
  skip(): void;
}

export function runLoader(root: HTMLElement, ready: Promise<unknown>, ink: string): LoaderRun {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-loader-canvas]')!;
  const count = root.querySelector<HTMLElement>('[data-loader-count]')!;
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.scale(dpr, dpr);

  let isReady = false;
  void ready.then(() => { isReady = true; });
  const start = performance.now();
  let shown = 0;
  let skipped = false;
  let raf = 0;
  let last = 0;
  let resolveHandoff!: () => void;
  let resolveDone!: () => void;
  const handoff = new Promise<void>((r) => (resolveHandoff = r));
  const done = new Promise<void>((r) => (resolveDone = r));

  const finish = () => {
    cancelAnimationFrame(raf);
    resolveHandoff();
    root.dataset.state = 'out';
    window.setTimeout(() => { root.dataset.state = 'gone'; resolveDone(); }, skipped ? 160 : 420);
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 28) return;
    last = now;
    const t = (now - start) / 1000;
    const goal = skipped ? 1 : Math.min(isReady ? 1 : 0.9, t / 1.15);
    shown += (goal - shown) * 0.2;
    if (goal >= 1 && shown > 0.99) shown = 1;
    count.textContent = String(Math.round(shown * 100));
    const y = H * 0.5;
    ctx.clearRect(0, 0, W, H);
    // the seam: a line with a slight sag, sewn from the left
    const upto = shown * STITCHES;
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 12]);
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const x = (W * i) / 120;
      const yy = y + Math.sin((i / 120) * Math.PI) * 16;
      i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    for (let s = 0; s < Math.min(STITCHES, Math.ceil(upto)); s++) {
      const a = s / STITCHES, b = (s + 0.62) / STITCHES;
      const p = (k: number): [number, number] => [W * k, y + Math.sin(k * Math.PI) * 16];
      const [x1, y1] = p(a); const [x2, y2] = p(b);
      const grow = Math.min(1, (upto - s) / 0.62);
      ctx.strokeStyle = '#b98f6a';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 5);
      ctx.lineTo(x1 + (x2 - x1) * grow, y1 - 5 + (y2 - y1) * grow);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(x1, y1 + 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (shown >= 1) finish();
  };
  raf = requestAnimationFrame(frame);

  return {
    handoff,
    done,
    skip() { if (!skipped) { skipped = true; shown = 1; } },
  };
}
