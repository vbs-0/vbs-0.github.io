import './paper.css'
import { paperSheet, shape, roughen, rng } from 'papercraft/lib/paperkit-2d.js'
import { EMAIL, GH, TELEGRAM, eagle, experience, featured, more, toolbox, honors, laptopShots } from './data'

// fibre for every panel: the kit's sheet as a seamless tile (paper-ui.md section 6)
document.documentElement.style.setProperty('--paper', `url(${paperSheet({ size: 384, color: '#f6ecd6', seed: 5, fibres: 0.8 }).toDataURL()})`)

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const shots = laptopShots

const SECTIONS = [
  {
    id: 'top', label: 'Hello',
    html: `<p class="label">Software engineer · India</p>
      <h1>Hello, I’m <span class="hand">Veerabhadra Swami</span>.</h1>
      <p class="lead">I build software people can trust with money and secrets: finance systems that reconcile, post-quantum messaging, and Android tools down to the recovery image.</p>
      <p class="small">Most people call me <b>vbs</b>. Scroll, and the paper world unfolds one place at a time.</p>
      <div class="row"><a class="btn primary" href="#pam">See the work</a><a class="btn" href="${GH}" target="_blank" rel="noreferrer">GitHub</a></div>
      <ul class="tally"><li><b>2</b> live products</li><li><b>318</b> tests in StudEase</li><li><b>15/15</b> PQC checks</li><li><b>1st</b> Algo Phoenix ’25</li></ul>`,
  },
  ...featured.map((f, i) => ({
    id: f.id === 'quantumlink' ? 'quantumlink' : f.id, label: f.name,
    html: `<p class="label">Featured ${f.index} / 03 · ${esc(f.kind)}</p>
      <h2>${esc(f.name)}</h2>
      <p class="lead">${esc(f.pitch)}</p>
      <figure class="photo"><img src="${shots[i]}" alt="${esc(f.name)} running in a browser" loading="lazy"><figcaption class="hand">${['the real PAM dashboard', 'StudEase overview, live', 'Alice and Bob, encrypted'][i]}</figcaption></figure>
      <dl class="facts">${f.facts.map((x) => `<div><dt>${esc(x.k)}</dt><dd>${esc(x.v)}</dd></div>`).join('')}</dl>
      <p class="stack">${f.stack.map(esc).join(' · ')}</p>
      <div class="row">${f.live ? `<a class="btn primary" href="${f.live}" target="_blank" rel="noreferrer">Live demo</a>` : ''}<a class="btn${f.live ? '' : ' primary'}" href="${f.repo}" target="_blank" rel="noreferrer">Source code</a></div>
      ${f.note ? `<p class="note">${esc(f.note)}</p>` : ''}`,
  })),
  {
    id: 'projects', label: 'More',
    html: `<p class="label">More projects</p><h2>The tinkerer’s yard</h2>
      <p class="lead">Smaller builds and experiments, many of them below the app layer.</p>
      <ul class="tags">${more.map((p) => `<li><a href="${p.repo}" target="_blank" rel="noreferrer"><b>${esc(p.name)}</b>${p.metric ? `<i class="hand">${esc(p.metric)}</i>` : ''}<span>${esc(p.blurb)}</span></a></li>`).join('')}</ul>`,
  },
  {
    id: 'about', label: 'About',
    html: `<p class="label">About</p><h2>Circuits, then models, then products.</h2>
      <div class="about-id"><img src="${eagle}" alt="The eagle mark vbs uses on GitHub" width="96" height="96"><p class="hand">that’s my mark</p></div>
      <p>I hold a diploma in Electrical &amp; Electronics and a B.Tech in AI &amp; Machine Learning from SVEC, where my major project was QuantumLink. Today I work as a software engineer on a multi-tenant Django HRMS that ships as a web app and an Android app.</p>
      <p>In my own time I build ledgers that reconcile, encryption that rejects tampering, and Android tools down to the recovery image. My repositories come with tests, evidence and honest notes on what works.</p>
      ${toolbox.map((t) => `<p class="tools"><b>${esc(t.group)}</b> ${t.items.map(esc).join(' · ')}</p>`).join('')}`,
  },
  {
    id: 'experience', label: 'Journey',
    html: `<p class="label">Experience &amp; education</p><h2>Milestones on the road</h2>
      <ol class="xp">${experience.map((x) => `<li><time>${esc(x.when)}</time><b>${esc(x.role)}</b><span>${esc(x.org)}</span><p>${x.points.map(esc).join(' ')}</p></li>`).join('')}</ol>
      <ul class="honors">${honors.map((h) => `<li><b>${esc(h.title)}</b> ${esc(h.name)} <span>${esc(h.detail)}</span></li>`).join('')}</ul>`,
  },
  {
    id: 'contact', label: 'Write',
    html: `<p class="label">Contact</p><h2>Have something that needs to be <span class="hand">right</span>? Write to me.</h2>
      <p>I read every email and usually reply within a day. It’s <b id="clock"></b> in India right now.</p>
      <div class="mailbox"><span id="mail">${EMAIL}</span><button class="btn primary" id="copy">Copy email</button></div>
      <div class="row"><a class="btn" href="${GH}" target="_blank" rel="noreferrer">GitHub</a><a class="btn" href="${TELEGRAM}" target="_blank" rel="noreferrer">Telegram</a><a class="btn" href="mailto:${EMAIL}">Write an email</a></div>
      <p class="small foot">© 2026 Veerabhadra Swami Challagali · a pop-up paper world made with three.js and the papercraft kit</p>`,
  },
]

const page = document.getElementById('page')
page.innerHTML = `<nav class="nav" aria-label="Sections">${SECTIONS.map((s) => `<a href="#${s.id}">${esc(s.label)}</a>`).join('')}</nav>` +
  SECTIONS.map((s, i) => `<section id="${s.id}" class="stop"><div class="shadow-wrap"><article class="panel fold closed" data-seed="${i + 3}">${s.html}</article></div></section>`).join('')

// deckled edges, re-cut on resize (paper-ui.md section 6)
function deckle(el, seed = 1, amp = 0.012) {
  const a = el.offsetWidth / el.offsetHeight, i = 1.5 * amp
  const pts = roughen(shape.rect(a - 2 * i, 1 - 2 * i), rng(seed), { amp, step: 0.015, tear: amp * 0.4, keepBase: false })
  el.style.clipPath = 'polygon(' + pts.map(([x, y]) => `${(50 + (x / a) * 100).toFixed(2)}% ${(100 - (y + i) * 100).toFixed(2)}%`).join(',') + ')'
}
const panels = [...document.querySelectorAll('.panel')]
const ro = new ResizeObserver((es) => es.forEach((e) => deckle(e.target, Number(e.target.dataset.seed), 0.012 * Math.min(1, 500 / e.target.offsetHeight))))
panels.forEach((p) => ro.observe(p))

// panels unfold from their top crease when they come into view
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.remove('closed') }), { threshold: 0.18 })
panels.forEach((p) => io.observe(p))

// smooth anchor jumps
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const t = document.querySelector(a.getAttribute('href')); if (!t) return
  e.preventDefault(); t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}))

// copy email
const copyBtn = document.getElementById('copy'), mail = document.getElementById('mail')
copyBtn.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(EMAIL) } catch { const r = document.createRange(), s = getSelection(); r.selectNodeContents(mail); s.removeAllRanges(); s.addRange(r) }
  copyBtn.textContent = 'Copied'; setTimeout(() => (copyBtn.textContent = 'Copy email'), 2000)
})
const clock = document.getElementById('clock')
const tick = () => { clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date()) }
tick(); setInterval(tick, 20000)

// the 3D world: built after the first paint so the panels are readable at once
const stops = [...document.querySelectorAll('.stop')]
const progress = () => {
  const mid = innerHeight * 0.5
  for (let i = 0; i < stops.length; i++) {
    const r = stops[i].getBoundingClientRect()
    if (r.bottom > mid) return Math.max(0, i - 1 + Math.min(1, Math.max(0, (mid - r.top + r.height * 0.5) / r.height)))
  }
  return stops.length - 1
}
requestAnimationFrame(() => setTimeout(async () => {
  try {
    const { setProgress } = await import('./scene.js')
    const upd = () => setProgress(progress())
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd()
  } catch (err) { console.error('paper world failed to build', err) }
  document.getElementById('loading')?.classList.add('done')
}, 30))
