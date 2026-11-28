import {
  certifications, education, experience, hackathons, layerById, layers, profile, projectById, projects,
  type LayerId, type Project,
} from '../src/content';
import github from '../src/data/github.json';
import { cssVars, seamPalette } from '../src/styles/palettes';
import { diagrams, threadRail } from './seam';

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

const LAYER_LOOK: Record<LayerId, { art: string; tone: 'paper' | 'cloth' }> = {
  interface: { art: 'interface', tone: 'paper' },
  protocol: { art: 'protocol', tone: 'paper' },
  services: { art: 'services', tone: 'cloth' },
  models: { art: 'models', tone: 'cloth' },
  system: { art: 'system', tone: 'cloth' },
  ops: { art: 'ops', tone: 'cloth' },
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
  const value = `<span class="metric-value">${esc(head.value)}</span>`;
  return `<div class="metrics">
    <p class="metric">${head.source ? `<a href="${esc(head.source)}" aria-label="${esc(`${head.value} ${head.label}, source`)}">${value}</a>` : value}<span class="metric-label">${esc(head.label)}</span></p>
    ${rest.length ? `<ul class="metric-more">${rest.map((m) => `<li><span class="mm-value">${esc(m.value)}</span> ${esc(m.label)}</li>`).join('')}</ul>` : ''}
  </div>`;
}

function reel(p: Project, media: MediaMap, base: string): string {
  const shots = p.shots.filter((s) => media[s.file]);
  if (!shots.length) {
    if (p.figure?.kind === 'bars') {
      const max = Math.max(...p.figure.items.map((i) => i.value));
      return `<figure class="chart"><figcaption>${esc(p.figure.title)} <span>(bytes, log scale)</span></figcaption><dl>${p.figure.items.map((i) => `<div><dt>${esc(i.label)}</dt><dd><span class="bar" style="--w:${((Math.log10(i.value) / Math.log10(max)) * 100).toFixed(1)}%"></span><span>${i.value.toLocaleString('en-US')}</span></dd></div>`).join('')}</dl></figure>`;
    }
    if (p.figure?.kind === 'table') {
      return `<figure class="chart"><table><caption>${esc(p.figure.title)}</caption><thead><tr>${p.figure.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.figure.rows.map(([h, ...cells]) => `<tr><th scope="row">${esc(h!)}</th>${cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></figure>`;
    }
    return '';
  }
  const frames = shots.map((s, i) => {
    const m = media[s.file]!;
    return `<img class="reel-frame" src="${base}${m.src}" width="${m.width}" height="${m.height}" alt="${esc(s.alt)}" loading="lazy" decoding="async" data-caption="${esc(s.caption ?? '')}" data-i="${i}">`;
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
      <p class="card-meta">${esc(p.year)}${p.status ? ` · ${esc(p.status)}` : ''}${p.team ? ` · ${esc(p.team)}` : ''}</p>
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

function layerSheet(index: number, media: MediaMap, base: string): string {
  const layer = layers[index]!;
  const look = LAYER_LOOK[layer.id];
  const homes = HOMES[layer.id].map(projectById);
  const also = layer.projectIds.filter((id) => !HOMES[layer.id].includes(id)).map(projectById);
  return `<section class="sheet sheet--${look.tone}" id="${layer.id}" data-tone="${look.tone === 'cloth' ? 'dark' : 'light'}" data-depth="${index + 1}" aria-labelledby="h-${layer.id}">
    <div class="sheet-inner">
      <p class="stitch-label"><span>Layer ${index + 1} of 6</span><span>${esc(layer.name)}</span></p>
      <h2 id="h-${layer.id}" class="sheet-title" data-split>${esc(layer.line)}</h2>
      <div class="sheet-body">
        <p class="lead">${esc(layer.body)}</p>
        <ul class="skills" aria-label="Tools on this layer">${layer.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        ${layer.workNote ? `<p class="worknote">${esc(layer.workNote)}</p>` : ''}
      </div>
      <figure class="diagram-frame">${diagrams[look.art]!}<figcaption>${esc(layer.name)}, stitched</figcaption></figure>
      <div class="evidence">${homes.map((p) => card(p, media, base)).join('')}</div>
      ${also.length ? `<p class="also">Also on this layer: ${also.map((p) => `<a class="link" href="#p-${p.id}">${esc(p.name)}</a>`).join(', ')}.</p>` : ''}
    </div>
  </section>`;
}

export function renderPage(base: string, media: MediaMap): string {
  const resume = base + profile.resumePath.slice(1);
  const contacts = profile.contacts.filter((c) => c.kind !== 'email');
  const total = github.contributions.total;
  const from = fmtDate(github.contributions.from), to = fmtDate(github.contributions.to);
  const description = `${profile.name}, ${profile.role} (${profile.focus}). ${profile.thesis} ${profile.thesisBody}`;
  const name = profile.name.split(' ');
  const firstLine = name.slice(0, 2).join(' ');
  const restLine = name.slice(2).join(' ');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(profile.name)} · ${esc(profile.role)}, ${esc(profile.focus)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="${seamPalette.paper}">
  <meta property="og:title" content="${esc(`${profile.name} · ${profile.role}`)}">
  <meta property="og:description" content="${esc(profile.thesisBody)}">
  <meta property="og:type" content="profile">
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
  <style>:root{${cssVars(seamPalette)}}</style>
  <script>(function(){var d=document.documentElement;d.classList.add('js');try{var q=new URLSearchParams(location.search),sys=matchMedia('(prefers-reduced-motion: reduce)').matches,full=localStorage.getItem('vbs-motion')==='full',rm=sys&&!full,f=q.get('intro'),seen=sessionStorage.getItem('vbs-seam-intro');if(sys)d.classList.add('rm-sys');if(rm)d.classList.add('rm');if(q.get('webgl')==='off')d.classList.add('nogl');if(sessionStorage.getItem('vbs-seam-paused')==='1')d.classList.add('paused');if(!rm&&(f==='on'||(f!=='off'&&!seen))){d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},4500)}}catch(e){}})();</script>
  <link rel="stylesheet" href="/client/style.css">
  <script type="module" src="/client/main.ts"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <div class="loader" data-loader aria-hidden="true"><canvas data-loader-canvas></canvas><p class="loader-meta"><span>Stitching the seam</span><span><span data-loader-count>0</span>%</span></p></div>
  <button class="loader-skip" type="button" data-loader-skip>Skip intro</button>
  ${threadRail}
  <header class="bar" data-bar>
    <a class="mark" href="#top" aria-label="${esc(profile.handle)}, back to the top">${esc(profile.handle)}</a>
    <p class="bar-depth" aria-hidden="true"><span data-depth-name>Surface</span> <span class="bar-line" data-depth-line>${esc(profile.role)}</span></p>
    <div class="bar-actions">
      <button class="tag-btn" type="button" aria-pressed="false" data-motion-toggle hidden>Full motion</button>
      <button class="tag-btn" type="button" aria-pressed="false" data-pause>Pause motion</button>
      <a class="link" href="${resume}" download>Résumé</a>
      <a class="link bar-mail" href="mailto:${esc(profile.email)}">Email</a>
    </div>
  </header>
  <main id="main" tabindex="-1">
    <section class="hero" id="top" data-tone="light" data-depth="0" aria-labelledby="name">
      <div class="hero-copy">
        <p class="stitch-label"><span>Portfolio</span><span>${esc(profile.location)}</span></p>
        <h1 id="name" data-split>${esc(profile.name)}</h1>
        <p class="role">${esc(profile.role)} · ${esc(profile.focus)}</p>
        <p class="thesis"><strong>${esc(profile.thesis)}</strong> ${esc(profile.thesisBody)}</p>
        <div class="cta">
          <a class="sewn" href="#interface" data-magnetic>Follow it down the stack ${down}</a>
          <a class="link" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
          <a class="link" href="${resume}" download>Résumé (PDF) ${down}</a>
        </div>
      </div>
      <div class="cloth">
        <span class="rod" aria-hidden="true"></span>
        <div class="cloth-sheet">
          <canvas data-cloth aria-hidden="true"></canvas>
          <div class="cloth-print" data-cloth-fallback aria-hidden="true"><span>${esc(firstLine)}</span><span>${esc(restLine)}</span><em>SOFTWARE ENGINEER · AI / ML</em></div>
          <span class="hem" aria-hidden="true"></span>
        </div>
        <p class="cloth-note" aria-hidden="true">Cotton, printed in indigo</p>
      </div>
    </section>
    ${layers.map((_, i) => layerSheet(i, media, base)).join('')}
    <section class="sheet sheet--paper record" id="record" data-tone="light" data-depth="7" aria-labelledby="h-record">
      <div class="sheet-inner">
        <p class="stitch-label"><span>Back on the surface</span><span>The record</span></p>
        <h2 id="h-record" class="sheet-title" data-split>Shipped, day by day.</h2>
        <p class="days"><span class="days-total">${total.toLocaleString('en-US')}</span> <span class="days-label">public contributions</span> <span class="days-range">${esc(from)} to ${esc(to)}</span></p>
        <p class="days-now" data-day-now aria-hidden="true"></p>
        <figure class="diagram-frame diagram-frame--wide">${diagrams.record!}<figcaption>A year of commits, in tally stitches</figcaption></figure>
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
    </section>
    <section class="sheet sheet--paper index" id="work" data-tone="light" data-depth="7" aria-labelledby="h-work">
      <div class="sheet-inner">
        <p class="stitch-label"><span>Index</span><span>Every project</span></p>
        <h2 id="h-work" class="sheet-title" data-split>Every project, indexed.</h2>
        <ol class="index-list">${projects.map((p) => `<li><a href="#p-${p.id}"><span class="ix-name">${esc(p.name)}</span><span class="ix-layer">${esc(layerById(p.layers[0]!).name)}</span><span class="ix-metric">${p.metrics[0] ? esc(p.metrics[0].value) : ''}</span><span class="ix-year">${esc(p.year)}</span></a></li>`).join('')}</ol>
      </div>
    </section>
    <section class="sheet sheet--paper contact" id="contact" data-tone="light" data-depth="7" aria-labelledby="h-contact">
      <div class="sheet-inner">
        <p class="stitch-label"><span>Contact</span><span>Say hello</span></p>
        <h2 id="h-contact" class="sheet-title" data-split>Let's build the next layer.</h2>
        <a class="contact-mail" href="mailto:${esc(profile.email)}" data-magnetic>${esc(profile.email)}</a>
        <ul class="contact-links">${contacts.map((c) => `<li><a class="link" href="${c.kind === 'resume' ? resume : esc(c.href)}"${c.kind === 'resume' ? ' download' : ''}><span>${esc(c.label)}</span> ${esc(c.value)}</a></li>`).join('')}</ul>
        <figure class="diagram-frame diagram-frame--small">${diagrams.contact!}</figure>
      </div>
    </section>
  </main>
  <footer class="foot"><span>${esc(profile.name)}</span><span>Paper, cotton and thread. Built with Vite and three.js. <a class="link" href="https://github.com/vbs-0/vbs-0.github.io">Source</a></span></footer>
  <script type="application/json" id="calendar-data">${JSON.stringify(calendarDays.map((d) => [d[0], d[1]]))}</script>
</body>
</html>`;
}

/** Static pages for the addresses the old site published; each sends visitors to the matching place. */
export function redirectPage(target: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${target}"></head><body><p>This page moved. <a href="${target}">Continue to the portfolio</a>.</p></body></html>`;
}
