
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import './style.css';
import { stations, email, github, imagePath } from './stations.js';

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const stationTitle = $('station-title');
const sheet = $('station-sheet');
const route = $('route');
const canvas = $('exhibit-canvas');
const dialog = $('case');
const stage = document.querySelector('.stage');
const stageHome = stage.parentElement;
const caseEffects = new Set();
const caseEase = 'cubic-bezier(.18,.82,.24,1)';
let current = -1;
let actual = 0;
let frame = 0;
let model;
let animated = !reduce.matches;
let caseTrigger;
let caseStation = null;
let revealObserver;
let closing = false;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const number = (index) => String(index + 1).padStart(2, '0');
const escape = (value) => value.replace(/[&<>"']/g, (symbol) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[symbol]));

route.innerHTML = stations.map((station, index) => (
  '<a class="route-stop" href="#' + station.id + '" data-stop="' + index + '" style="--stop-color:' + station.color + '">' +
  '<span class="route-dot" aria-hidden="true"></span><span class="route-label">' + escape(station.tab) + '</span></a>'
)).join('');
$('scroll-spine').innerHTML = stations.map((station, index) => (
  '<span class="scroll-stop" id="' + station.id + '" style="--stop:' + index + '"></span>'
)).join('');
const routeLinks = [...route.querySelectorAll('a')];

function setMotion(value) {
  animated = value;
  root.toggleAttribute('data-motion', value);
  $('motion-text').textContent = value ? 'Pause motion' : 'Play motion';
  $('case-motion-text').textContent = $('motion-text').textContent;
  model?.refresh();
  if (caseStation !== null && dialog.open && !closing) {
    if (value) observeCaseContent();
    else clearCaseMotion();
  }
}

$('motion').hidden = false;
$('motion').addEventListener('click', () => setMotion(!animated));
$('case-motion').addEventListener('click', () => setMotion(!animated));
reduce.addEventListener('change', (event) => setMotion(!event.matches));
setMotion(animated);

const actionButton = (label, type, arrow = '↗') => (
  '<button type="button" class="action primary" data-action="' + type + '">' + label + '<span aria-hidden="true">' + arrow + '</span></button>'
);
const actionLink = (label, url, extra = '') => (
  '<a class="action secondary" href="' + url + '"' + extra + '>' + label + '<span aria-hidden="true">↗</span></a>'
);
const external = ' target="_blank" rel="noopener noreferrer"';

function showStation(index) {
  const station = stations[index];
  current = index;
  stage.dataset.station = station.id;
  root.style.setProperty('--station-color', station.color);
  root.style.setProperty('--station-paper', station.paper);
  $('station-eyebrow').textContent = number(index) + ' / ' + station.tab;
  stationTitle.innerHTML = (index === 0 ? 'Veerabhadra<br> Swami' : escape(station.title)) + '<span class="title-point">.</span>';
  stationTitle.classList.toggle('long', station.title.length > 10 && index !== 0);
  $('station-role').textContent = station.role;
  $('station-text').textContent = station.summary;
  $('figure-id').textContent = 'FIG. ' + number(index);
  $('figure-name').textContent = station.figure;
  $('station-counter').textContent = number(index) + ' / ' + number(stations.length - 1);
  $('stage-help').hidden = index !== 0;
  const still = $('stage-still');
  still.src = './exhibits/model-' + station.id + '.webp';
  still.alt = station.figure;
  $('station-extra').innerHTML = station.stack
    ? '<ul class="stack" aria-label="Technologies">' + station.stack.map((item) => '<li>' + escape(item) + '</li>').join('') + '</ul>'
    : '';

  let actions;
  if (index === 0) actions = actionButton('Start the tour', 'start', '→') + actionLink('GitHub', github, external);
  else if (station.id === 'contact') actions = actionLink('Email me', 'mailto:' + email) + actionButton('Copy email', 'copy', '＋');
  else {
    const name = station.projects ? 'Explore side builds' : station.id === 'journey' ? 'View experience' : 'Open case study';
    actions = actionButton(name, 'case') + (station.url ? actionLink('Live project', station.url, external) : station.repo ? actionLink('GitHub', station.repo, external) : '');
  }
  $('station-actions').innerHTML = actions + '<p class="copy-result" id="copy-result" role="status"></p>';
  $('previous').disabled = index === 0;
  $('next').disabled = index === stations.length - 1;
  routeLinks.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });

  if (route.scrollWidth > route.clientWidth) {
    const link = routeLinks[index];
    route.scrollTo({ left: link.offsetLeft - route.offsetLeft - (route.clientWidth - link.offsetWidth) / 2, behavior: animated ? 'smooth' : 'instant' });
  }
  sheet.getAnimations().forEach((animation) => animation.cancel());
  if (animated) sheet.animate([
    { opacity: .25, transform: 'translate3d(0, 12px, 0) rotateX(-7deg)', clipPath: 'inset(0 0 10% 0)' },
    { opacity: 1, transform: 'translate3d(0, 0, 0) rotateX(0)', clipPath: 'inset(0)' },
  ], { duration: 460, easing: 'cubic-bezier(.18,.84,.22,1)' });
}

const stopHeight = () => (root.scrollHeight - innerHeight) / (stations.length - 1);
function updateScroll() {
  frame = 0;
  if (caseStation !== null) return;
  const spacing = stopHeight();
  actual = spacing > 0 ? clamp(scrollY / spacing, 0, stations.length - 1) : 0;
  const index = Math.round(actual);
  route.style.setProperty('--progress', actual / (stations.length - 1));
  if (index !== current) showStation(index);
  model?.refresh();
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(updateScroll);
}

function go(index, animate = animated) {
  const next = clamp(index, 0, stations.length - 1);
  window.scrollTo({ top: Math.round(stopHeight() * next), behavior: animate ? 'smooth' : 'instant' });
  history.replaceState(null, '', '#' + stations[next].id);
  schedule();
}

function animateCasePart(element, keyframes, timing) {
  const effect = element.animate(keyframes, { easing: caseEase, ...timing });
  caseEffects.add(effect);
  effect.finished.then(() => caseEffects.delete(effect), () => caseEffects.delete(effect));
  return effect;
}

function clearCaseMotion() {
  revealObserver?.disconnect();
  revealObserver = undefined;
  for (const effect of caseEffects) effect.cancel();
  caseEffects.clear();
}

function observeCaseContent() {
  if (!('IntersectionObserver' in window)) return;
  revealObserver?.disconnect();
  revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !animated || closing || !dialog.open) continue;
      const element = entry.target;
      revealObserver?.unobserve(element);
      element.dataset.presented = '';
      const photo = element.matches('figure');
      animateCasePart(element, [
        { opacity: .12, transform: photo ? 'perspective(850px) translateY(35px) rotateX(14deg) rotateZ(-2deg)' : 'translate(16px, 14px)', clipPath: photo ? 'inset(0 0 15% 0)' : 'inset(0 18% 0 0)' },
        { opacity: 1, transform: 'none', clipPath: 'inset(0)' },
      ], { duration: photo ? 650 : 430 });
    }
  }, { root: dialog, threshold: .16 });
  dialog.querySelectorAll('[data-case-reveal]:not([data-presented])').forEach((element) => revealObserver.observe(element));
}

function playCaseEntrance(origin) {
  const destination = stage.getBoundingClientRect();
  animateCasePart(dialog, [
    { opacity: .25, clipPath: 'inset(2% 3% 8% round 12px)' },
    { opacity: 1, clipPath: 'inset(0)' },
  ], { duration: 510 });

  const lead = dialog.querySelector('.case-lead');
  animateCasePart(lead, [
    { opacity: .1, transform: 'perspective(900px) translateY(30px) rotateX(-15deg)', clipPath: 'inset(0 0 16% 0)' },
    { opacity: 1, transform: 'none', clipPath: 'inset(0)' },
  ], { duration: 630, delay: 60, fill: 'backwards' });

  const movement = animateCasePart(stage, [
    { transform: 'translate(' + (origin.left - destination.left) + 'px,' + (origin.top - destination.top) + 'px) scale(' + (origin.width / destination.width) + ',' + (origin.height / destination.height) + ')', transformOrigin: 'top left' },
    { transform: 'none', transformOrigin: 'top left' },
  ], { duration: 620 });
  movement.finished.then(() => {
    if (dialog.open && !closing && animated) model?.replay();
  }, () => {});
  observeCaseContent();
}

function updateCaseProgress() {
  const length = dialog.scrollHeight - dialog.clientHeight;
  $('case-progress').style.setProperty('--case-progress', length > 0 ? dialog.scrollTop / length : 0);
}

function openCase(button) {
  const station = stations[current];
  const origin = stage.getBoundingClientRect();
  caseStation = current;
  caseTrigger = button;
  $('case-stop').textContent = station.tab;
  const links = (station.url ? actionLink('Open live project', station.url, external) : '') +
    (station.repo ? actionLink('View repository', station.repo, external) : '');
  const details = station.details?.map(([title, body]) => (
    '<div data-case-reveal><dt>' + escape(title) + '</dt><dd>' + escape(body) + '</dd></div>'
  )).join('') || '';
  const projects = station.projects?.map(([title, body, url]) => (
    '<li data-case-reveal><a href="' + url + '"' + external + '><b>' + escape(title) + '</b><span aria-hidden="true">↗</span></a><p>' + escape(body) + '</p></li>'
  )).join('') || '';
  const images = station.images?.map(([file, caption, width, height]) => (
    '<figure data-case-reveal><a href="' + imagePath(file) + '"' + external + ' aria-label="Open full image: ' + escape(caption) + '">' +
    '<img src="' + imagePath(file) + '" alt="' + escape(caption) + '" width="' + width + '" height="' + height + '" loading="lazy"></a><figcaption>' + escape(caption) + '</figcaption></figure>'
  )).join('') || '';

  $('case-content').innerHTML = '<div class="case-top"><div class="case-lead"><p class="station-role">' + escape(station.role) +
    '</p><h2 id="case-title">' + escape(station.title) + '<span class="title-point">.</span></h2><p class="case-summary">' +
    escape(station.summary) + '</p>' + (links ? '<div class="case-actions">' + links + '</div>' : '') +
    '</div><div class="case-visual"><div id="case-stage"></div><button type="button" class="case-replay" id="case-replay" hidden>Replay exhibit <span aria-hidden="true">↻</span></button></div></div>' +
    '<div class="case-body' + (images ? '' : ' case-body-text') + '"><div class="case-notes"><h3>' + (station.projects ? 'Projects' : station.id === 'journey' ? 'Milestones' : 'Project details') + '</h3>' +
    (details ? '<dl class="case-details">' + details + '</dl>' : '') +
    (projects ? '<ul class="case-projects">' + projects + '</ul>' : '') +
    (station.note ? '<p class="case-note">' + escape(station.note) + '</p>' : '') +
    '</div>' + (images ? '<section class="case-gallery" aria-labelledby="case-gallery-title"><h3 id="case-gallery-title">Project screenshots</h3><div class="case-shots">' + images + '</div></section>' : '') + '</div>';
  dialog.style.setProperty('--station-color', station.color);
  dialog.showModal();
  dialog.scrollTop = 0;
  $('case-stage').append(stage);
  const replay = $('case-replay');
  replay.hidden = !stage.hasAttribute('data-live');
  replay.addEventListener('click', () => {
    if (!animated) setMotion(true);
    model?.replay();
  });
  if (animated) playCaseEntrance(origin);
  model?.refresh();
  updateCaseProgress();
  $('case-close').focus({ preventScroll: true });
}

function closeCase() {
  if (!dialog.open || closing) return;
  clearCaseMotion();
  if (!animated) {
    dialog.close();
    return;
  }
  closing = true;
  dialog.dataset.closing = '';
  Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished)).then(() => dialog.close());
}

$('case-close').addEventListener('click', closeCase);
dialog.addEventListener('scroll', updateCaseProgress, { passive: true });
dialog.addEventListener('load', updateCaseProgress, true);
dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeCase(); });
dialog.addEventListener('close', () => {
  clearCaseMotion();
  stageHome.append(stage);
  caseStation = null;
  closing = false;
  dialog.removeAttribute('data-closing');
  schedule();
  if (caseTrigger?.isConnected) caseTrigger.focus({ preventScroll: true });
});

async function copyEmail() {
  const status = $('copy-result');
  try {
    await navigator.clipboard.writeText(email);
    status.textContent = 'Email address copied.';
  } catch {
    status.textContent = email;
  }
}

$('station-actions').addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (button.dataset.action === 'start') go(1);
  if (button.dataset.action === 'case') openCase(button);
  if (button.dataset.action === 'copy') void copyEmail();
});

route.addEventListener('click', (event) => {
  const stop = event.target.closest('[data-stop]');
  if (!stop) return;
  event.preventDefault();
  go(Number(stop.dataset.stop));
});
document.querySelector('.wordmark').addEventListener('click', (event) => { event.preventDefault(); go(0); });
$('previous').addEventListener('click', () => go(current - 1));
$('next').addEventListener('click', () => go(current + 1));
window.addEventListener('keydown', (event) => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.target === canvas) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    go(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
window.addEventListener('hashchange', () => {
  const index = stations.findIndex((station) => '#' + station.id === location.hash);
  if (index >= 0) go(index, false);
});

async function startModel() {
  const still = $('stage-still');
  function setAvailable(available) {
    stage.toggleAttribute('data-live', available);
    const hasStill = still.complete && still.naturalWidth > 0;
    still.hidden = available || !hasStill;
    canvas.tabIndex = available ? 0 : -1;
    canvas.setAttribute('aria-hidden', String(!available));
    $('stage-mode').textContent = available ? 'Live 3D exhibit' : 'Exhibit illustration';
    const replay = $('case-replay');
    if (replay) replay.hidden = !available;
  }

  still.addEventListener('load', () => {
    if (!stage.hasAttribute('data-live')) still.hidden = false;
  });

  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) {
      setAvailable(false);
      return;
    }
    const { buildExhibition } = await import('./world.js');
    model = buildExhibition(canvas, context, () => caseStation ?? actual, () => animated, setAvailable);
    model.refresh();
  } catch (error) {
    console.info('Using the exhibition illustrations.', error);
    setAvailable(false);
  }
}

$('stage-still').addEventListener('error', (event) => { event.target.hidden = true; });
const initial = stations.findIndex((station) => '#' + station.id === location.hash);
if (initial > 0) go(initial, false);
updateScroll();
void startModel();
