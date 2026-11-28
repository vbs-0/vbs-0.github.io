import {
  certifications, education, experience, hackathons, layerById, layers, profile, projectById, projects,
  type LayerId, type Project,
} from '../src/content';
import github from '../src/data/github.json';
import { cssVars, descentPalette } from '../src/styles/palettes';
import { fallbackArt } from './fallback';
import { FORMATION } from './formations';

/**
 * Where each project's one full card lives. A view decision: every project appears exactly once,
 * and only in a layer its own content lists (tests/unit/descent-homes.test.ts checks both).
 */
export const HOMES: Record<LayerId, string[]> = {
  interface: ['pam', 'taskverse'],
  protocol: ['quantumlink', 'clipbridge', 'termadb'],
  services: ['studease', 'lightinv'],
  models: ['rl', 'predoctor', 'dsaallocator', 'smartcrop', 'travel', 'social'],
  system: ['air', 'notepad', 'infinix', 'pulse'],
  ops: ['aibridge'],
};

const LAYER_LOOK: Record<LayerId, { formation: number; tone: 'light' | 'dark'; bg: keyof typeof descentPalette }> = {
  interface: { formation: FORMATION.interface, tone: 'light', bg: 'interface' },
  protocol: { formation: FORMATION.protocol, tone: 'light', bg: 'protocol' },
  services: { formation: FORMATION.services, tone: 'dark', bg: 'services' },
  models: { formation: FORMATION.models, tone: 'dark', bg: 'models' },
  system: { formation: FORMATION.system, tone: 'dark', bg: 'system' },
  ops: { formation: FORMATION.ops, tone: 'dark', bg: 'system' },
};

export interface ShotMedia { src: string; width: number; height: number }
export type MediaMap = Record<string, ShotMedia>;

const esc = (value: string) => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const arrow = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M6 3h7v7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const down = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M3 9l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

const calendarDays = github.contributions.days as Array<[string, number, number]>;
export const calendarCounts = calendarDays.map((d) => d[1]);
const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const fmtDate = (iso: string) => dateFmt.format(new Date(`${iso}T00:00:00Z`));

function metricBlock(p: Project): string {
  const [head, ...rest] = p.metrics;
  if (!head) return '';
  const value = `<span class="metric-value" data-decode>${esc(head.value)}</span>`;
  return `<div class="metrics">
    <p class="metric">${head.source ? `<a href="${esc(head.source)}" aria-label="${esc(`${head.value} ${head.label}, source`)}">${value}</a>` : value}<span class="metric-label">${esc(head.label)}</span></p>
    ${rest.length ? `<ul class="metric-more">${rest.map((m) => `<li><span class="mm-value" data-decode>${esc(m.value)}</span> ${esc(m.label)}</li>`).join('')}</ul>` : ''}
  </div>`;
}

function reel(p: Project, media: MediaMap, base: string): string {
  const shots = p.shots.filter((s) => media[s.file]);
  if (!shots.length) {
    if (p.figure?.kind === 'bars') {
      const max = Math.max(...p.figure.items.map((i) => i.value));
      return `<figure class="chart"><figcaption>${esc(p.figure.title)} <span>(bytes, log scale)</span></figcaption><dl>${p.figure.items.map((i) => `<div><dt>${esc(i.label)}</dt><dd><span class="bar" style="--w:${((Math.log10(i.value) / Math.log10(max)) * 100).toFixed(1)}%"></span><span data-decode>${i.value.toLocaleString('en-US')}</span></dd></div>`).join('')}</dl></figure>`;
    }
    if (p.figure?.kind === 'table') {
      return `<figure class="chart"><table><caption>${esc(p.figure.title)}</caption><thead><tr>${p.figure.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.figure.rows.map(([h, ...cells]) => `<tr><th scope="row">${esc(h!)}</th>${cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></figure>`;
    }
    return '';
  }
  const frames = shots.map((s, i) => {
    const m = media[s.file]!;
    return `<img class="reel-frame${s.kind === 'phone' ? ' is-tall' : ''}" src="${base}${m.src}" width="${m.width}" height="${m.height}" alt="${esc(s.alt)}" loading="lazy" decoding="async" data-caption="${esc(s.caption ?? '')}" data-i="${i}">`;
  }).join('');
  const scrub = shots.length > 1
    ? `<div class="reel-controls"><input class="reel-scrub" type="range" min="0" max="${(shots.length - 1) * 100}" value="0" step="1" aria-label="Scrub through ${esc(p.name)} screens" data-reel-scrub><span class="reel-count" aria-hidden="true"><span data-reel-index>1</span> / ${shots.length}</span></div>`
    : '';
  return `<figure class="reel" data-reel data-frames="${shots.length}"><div class="reel-frames">${frames}</div><figcaption class="reel-caption" data-reel-caption>${esc(shots[0]!.caption ?? '')}</figcaption>${scrub}</figure>`;
}

function card(p: Project, media: MediaMap, base: string): string {
  return `<article class="card" id="p-${p.id}" aria-labelledby="t-${p.id}">
    <header class="card-head">
      <h3 id="t-${p.id}" data-split>${esc(p.name)}</h3>
      <p class="card-meta">${esc(p.year)}${p.status ? ` · <strong>${esc(p.status)}</strong>` : ''}${p.team ? ` · ${esc(p.team)}` : ''}</p>
    </header>
    <p class="card-line">${esc(p.oneLiner)}</p>
    ${metricBlock(p)}
    ${reel(p, media, base)}
    <ul class="card-links">${p.links.map((l) => `<li><a class="link" href="${esc(l.url)}">${esc(l.label)} ${arrow}</a></li>`).join('')}</ul>
    <details class="notes">
      <summary>How it was built and checked</summary>
      <p>${esc(p.summary)}</p>
      <ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
      <p class="stack"><span>Stack</span> ${p.stack.map(esc).join(' · ')}</p>
      ${p.limits?.length ? `<p class="limits"><span>Stated limits</span> ${p.limits.map(esc).join(' ')}</p>` : ''}
    </details>
  </article>`;
}

function layerSection(index: number, media: MediaMap, base: string, art: string[]): string {
  const layer = layers[index]!;
  const look = LAYER_LOOK[layer.id];
  const homes = HOMES[layer.id].map(projectById);
  const also = layer.projectIds.filter((id) => !HOMES[layer.id].includes(id)).map(projectById);
  return `<section class="layer" id="${layer.id}" data-formation="${look.formation}" data-tone="${look.tone}" data-depth="${index + 1}" style="--bg:${descentPalette[look.bg]}" aria-labelledby="h-${layer.id}">
    <div class="stage-space" aria-hidden="true"></div>
    <div class="layer-copy">
      <h2 id="h-${layer.id}" class="layer-title"><span class="layer-name">${esc(layer.name)}</span> <span data-split>${esc(layer.line)}</span></h2>
      <p class="layer-body">${esc(layer.body)}</p>
      <ul class="skills" aria-label="Tools on this layer">${layer.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      ${layer.workNote ? `<p class="worknote">${esc(layer.workNote)}</p>` : ''}
      <div class="evidence">${homes.map((p) => card(p, media, base)).join('')}</div>
      ${also.length ? `<p class="also">Also on this layer: ${also.map((p) => `<a class="link" href="#p-${p.id}">${esc(p.name)}</a>`).join(', ')}.</p>` : ''}
    </div>
    <div class="art-wrap" aria-hidden="true">${art[look.formation]}</div>
  </section>`;
}

export function renderPage(base: string, media: MediaMap): string {
  const art = fallbackArt(calendarCounts);
  const resume = base + profile.resumePath.slice(1);
  const contacts = profile.contacts.filter((c) => c.kind !== 'email');
  const marquee = layers.flatMap((l) => [l.name, ...l.skills.slice(0, 4)]);
  const total = github.contributions.total;
  const from = fmtDate(github.contributions.from), to = fmtDate(github.contributions.to);
  const description = `${profile.name}, ${profile.role} (${profile.focus}). ${profile.thesis} ${profile.thesisBody}`;
  const tones = Object.fromEntries(Object.entries(descentPalette));
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(profile.name)} · ${esc(profile.role)}, ${esc(profile.focus)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="${descentPalette.surface}">
  <meta property="og:title" content="${esc(`${profile.name} · ${profile.role}`)}">
  <meta property="og:description" content="${esc(profile.thesisBody)}">
  <meta property="og:type" content="profile">
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
  <style>:root{${cssVars(tones)}}</style>
  <script>(function(){var d=document.documentElement;d.classList.add('js');try{var q=new URLSearchParams(location.search),sys=matchMedia('(prefers-reduced-motion: reduce)').matches,full=localStorage.getItem('vbs-motion')==='full',rm=sys&&!full,f=q.get('intro'),seen=sessionStorage.getItem('vbs-descent-intro');if(sys)d.classList.add('rm-sys');if(rm)d.classList.add('rm');if(q.get('webgl')==='off')d.classList.add('nogl');if(sessionStorage.getItem('vbs-descent-paused')==='1')d.classList.add('paused');if(!rm&&(f==='on'||(f!=='off'&&!seen))){d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},4500)}}catch(e){}})();</script>
  <link rel="stylesheet" href="/client/style.css">
  <script type="module" src="/client/main.ts"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <div class="loader" data-loader aria-hidden="true"><canvas data-loader-canvas></canvas><p class="loader-meta"><span>Booting the stack</span><span><span data-loader-count>0</span>%</span></p></div>
  <button class="loader-skip" type="button" data-loader-skip>Skip intro</button>
  <canvas class="swarm" data-swarm aria-hidden="true"></canvas>
  <header class="bar" data-bar>
    <a class="mark" href="#top" aria-label="${esc(profile.handle)}, back to the top">${esc(profile.handle)}</a>
    <p class="bar-depth" aria-hidden="true"><span data-depth-name>Surface</span> <span class="bar-line" data-depth-line>${esc(profile.role)}</span></p>
    <div class="bar-actions">
      <button class="pause" type="button" aria-pressed="false" data-motion-toggle hidden>Full motion</button>
      <button class="pause" type="button" aria-pressed="false" data-pause>Pause motion</button>
      <a class="link" href="${resume}" download>Résumé</a>
      <a class="link" href="mailto:${esc(profile.email)}">Email</a>
    </div>
  </header>
  <nav class="gauge" aria-label="Layers of the stack">
    <ol>${layers.map((l, i) => `<li><a href="#${l.id}" data-gauge="${i + 1}"><span class="gauge-label">${esc(l.name)}</span></a></li>`).join('')}</ol>
    <span class="gauge-marker" aria-hidden="true" data-gauge-marker></span>
  </nav>
  <main id="main" tabindex="-1">
    <section class="hero" id="top" data-formation="${FORMATION.logo}" data-tone="light" data-depth="0" style="--bg:${descentPalette.surface}" aria-labelledby="name">
      <div class="stage-space" aria-hidden="true"></div>
      <div class="hero-copy" data-hero>
        <h1 id="name"><span>Veerabhadra</span> <span>Swami</span> <span>Challagali</span></h1>
        <p class="role">${esc(profile.role)} · ${esc(profile.focus)} · ${esc(profile.location)}</p>
        <p class="thesis"><strong>${esc(profile.thesis)}</strong> ${esc(profile.thesisBody)}</p>
        <div class="cta">
          <a class="go" href="#interface" data-magnetic>Follow it down the stack ${down}</a>
          <a class="link" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
          <a class="link" href="${resume}" download>Résumé (PDF) ${down}</a>
        </div>
      </div>
      <div class="art-wrap" aria-hidden="true">${art[FORMATION.logo]}</div>
      <div class="marquee" aria-hidden="true"><div class="marquee-track" data-marquee>${[...marquee, ...marquee].map((m) => `<span>${esc(m)}</span>`).join('')}</div></div>
    </section>
    ${layers.map((_, i) => layerSection(i, media, base, art)).join('')}
    <section class="record" id="record" data-formation="${FORMATION.record}" data-tone="light" data-depth="7" style="--bg:${descentPalette.surface}" aria-labelledby="h-record">
      <div class="stage-space" aria-hidden="true"></div>
      <div class="record-copy">
        <h2 id="h-record" class="section-title"><span data-split>Shipped, day by day.</span></h2>
        <p class="days"><span class="days-total"><span data-decode>${total.toLocaleString('en-US')}</span> public contributions</span> <span class="days-range">${esc(from)} to ${esc(to)}</span></p>
        <p class="days-now" data-day-now aria-hidden="true"></p>
        <div class="record-grid">
          <div>
            <h3>${esc(experience.employer)} · ${esc(experience.product)}</h3>
            <ol class="roles">${experience.roles.map((r) => `<li><span>${esc(r.title)}</span><span>${esc(r.kind)}, ${esc(r.start)} – ${r.end ? esc(r.end) : 'present'}</span></li>`).join('')}</ol>
            <p class="lead">${esc(experience.leadNote)}</p>
            <ul class="bullets">${experience.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
          </div>
          <div>
            <h3>Education</h3>
            <ul class="plain">${education.map((e) => `<li><span>${esc(e.degree)}, ${esc(e.field)}</span><span>${esc(e.school)}, ${esc(e.start)} – ${esc(e.end)}</span></li>`).join('')}</ul>
            <h3>Certification</h3>
            <ul class="plain">${certifications.map((c) => `<li><span>${esc(c.name)}</span><span>${esc(c.issuer)}, ${esc(c.date)}</span></li>`).join('')}</ul>
            <h3>Hackathons</h3>
            <ul class="plain">${hackathons.map((h) => `<li><span>${esc(h.name)}</span><span>${esc(h.result)}</span></li>`).join('')}</ul>
          </div>
        </div>
      </div>
      <div class="art-wrap" aria-hidden="true">${art[FORMATION.record]}</div>
    </section>
    <section class="index" id="work" data-formation="${FORMATION.scatter}" data-tone="light" data-depth="7" style="--bg:${descentPalette.surface}" aria-labelledby="h-work">
      <h2 id="h-work" class="section-title"><span data-split>Every project, indexed.</span></h2>
      <ol class="index-list">${projects.map((p) => `<li><a href="#p-${p.id}"><span class="ix-name">${esc(p.name)}</span><span class="ix-layer">${esc(layerById(p.layers[0]!).name)}</span><span class="ix-metric">${p.metrics[0] ? esc(p.metrics[0].value) : ''}</span><span class="ix-year">${esc(p.year)}</span></a></li>`).join('')}</ol>
    </section>
    <section class="contact" id="contact" data-formation="${FORMATION.logo}" data-tone="light" data-depth="7" style="--bg:${descentPalette.surface}" aria-labelledby="h-contact">
      <div class="stage-space" aria-hidden="true"></div>
      <div class="contact-copy">
        <h2 id="h-contact" class="section-title"><span data-split>Let's build the next layer.</span></h2>
        <a class="contact-mail" href="mailto:${esc(profile.email)}" data-magnetic>${esc(profile.email)}</a>
        <ul class="contact-links">${contacts.map((c) => `<li><a class="link" href="${c.kind === 'resume' ? resume : esc(c.href)}"${c.kind === 'resume' ? ' download' : ''}><span>${esc(c.label)}</span> ${esc(c.value)}</a></li>`).join('')}</ul>
      </div>
    </section>
  </main>
  <footer class="foot"><span>${esc(profile.name)}</span><span>Drawn with three.js, built with Vite. <a class="link" href="https://github.com/vbs-0/vbs-0.github.io">Source</a></span></footer>
  <script type="application/json" id="calendar-data">${JSON.stringify(calendarDays.map((d) => [d[0], d[1]]))}</script>
</body>
</html>`;
}

/** Static pages for the addresses the old site published; each sends visitors to the matching place. */
export function redirectPage(target: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${target}"></head><body><p>This page moved. <a href="${target}">Continue to the portfolio</a>.</p></body></html>`;
}
