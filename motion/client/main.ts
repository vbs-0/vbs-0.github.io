import { gsap } from 'gsap';
import Lenis from 'lenis';
import { seamPalette } from '../../src/styles/palettes';
import { runLoader } from './loader';

const root = document.documentElement;
const reduced = root.classList.contains('rm');
const systemReduced = root.classList.contains('rm-sys');
const noGl = root.classList.contains('nogl');
const fine = matchMedia('(pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)];

const main = $('#main')!;
const bar = $('[data-bar]')!;
const heroCopy = $('.hero-copy')!;
const pauseButton = $<HTMLButtonElement>('[data-pause]')!;
const motionToggle = $<HTMLButtonElement>('[data-motion-toggle]');
const sections = $$<HTMLElement>('main > section');
const calendar: Array<[string, number]> = JSON.parse($('#calendar-data')?.textContent ?? '[]');
const dayNow = $('[data-day-now]');
const depthName = $('[data-depth-name]')!;
const depthLine = $('[data-depth-line]')!;
const threadLine = $('[data-thread-line]');

const NAMES: Record<string, [string, string]> = {
  top: ['Surface', 'Software Engineer · AI/ML'],
  record: ['Back on the surface', 'The record'],
  work: ['Index', 'Every project'],
  contact: ['Contact', 'Say hello'],
};

interface Sec { el: HTMLElement; id: string; top: number; bottom: number; tone: number; depth: number; name: string; line: string }
let secs: Sec[] = [];
let paused = root.classList.contains('paused');
let current = '';
let lastDay = -1;
let diorama: { point(x: number, y: number): void; setActive(on: boolean): void; setProgress(p: number): void } | null = null;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function measure(): void {
  const y = scrollY;
  secs = sections.map((el) => {
    const r = el.getBoundingClientRect();
    return {
      el, id: el.id, top: r.top + y, bottom: r.bottom + y,
      tone: el.dataset.tone === 'dark' ? 1 : 0,
      depth: Number(el.dataset.depth ?? 0),
      name: el.querySelector('.stitch-label span:last-child')?.textContent ?? '',
      line: el.querySelector('.sheet-title')?.textContent ?? '',
    };
  });
  update();
}

function update(): void {
  if (!secs.length) return;
  const y = scrollY, vh = innerHeight;
  const atBar = secs.find((s) => y + 40 < s.bottom) ?? secs[secs.length - 1]!;
  if (bar.dataset.tone !== String(atBar.tone)) bar.dataset.tone = String(atBar.tone);

  const progress = clamp((y + vh * 0.45) / Math.max(1, document.documentElement.scrollHeight - vh));
  root.style.setProperty('--sew', (progress * 1000).toFixed(1));

  const centre = y + vh * 0.5;
  let s = secs.find((x) => centre < x.bottom);
  if (!s) s = secs[secs.length - 1]!;
  if (current !== s.id) {
    current = s.id;
    const named = NAMES[s.id];
    depthName.textContent = named?.[0] ?? (s.depth >= 1 && s.depth <= 6 ? s.name : 'Surface');
    depthLine.textContent = named?.[1] ?? s.line;
  }

  if (s.id === 'record' && calendar.length) {
    const local = clamp((centre - s.top - vh * 0.1) / Math.max(1, (s.bottom - s.top) * 0.75));
    const day = Math.round(local * (calendar.length - 1));
    if (day !== lastDay && dayNow) {
      const d = calendar[day];
      if (d) {
        const running = calendar.slice(0, day + 1).reduce((a, x) => a + x[1], 0);
        dayNow.textContent = `Day ${day + 1} of ${calendar.length} · ${new Date(`${d[0]}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })} · ${d[1]} on the day · ${running} so far`;
      }
      lastDay = day;
    }
  }
  reels.forEach((r) => r.inView && r.render());
  diorama?.setProgress(heroProgress());
}

// ---------------------------------------------------------------- headings and reveals
function split(el: HTMLElement): void {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  let i = 0;
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      for (const part of (node.textContent ?? '').split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(part); continue; }
        const w = document.createElement('span');
        w.className = 'w';
        const inner = document.createElement('span');
        inner.className = 'wi';
        inner.style.setProperty('--i', String(i++));
        inner.textContent = part;
        w.append(inner);
        frag.append(w);
      }
      node.parentNode?.replaceChild(frag, node);
    } else node.childNodes.forEach(walk);
  };
  [...el.childNodes].forEach(walk);
}

const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

if (!reduced) $$('[data-split]').forEach((el) => { split(el); seen.observe(el); });
$$('.lead, .skills, .worknote, .card, .also, .record-grid > div, .index-list li, .contact-links li, .days, .days-now, .contact-mail, .diagram-frame, .cloth').forEach((el, k) => {
  el.classList.add('reveal');
  el.style.setProperty('--k', String(k % 6));
  seen.observe(el);
});

// ---------------------------------------------------------------- reels
interface Reel { el: HTMLElement; frames: HTMLElement[]; t: number; hold: number; inView: boolean; render(): void; tick(dt: number): void }
const reels: Reel[] = $$('[data-reel]').map((el) => {
  const frames = $$<HTMLElement>('.reel-frame', el);
  const scrub = $<HTMLInputElement>('[data-reel-scrub]', el);
  const caption = $('[data-reel-caption]', el);
  const index = $('[data-reel-index]', el);
  let shown = -1;
  const reel: Reel = {
    el, frames, t: 0, hold: 0, inView: false,
    render() {
      const n = frames.length;
      frames.forEach((f, i) => {
        let d = reel.t - i;
        if (n > 2) d = ((d + n / 2) % n + n) % n - n / 2;
        const o = clamp(1 - Math.abs(d) * 1.15);
        f.style.opacity = String(o);
        f.style.transform = `translate3d(${(-d * 6).toFixed(2)}%, 0, 0) scale(${(1.03 - Math.abs(d) * 0.03).toFixed(4)})`;
        f.style.zIndex = String(Math.round(o * 10));
      });
      const near = Math.round(reel.t) % n;
      if (near !== shown) {
        shown = near;
        if (caption) caption.textContent = frames[near]?.dataset.caption ?? '';
        if (index) index.textContent = String(near + 1);
      }
      if (scrub && document.activeElement !== scrub) scrub.value = String(Math.round((reel.t % Math.max(1, n - 1 || 1)) * 100));
    },
    tick(dt) {
      if (frames.length < 2 || paused || reduced) return;
      if (reel.hold > 0) { reel.hold -= dt; return; }
      reel.t = (reel.t + dt * 0.26) % frames.length;
      reel.render();
    },
  };
  if (frames.length > 1) el.classList.add('is-live');
  scrub?.addEventListener('input', () => { reel.t = Number(scrub.value) / 100; reel.hold = 5; reel.render(); });
  reel.render();
  return reel;
});
const reelSeen = new IntersectionObserver((entries) => {
  for (const e of entries) { const r = reels.find((x) => x.el === e.target); if (r) r.inView = e.isIntersecting; }
});
reels.forEach((r) => reelSeen.observe(r.el));

// ---------------------------------------------------------------- pointer niceties and pause
if (fine && !reduced) {
  for (const el of $$('[data-magnetic]')) {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x(((e.clientX - r.left) / r.width - 0.5) * 10);
      y(((e.clientY - r.top) / r.height - 0.5) * 8);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  }
}

function setPaused(on: boolean): void {
  paused = on;
  root.classList.toggle('paused', on);
  pauseButton.setAttribute('aria-pressed', String(on));
  try { sessionStorage.setItem('vbs-seam-paused', on ? '1' : '0'); } catch { /* storage may be blocked */ }
  diorama?.setActive(!on);
}
pauseButton.addEventListener('click', () => setPaused(!paused));
if (motionToggle && systemReduced) {
  motionToggle.hidden = false;
  motionToggle.setAttribute('aria-pressed', String(!reduced));
  motionToggle.addEventListener('click', () => {
    try {
      if (reduced) localStorage.setItem('vbs-motion', 'full'); else localStorage.removeItem('vbs-motion');
      sessionStorage.removeItem('vbs-seam-intro');
    } catch { /* storage may be blocked */ }
    location.reload();
  });
}
setPaused(paused);

// ---------------------------------------------------------------- scrolling
let lenis: Lenis | null = null;
if (!reduced && fine) {
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', update);
} else addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });

let lastT = performance.now();
const loop = (now: number) => {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  lenis?.raf(now);
  for (const r of reels) if (r.inView) r.tick(dt);
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);

document.addEventListener('click', (e) => {
  const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
  if (!target) return;
  e.preventDefault();
  history.pushState(null, '', a.hash);
  const focus = () => {
    const el = target.matches('section, article') ? (target.querySelector<HTMLElement>('h1, h2, h3') ?? target) : target;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
  if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.2, onComplete: focus });
  else { target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); focus(); }
});

const popupEl = $('.popup');
popupEl?.addEventListener('pointermove', (e) => {
  if (!diorama || e.pointerType === 'touch') return;
  const r = popupEl.getBoundingClientRect();
  diorama.point((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
}, { passive: true });

// ---------------------------------------------------------------- the cloth, after first paint
async function bootDiorama(): Promise<void> {
  if (noGl) return;
  const canvas = $<HTMLCanvasElement>('[data-diorama]')!;
  try {
    await document.fonts.ready;
    const { createDiorama } = await import('./diorama');
    diorama = createDiorama(canvas, {
      maxDpr: innerWidth < 700 ? 1.25 : 1.7,
      onLost: () => root.classList.remove('gl'),
      onRestored: () => root.classList.add('gl'),
      onFirstFrame: () => { root.classList.add('gl'); diorama?.setProgress(heroProgress()); },
    });
    diorama.setActive(!paused);
    diorama.setProgress(heroProgress());
  } catch (err) {
    console.warn('The diorama is unavailable; showing the printed sheet.', err);
    diorama = null;
  }
}

/** 0 while the hero fills the screen, 1 once it has scrolled most of the way out: the cards stand up. */
function heroProgress(): number {
  const hero = $('#top');
  if (!hero) return 1;
  const r = hero.getBoundingClientRect();
  return Math.min(1, Math.max(0, (innerHeight * 0.12 - r.top) / (innerHeight * 0.55)));
}

// ---------------------------------------------------------------- boot
function afterIntro(): void {
  try { sessionStorage.setItem('vbs-seam-intro', '1'); } catch { /* storage may be blocked */ }
  measure();
}

const ro = new ResizeObserver(() => measure());
ro.observe(main);
addEventListener('resize', () => measure(), { passive: true });

if (root.classList.contains('intro')) {
  const loaderEl = $('[data-loader]')!;
  const skipButton = $<HTMLButtonElement>('[data-loader-skip]')!;
  const ready = Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r(0) : addEventListener('load', r, { once: true })))]);
  const run = runLoader(loaderEl, ready, seamPalette.ink);
  const skip = () => run.skip();
  skipButton.addEventListener('click', skip);
  addEventListener('keydown', skip, { once: true });
  addEventListener('wheel', skip, { once: true, passive: true });
  addEventListener('touchstart', skip, { once: true, passive: true });
  void run.handoff.then(() => {
    root.classList.remove('intro');
    heroCopy.classList.add('in');
    window.setTimeout(() => void bootDiorama(), 40);
  });
  void run.done.then(afterIntro);
} else {
  heroCopy.classList.add('in');
  afterIntro();
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  const start = () => void bootDiorama();
  if (document.readyState === 'complete') idle ? idle(start, { timeout: 600 }) : setTimeout(start, 120);
  else addEventListener('load', () => (idle ? idle(start, { timeout: 600 }) : setTimeout(start, 120)), { once: true });
}
measure();
