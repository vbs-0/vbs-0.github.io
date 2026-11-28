import { createAsciiReveal } from 'ascii-reveal/core';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { descentPalette } from '../../src/styles/palettes';
import { FORMATION } from '../formations';
import { runLoader } from './loader';
import type { Swarm } from './swarm';

const root = document.documentElement;
/** Calm mode: the system asks for reduced motion and the visitor has not opted in to full motion. */
const reduced = root.classList.contains('rm');
const systemReduced = root.classList.contains('rm-sys');
const noGl = root.classList.contains('nogl');
const fine = matchMedia('(pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)];

const main = $('#main')!;
const bar = $('[data-bar]')!;
const heroCopy = $('[data-hero]')!;
const pauseButton = $<HTMLButtonElement>('[data-pause]')!;
const motionToggle = $<HTMLButtonElement>('[data-motion-toggle]');
const sectionEls = $$<HTMLElement>('main > section');
const calendar: Array<[string, number]> = JSON.parse($('#calendar-data')?.textContent ?? '[]');
const dayNow = $('[data-day-now]');
const depthName = $('[data-depth-name]')!;
const depthLine = $('[data-depth-line]')!;
const gaugeLinks = $$<HTMLAnchorElement>('[data-gauge]');
const gaugeMarker = $('[data-gauge-marker]');

const NAMES: Record<string, [string, string]> = {
  top: ['Surface', 'Software Engineer · AI/ML'],
  record: ['Back on the surface', 'The record'],
  work: ['Index', 'Every project'],
  contact: ['Contact', 'Say hello'],
};

interface Sec { el: HTMLElement; id: string; top: number; bottom: number; formation: number; tone: number; bg: string; depth: number; space: number; name: string; line: string }
let secs: Sec[] = [];
let swarm: Swarm | null = null;
let arrive = noGl || reduced ? 1 : 0;
let paused = root.classList.contains('paused');
let current = '';
let lastDay = -1;

function measure(): void {
  const y = scrollY;
  secs = sectionEls.map((el) => {
    const r = el.getBoundingClientRect();
    return {
      el, id: el.id, top: r.top + y, bottom: r.bottom + y,
      formation: Number(el.dataset.formation ?? FORMATION.scatter),
      tone: el.dataset.tone === 'dark' ? 1 : 0,
      bg: getComputedStyle(el).getPropertyValue('--bg').trim() || descentPalette.surface,
      depth: Number(el.dataset.depth ?? 0),
      space: el.querySelector<HTMLElement>('.stage-space')?.offsetHeight ?? 0,
      name: el.querySelector('.layer-name')?.textContent ?? '',
      line: el.querySelector('.layer-title [data-split]')?.textContent ?? '',
    };
  });
  const stops: string[] = [];
  const blend = 130;
  secs.forEach((s, i) => {
    const start = i === 0 ? 0 : s.top + blend;
    const end = i === secs.length - 1 ? s.bottom : s.bottom - blend;
    stops.push(`${s.bg} ${Math.round(start)}px`, `${s.bg} ${Math.round(Math.max(start, end))}px`);
  });
  document.body.style.backgroundImage = `linear-gradient(180deg, ${stops.join(', ')})`;
  document.body.style.backgroundSize = `100% ${Math.ceil(document.documentElement.scrollHeight)}px`;
  update();
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function update(): void {
  if (!secs.length) return;
  const y = scrollY, vh = innerHeight, centre = y + vh * 0.5;
  let i = secs.findIndex((s) => centre < s.bottom);
  if (i < 0) i = secs.length - 1;
  const s = secs[i]!;
  const next = secs[i + 1];
  const prev = secs[i - 1];

  let formA = s.formation, formB = s.formation, mix = 0;
  if (next && centre > s.bottom - vh * 0.45) { formA = s.formation; formB = next.formation; mix = smooth(s.bottom - vh * 0.45, s.bottom + vh * 0.2, centre); }
  else if (prev && centre < s.top + vh * 0.2) { formA = prev.formation; formB = s.formation; mix = smooth(s.top - vh * 0.45, s.top + vh * 0.2, centre); }
  if (s.id === 'top' && arrive < 1 && mix === 0) { formA = FORMATION.scatter; formB = FORMATION.logo; mix = arrive; }
  let fade = 1;
  if (reduced && formA !== formB) {
    // Calm mode: no particles travelling across the screen; the next shape fades in where the last one was.
    fade = Math.abs(2 * mix - 1);
    formA = formB = mix < 0.5 ? formA : formB;
    mix = 0;
  }

  let tone = s.tone;
  if (next && centre > s.bottom - 160) tone = s.tone + (next.tone - s.tone) * smooth(s.bottom - 160, s.bottom + 160, centre);
  else if (prev && centre < s.top + 160) tone = prev.tone + (s.tone - prev.tone) * smooth(s.top - 160, s.top + 160, centre);

  const local = clamp((centre - s.top) / Math.max(1, s.bottom - s.top));
  const lift = s.id === 'ops' ? smooth(0.3, 0.92, local) : s.id === 'record' || s.id === 'work' || s.id === 'contact' ? 1 : 0;
  let day = lastDay;
  if (s.id === 'record' && calendar.length) {
    day = Math.round(clamp((centre - s.top - vh * 0.1) / Math.max(1, (s.bottom - s.top) * 0.8)) * (calendar.length - 1));
    if (day !== lastDay && dayNow) {
      const d = calendar[day];
      if (d) {
        const runningTotal = calendar.slice(0, day + 1).reduce((a, x) => a + x[1], 0);
        dayNow.textContent = `Day ${day + 1} of ${calendar.length} · ${new Date(`${d[0]}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })} · ${d[1]} on the day · ${runningTotal} so far`;
      }
    }
  }
  lastDay = day;

  let alpha = 1;
  if (innerWidth < 900 && s.space) {
    const spaceBottom = s.top + s.space;
    alpha = 0.28 + 0.72 * clamp((spaceBottom - y) / (vh * 0.5));
  } else if (s.id === 'work') alpha = 0.32;
  swarm?.set({ formA, formB, mix, tone, lift, day: Math.max(0, day), alpha: alpha * fade });

  const atBar = secs.find((x) => y + 36 < x.bottom) ?? s;
  if (bar.dataset.tone !== String(atBar.tone)) bar.dataset.tone = String(atBar.tone);
  if (current !== s.id) {
    current = s.id;
    const named = NAMES[s.id];
    depthName.textContent = named?.[0] ?? s.name;
    depthLine.textContent = named?.[1] ?? s.line;
    gaugeLinks.forEach((a) => (a.dataset.gauge === String(s.depth) && s.depth >= 1 && s.depth <= 6 ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  }
  if (gaugeMarker) {
    const depth = s.depth >= 1 && s.depth <= 6 ? s.depth - 1 + local : s.id === 'top' ? -0.5 : 6;
    gaugeMarker.style.transform = `translateY(${(clamp(depth, -0.5, 6) * 100) / 6}cqh)`;
  }
  reels.forEach((r) => r.inView && r.render());
}

// ---------------------------------------------------------------- headings and reveals
function split(el: HTMLElement): void {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  let i = 0;
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = (node.textContent ?? '').split(/(\s+)/);
      const frag = document.createDocumentFragment();
      for (const part of parts) {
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
}, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

if (!reduced) $$('[data-split]').forEach((el) => { split(el); seen.observe(el); });
{
  $$('.layer-body, .skills, .worknote, .card, .also, .record-grid > div, .index-list li, .contact-links li, .days, .days-now, .contact-mail').forEach((el, k) => {
    el.classList.add('reveal');
    el.style.setProperty('--k', String(k % 6));
    seen.observe(el);
  });
}

// ---------------------------------------------------------------- reels: every frame is a function of t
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
        f.style.transform = `translate3d(${(-d * 7).toFixed(2)}%, 0, 0) scale(${(1.035 - Math.abs(d) * 0.035).toFixed(4)})`;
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
      reel.t = (reel.t + dt * 0.28) % frames.length;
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

// ---------------------------------------------------------------- marquee, magnetic, pause
const marqueeTrack = $('[data-marquee]');
const marquee = marqueeTrack && !reduced
  ? marqueeTrack.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }], { duration: 42000, iterations: Infinity })
  : null;

if (fine && !reduced) {
  for (const el of $$('[data-magnetic]')) {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x(((e.clientX - r.left) / r.width - 0.5) * 16);
      y(((e.clientY - r.top) / r.height - 0.5) * 12);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  }
}

function setPaused(on: boolean): void {
  paused = on;
  root.classList.toggle('paused', on);
  pauseButton.setAttribute('aria-pressed', String(on));
  try { sessionStorage.setItem('vbs-descent-paused', on ? '1' : '0'); } catch { /* storage may be blocked */ }
  if (marquee) on ? marquee.pause() : marquee.play();
  swarm?.setActive(!on);
}
pauseButton.addEventListener('click', () => setPaused(!paused));
if (motionToggle && systemReduced) {
  motionToggle.hidden = false;
  motionToggle.setAttribute('aria-pressed', String(!reduced));
  motionToggle.addEventListener('click', () => {
    try {
      if (reduced) localStorage.setItem('vbs-motion', 'full'); else localStorage.removeItem('vbs-motion');
      sessionStorage.removeItem('vbs-descent-intro');
    } catch { /* storage may be blocked */ }
    location.reload();
  });
}
setPaused(paused);

// ---------------------------------------------------------------- scrolling
let lenis: Lenis | null = null;
let lastScroll = scrollY;
if (!reduced && fine) {
  lenis = new Lenis({ lerp: 0.12, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', () => { velocity(); update(); });
} else addEventListener('scroll', () => { velocity(); requestAnimationFrame(update); }, { passive: true });

function velocity(): void {
  const v = scrollY - lastScroll;
  lastScroll = scrollY;
  if (marquee && !paused) marquee.playbackRate = 1 + Math.min(14, Math.abs(v) * 0.6) * Math.sign(v || 1);
}

let lastT = performance.now();
const loop = (now: number) => {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  lenis?.raf(now);
  for (const r of reels) if (r.inView) r.tick(dt);
  if (marquee && !paused && Math.abs(marquee.playbackRate - 1) > 0.01) marquee.playbackRate += (1 - marquee.playbackRate) * Math.min(1, dt * 3);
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
  if (lenis) lenis.scrollTo(target, { offset: -72, duration: 1.2, onComplete: focus });
  else { target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); focus(); }
});

// ---------------------------------------------------------------- pointer → swarm
function pointer(e: PointerEvent, on: boolean): void {
  if (!swarm || paused || reduced) return;

  swarm.pointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, on);
}
addEventListener('pointermove', (e) => pointer(e, e.pointerType === 'mouse' || e.buttons > 0), { passive: true });
addEventListener('pointerdown', (e) => pointer(e, true), { passive: true });
addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && pointer(e, false), { passive: true });
document.addEventListener('pointerleave', (e) => pointer(e as PointerEvent, false));

// ---------------------------------------------------------------- the swarm, after first paint
async function bootSwarm(): Promise<void> {
  if (noGl) return;
  const canvas = $<HTMLCanvasElement>('[data-swarm]')!;
  try {
    const { createSwarm, sampleLogo } = await import('./swarm');
    await document.fonts.ready;
    const small = innerWidth < 700 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    swarm = createSwarm(canvas, {
      side: small ? 88 : 120,
      calendar: calendar.map((d) => d[1]),
      logo: sampleLogo,
      maxDpr: small ? 1.25 : 1.6,
      timeScale: reduced ? 0.3 : 1,
      onLost: () => root.classList.remove('gl'),
      onRestored: () => root.classList.add('gl'),
      onFirstFrame: () => {
        root.classList.add('gl');
        gsap.to({ v: 0 }, { v: 1, duration: 1.8, ease: 'power3.out', onUpdate() { arrive = this.targets()[0].v; update(); } });
      },
    });
    swarm.setActive(!paused);
    if (reduced) swarm.set({ flow: 0 });
    update();
  } catch (err) {
    console.warn('The particle scene is unavailable; showing the still art.', err);
    swarm = null;
  }
}

// ---------------------------------------------------------------- boot
const heroReveal = reduced ? null : createAsciiReveal(heroCopy, { preset: 'decode', duration: 'cinematic', origin: 'center', lazy: false });
const metrics = reduced ? null : createAsciiReveal(main, { preset: 'terminal', selector: '[data-decode]', lazy: true });

function afterIntro(): void {
  try { sessionStorage.setItem('vbs-descent-intro', '1'); } catch { /* storage may be blocked */ }
  void metrics?.reveal();
  measure();
}

const ro = new ResizeObserver(() => measure());
ro.observe(main);
addEventListener('resize', () => measure(), { passive: true });

if (root.classList.contains('intro')) {
  const loaderEl = $('[data-loader]')!;
  const skipButton = $<HTMLButtonElement>('[data-loader-skip]')!;
  void heroReveal?.hide({ instant: true });
  const ready = Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r(0) : addEventListener('load', r, { once: true })))]);
  const run = runLoader(loaderEl, () => heroCopy.getBoundingClientRect(), ready, descentPalette.ink);
  const skip = () => run.skip();
  skipButton.addEventListener('click', skip);
  addEventListener('keydown', skip, { once: true });
  addEventListener('wheel', skip, { once: true, passive: true });
  addEventListener('touchstart', skip, { once: true, passive: true });
  void run.handoff.then(() => {
    root.classList.remove('intro');
    void heroReveal?.reveal();
    window.setTimeout(() => void bootSwarm(), 60);
  });
  void run.done.then(afterIntro);
} else {
  afterIntro();
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  const start = () => void bootSwarm();
  if (document.readyState === 'complete') idle ? idle(start, { timeout: 600 }) : setTimeout(start, 120);
  else addEventListener('load', () => (idle ? idle(start, { timeout: 600 }) : setTimeout(start, 120)), { once: true });
}
measure();
