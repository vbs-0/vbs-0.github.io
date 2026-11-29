/*
PAPER SPEC — vbs portfolio world
BRIEF      A developer portfolio for Veerabhadra Swami (vbs), an engineer from India. Must have: the classic portfolio
           order (hello, three featured projects, more projects, about, experience, contact), real readable text in DOM
           paper panels, scroll-driven. Mood: warm, crafted, confident, a little playful. No user reference images; the
           user's mark is a black-and-white eagle (kept exact, only as a printed postage stamp / panel image).
SUBJECT    One winding pop-up paper road through eight small dioramas, one per section, each the project's own place:
           a maker's workshop (hello), a household street with coin stacks (PAM, finance), a college with a clock
           (StudEase, fees), two radio towers swapping signals over a lattice of crystals (QuantumLink, post-quantum),
           a tinkerer's yard (more projects), an eagle on a rock by a neem tree (about), milestones on the road
           (experience), a red post office (contact). The twist: the road itself is a kolam-chalked lane, and each place
           pops up from flat only when the camera reaches it.
STOCK      matte cardstock for every piece, light fibre (paper 0.6); the ground a pale sandy wove sheet.
PALETTE    ground #d9cdb3 / #c9bb9c (light/dark), road #efe3c8, lead family: indigo #3c4f8c #5a6fae + marigold #e1972f
           #c97a1d, accents vermilion #c4452c, teal #3e8a80, leaf #6f8f52 #4f7046 (muted), cream #f3e7cc, ink #2f2419,
           shadow tint warm umber #5a3a24, haze #e7dcc4.
LIGHT      warm key #ffdcb2 from upper left (azimuth ~-50 deg off camera, elevation ~50 deg), frontal fill ~0.3, umber
           shadows; day only.
LENS       fov 26, pitch 44-48, sharp band ~40 % around the current diorama, blur to ~14 px at 1080p.
FORMAT     the browser window (16:9 desktop authored; on narrow screens the diorama sits in the top half, the panel below).
GROUND     sandy paper, two washes, a torn pale road with chalk kolam dots along it, a rangoli at the workshop, printed
           crop rows in the yard, a printed courtyard at the college.
LAYOUT     the road snakes left->right through eight stations 30 units apart; groups of 4-8 different pieces each;
           neem trees, coconut palms, bushes, marigold beds and rocks fill between them.
MOTION     autoOpen off; each station's pieces rise (staggered 0.05 s, nearest first) when the camera arrives; idle sway
           on trees; the camera glides along the road from the scroll position, smoothed, with a gentle orbit.
LIFE       birds crossing, butterflies at marigold beds, neem leaves falling, chimney puffs, cloud shadows.
TYPES      crosses: neem, palm, radio towers; box folds: houses, workshop, college, post office; prism: crystals;
           layered/stack: none; cards: everything else (drawnPiece prints).
SOUND      none (page UI).
BANNED     look.md 12 tells; flat vector fills; countryside example pieces; a horizon or sky.
QA         a still at each station on desktop 1440x900 and phone 390x844; no page errors.
*/
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { polarCameraPos } from 'papercraft/lib/paper-motion.js';
import { createHarness } from './harness.js';

export const C = {
  ground: '#d9cdb3', groundB: '#c9bb9c', road: '#efe3c8', indigo: '#3c4f8c', indigoL: '#5a6fae', mari: '#e1972f', mariD: '#c97a1d',
  verm: '#c4452c', teal: '#3e8a80', leaf: '#6f8f52', leafD: '#4f7046', cream: '#f3e7cc', ink: '#2f2419', wood: '#8a5a34',
  terra: '#b9573a', ochre: '#d7a84a', pink: '#d98a8f', stone: '#b5a68a', gold: '#d9a73a',
};

// stations along the road (x, z): one per page section
export const STATIONS = [[0, 0], [32, -12], [64, 2], [96, -14], [128, 0], [160, -12], [192, 2], [224, -10]];
const roadZ = (x) => {               // the road passes just in front of each station, bending twice between them
  const i = Math.max(0, Math.min(STATIONS.length - 2, Math.floor(x / 32)));
  const [x0, z0] = STATIONS[i], [x1, z1] = STATIONS[i + 1], t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
  const s = t * t * (3 - 2 * t);
  return z0 + (z1 - z0) * s + 6.5 + Math.sin(x * 0.19) * 1.2;
};

performance.mark('seam:import');
const H = createHarness({
  ground: C.ground, stock: '#f6eedc', autoOpen: false, roam: true, crossTurn: 40,
  bounds: { x0: -40, x1: 262, z0: -46, z1: 30 },
  view: { pitch: 46, dist: 40, target: [0, 1.5, 0] },
  light: { leak: '#5a3a24' },
});
export { H };
const D = P2.draw2;
let rnd = P2.rng(11);
const between = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];

performance.mark('seam:harness');
/* ───────── the printed ground ───────── */
await new Promise((r) => setTimeout(r, 0));
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, band, ribbon, drifts }) => {
  washes([C.groundB, C.groundB, '#d3c39f', '#ddd0b2', '#c6b996']);
  const roadX = (z) => z; // band() takes x(z); our road runs along x, so print it as quads instead
  void roadX; void band;
  // road: torn pale strip, a worn centre, chalk kolam dots and a few loops at the edges
  const top = [], bot = [];
  for (let x = -40; x <= 262; x += 1) { const z = roadZ(x), w = 2.1 + Math.sin(x * 0.37) * 0.15; top.push([x, z - w]); bot.push([x, z + w]); }
  torn([...top, ...bot.reverse()], C.road);
  g.fillStyle = P2.rgba('#fbf3df', 0.5);
  g.beginPath(); for (let x = -40; x <= 262; x += 1) { const z = roadZ(x); x === -40 ? g.moveTo(X(x), Z(z - 0.8)) : g.lineTo(X(x), Z(z - 0.8)); }
  for (let x = 262; x >= -40; x -= 1) g.lineTo(X(x), Z(roadZ(x) + 0.8)); g.closePath(); g.fill();
  for (let x = -38; x < 260; x += 1.4) {           // kolam dots along both edges
    for (const s of [-1, 1]) { const z = roadZ(x) + s * 1.65; g.fillStyle = P2.rgba('#fffaf0', 0.85); g.beginPath(); g.arc(X(x), Z(z), 0.11 * ppu, 0, 7); g.fill(); }
  }
  for (let x = -36; x < 260; x += 5.6) {           // small kolam loops between the dots
    const z = roadZ(x) + 1.65; g.strokeStyle = P2.rgba('#fffaf0', 0.75); g.lineWidth = 0.08 * ppu;
    g.beginPath(); g.ellipse(X(x + 0.7), Z(z), 0.55 * ppu, 0.3 * ppu, 0, 0, 7); g.stroke();
  }
  // a rangoli outside the workshop: rings of petals in marigold, vermilion and indigo
  const [hx, hz] = [STATIONS[0][0] - 4.5, STATIONS[0][1] + 3.2];
  for (const [rr, col, n] of [[2.3, C.indigo, 18], [1.7, C.mari, 14], [1.1, C.verm, 10], [0.5, C.cream, 6]]) {
    for (let k = 0; k < n; k++) { const a = k / n * 6.283; g.fillStyle = P2.rgba(col, 0.88); P2.fillLeaf(g, X(hx + Math.cos(a) * rr), Z(hz + Math.sin(a) * rr * 0.9), 0.7 * ppu, a, 0.45); }
  }
  // the college courtyard: a torn ochre square with a chalked grid
  const [cx, cz] = STATIONS[2];
  torn([[cx - 9, cz - 4], [cx + 9, cz - 4], [cx + 9, cz + 4.4], [cx - 9, cz + 4.4]], P2.rgba('#e7d5a8', 0.9));
  g.strokeStyle = P2.rgba('#fff7e4', 0.6); g.lineWidth = 0.08 * ppu;
  for (let x = cx - 8; x <= cx + 8; x += 2) { g.beginPath(); g.moveTo(X(x), Z(cz - 3.6)); g.lineTo(X(x), Z(cz + 4)); g.stroke(); }
  // the tinkerer's yard: crop rows (smart crop) and a dirt race track (RL car)
  const [yx, yz] = STATIONS[4];
  torn([[yx + 3, yz - 9], [yx + 13, yz - 10], [yx + 14, yz - 2], [yx + 4, yz - 1]], P2.rgba('#b99462', 0.85));
  g.strokeStyle = P2.rgba('#6f5332', 0.55); g.lineWidth = 0.3 * ppu;
  for (let k = 0; k < 7; k++) { const z = yz - 9 + k * 1.15; g.beginPath(); g.moveTo(X(yx + 4), Z(z + 0.3)); g.lineTo(X(yx + 13), Z(z - 0.2)); g.stroke(); }
  g.strokeStyle = P2.rgba('#a3825a', 0.9); g.lineWidth = 1.4 * ppu;
  g.beginPath(); g.ellipse(X(yx - 7), Z(yz - 5), 5.2 * ppu, 2.8 * ppu, 0.1, 0, 7); g.stroke();
  g.strokeStyle = P2.rgba('#fff3dc', 0.8); g.lineWidth = 0.08 * ppu; g.setLineDash([0.5 * ppu, 0.4 * ppu]);
  g.beginPath(); g.ellipse(X(yx - 7), Z(yz - 5), 5.2 * ppu, 2.8 * ppu, 0.1, 0, 7); g.stroke(); g.setLineDash([]);
  // grass ticks and tiny flowers gathered in drifts, kept off the road
  drifts((x, y) => {
    const wx = x / ppu + H.bounds.x0, wz = y / ppu + H.bounds.z0;
    if (Math.abs(wz - roadZ(wx)) < 2.6) return;
    if (r() < 0.8) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#7d8a52' : '#9a9a5e', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 5 - r() * 4); g.stroke(); }
    else { g.fillStyle = r() < 0.5 ? '#f3e6c8' : C.mari; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2, y + Math.sin(t) * 2, 1.5, 0, 7); g.fill(); } }
  });
});

performance.mark('seam:ground');
/* ───────── pieces: every outline + print designed for this world ───────── */
const R = (seed) => P2.rng(seed);
// small printed text on a card (y-up print space)
const text = (g, s, x, y, size, color, { font = 'Georgia, serif', weight = 700, align = 'center' } = {}) => {
  g.save(); g.scale(1, -1); g.fillStyle = color; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, -y); g.restore();
};

const K = {
  // neem: a stout trunk forking into three limbs, a crown of 4-6 overlapping lobes in two greens, cream blossom clusters
  neem: (s = 1) => { const seed = Math.floor(rnd() * 1e6); return P2.drawnPiece((g, ink) => {
    const r = R(seed), w = 5.2 * s, h = 7.6 * s;
    g.fillStyle = ink('#6b4a2f'); P2.fillLimb(g, 0, 0, 0, h * 0.25, 0, h * 0.42, w * 0.13, w * 0.07); P2.fillLimb(g, 0, h * 0.3, -w * 0.15, h * 0.42, -w * 0.28, h * 0.55, w * 0.06, w * 0.03); P2.fillLimb(g, 0, h * 0.32, w * 0.15, h * 0.45, w * 0.26, h * 0.58, w * 0.06, w * 0.03);
    g.fillStyle = ink(C.leafD); for (let k = 0; k < 5; k++) D.ell(g, (k - 2) * w * 0.17 + (r() - 0.5) * 0.3, h * (0.58 + (k % 2) * 0.12) + r() * 0.3, w * 0.24, h * 0.18);
    g.fillStyle = ink(C.leaf); for (let k = 0; k < 4; k++) D.ell(g, (k - 1.5) * w * 0.16 + (r() - 0.5) * 0.3, h * (0.7 + (k % 2) * 0.1), w * 0.18, h * 0.13);
    g.fillStyle = ink('#8fae68'); for (let k = 0; k < 18; k++) { const a = r() * 6.28, rr = Math.sqrt(r()); P2.fillLeaf(g, Math.cos(a) * w * 0.4 * rr, h * 0.7 + Math.sin(a) * h * 0.2 * rr, w * 0.14, a, 0.38); }
    g.fillStyle = ink(C.cream, 'print'); for (let k = 0; k < 7; k++) { const x = (r() - 0.5) * w * 0.7, y = h * (0.6 + r() * 0.28); for (let q = 0; q < 4; q++) D.ell(g, x + Math.cos(q * 1.6) * 0.09, y + Math.sin(q * 1.6) * 0.09, 0.08, 0.08); }
  }, { w: 7.4 * s, h: 9.4 * s, name: 'neem' }); },
  // coconut palm: a leaning ringed trunk, a crown of fat fronds, a cluster of nuts
  palm: (s = 1) => { const seed = Math.floor(rnd() * 1e6); return P2.drawnPiece((g, ink) => {
    const r = R(seed), h = 8 * s, lean = (r() - 0.5) * 1.2 * s;
    g.fillStyle = ink('#9a7448'); P2.fillLimb(g, 0, 0, lean * 0.2, h * 0.5, lean, h * 0.82, 0.42 * s, 0.24 * s);
    g.fillStyle = ink('#6e512f', 'print'); for (let k = 1; k < 9; k++) { const t = k / 9, [x, y] = P2.limbPoint(0, 0, lean * 0.2, h * 0.5, lean, h * 0.82, t); D.rect(g, x - 0.3 * s * (1 - t * 0.4), y, 0.6 * s * (1 - t * 0.4), 0.06 * s); }
    for (const [col, n, L] of [[C.leafD, 7, 2.6], [C.leaf, 6, 2.1]]) { g.fillStyle = ink(col); for (let k = 0; k < n; k++) { const a = Math.PI * (0.05 + 0.9 * k / (n - 1)) + (r() - 0.5) * 0.2; P2.fillLeaf(g, lean, h * 0.84, L * s, a, 0.26); } }
    g.fillStyle = ink(C.leafD); D.ell(g, lean, h * 0.84, 0.55 * s, 0.4 * s);
    g.fillStyle = ink('#7a5a2e'); for (let k = 0; k < 3; k++) D.ell(g, lean + (k - 1) * 0.28 * s, h * 0.78, 0.22 * s, 0.22 * s);
  }, { w: 8.6 * s, h: 10.4 * s, name: 'palm' }); },
  bush: (s = 1) => { const seed = Math.floor(rnd() * 1e6), col = pick([C.leafD, C.leaf, C.teal]); return P2.drawnPiece((g, ink) => {
    const r = R(seed), w = 4 * s;
    g.fillStyle = ink(P2.shade(col, -0.1)); for (let k = 0; k < 5; k++) D.ell(g, (k - 2) * w * 0.17, w * 0.25 + (k % 2) * 0.2 * s, w * 0.24, w * 0.24);
    g.fillStyle = ink(P2.mix(col, '#e8dcb0', 0.35)); for (let k = 0; k < 3; k++) D.ell(g, (k - 1) * w * 0.2, w * 0.2, w * 0.18, w * 0.15);
    const fl = pick([C.mari, C.verm, C.pink, C.cream]);
    g.fillStyle = ink(fl, 'print'); for (let k = 0; k < 8; k++) { const x = (r() - 0.5) * w * 0.8, y = w * (0.15 + r() * 0.32); for (let q = 0; q < 5; q++) D.ell(g, x + Math.cos(q * 1.26) * 0.1 * s, y + Math.sin(q * 1.26) * 0.1 * s, 0.08 * s, 0.08 * s); }
    g.fillStyle = ink(P2.shade(col, -0.3)); D.rect(g, -w * 0.45, 0, w * 0.9, w * 0.08);
  }, { w: 4.8 * s, h: 2.6 * s, name: 'bush' }); },
  marigolds: () => { const seed = Math.floor(rnd() * 1e6); return P2.drawnPiece((g, ink) => {
    const r = R(seed);
    g.fillStyle = ink('#5d7a45'); for (let k = 0; k < 6; k++) D.ell(g, (k - 2.5) * 0.55, 0.45, 0.42, 0.45);
    for (const col of [C.mari, C.mariD, C.verm]) { g.fillStyle = ink(col); for (let k = 0; k < 4; k++) D.ell(g, (r() - 0.5) * 3, 0.65 + r() * 0.5, 0.26, 0.24); }
    g.fillStyle = ink('#7a3a14', 'print'); for (let k = 0; k < 10; k++) D.ell(g, (r() - 0.5) * 3, 0.65 + r() * 0.5, 0.05, 0.05);
  }, { w: 3.8, h: 1.5, name: 'marigolds' }); },
  rock: (s = 1) => { const seed = Math.floor(rnd() * 1e6); return P2.drawnPiece((g, ink) => {
    const r = R(seed), w = 3 * s;
    g.fillStyle = ink(C.stone); D.poly(g, [[-w / 2, 0], [w / 2, 0], [w * 0.38, w * 0.38], [w * 0.05, w * 0.55], [-w * 0.32, w * 0.42]]);
    g.fillStyle = ink(P2.shade(C.stone, -0.18)); D.poly(g, [[w * 0.08, 0], [w / 2, 0], [w * 0.38, w * 0.38], [w * 0.12, w * 0.3]]);
    g.fillStyle = ink(P2.shade(C.stone, 0.18)); D.poly(g, [[-w * 0.3, w * 0.38], [w * 0.02, w * 0.5], [-w * 0.05, w * 0.3]]);
    g.fillStyle = ink('#7f9a55'); D.ell(g, -w * 0.2, w * 0.09, w * 0.2, w * 0.07); void r;
  }, { w: 3.4 * s, h: 2 * s, name: 'rock' }); },
  person: (shirt, wrap) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(wrap); D.rect(g, -0.32, 0, 0.64, 1.0, 0.08);
    g.fillStyle = ink(shirt); D.rect(g, -0.42, 0.9, 0.84, 1.0, 0.18);
    g.fillStyle = ink('#9a6a46'); D.ell(g, 0, 2.2, 0.36, 0.4);
    g.fillStyle = ink('#2a1e14'); D.ell(g, 0, 2.42, 0.38, 0.22);
    g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.05, 1.1, 0.1, 0.7);
    g.fillStyle = ink('#2a1e14', 'print'); D.ell(g, -0.12, 2.2, 0.04, 0.05); D.ell(g, 0.12, 2.2, 0.04, 0.05);
  }, { w: 1.2, h: 2.75, name: 'person' }),
  rickshaw: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#2c2a26'); D.ell(g, -1.1, 0.4, 0.42, 0.42); D.ell(g, 1.2, 0.4, 0.42, 0.42);
    g.fillStyle = ink('#e7c13b'); D.poly(g, [[-1.6, 0.55], [1.7, 0.55], [1.9, 1.3], [1.4, 2.55], [-1.3, 2.55], [-1.7, 1.3]]);
    g.fillStyle = ink('#2f6d4f'); D.poly(g, [[-1.7, 0.55], [1.8, 0.55], [1.85, 1.15], [-1.75, 1.15]]);
    g.fillStyle = ink('#22201d'); D.poly(g, [[-1.45, 2.45], [1.5, 2.45], [1.6, 2.75], [-1.5, 2.75]]);
    g.fillStyle = ink('#bfd6d8', 'print'); D.poly(g, [[0.3, 1.35], [1.25, 1.35], [1.05, 2.25], [0.3, 2.25]]);
    g.fillStyle = ink('#9c9488', 'print'); D.ell(g, -1.1, 0.4, 0.16, 0.16); D.ell(g, 1.2, 0.4, 0.16, 0.16);
  }, { w: 4.2, h: 3, name: 'rickshaw' }),
  coins: (n) => P2.drawnPiece((g, ink) => {
    for (let k = 0; k < n; k++) { g.fillStyle = ink(k % 2 ? C.gold : P2.shade(C.gold, -0.12)); D.rect(g, -0.75 + Math.sin(k) * 0.05, k * 0.26, 1.5, 0.28, 0.12); }
    g.fillStyle = ink(P2.shade(C.gold, 0.25)); D.ell(g, 0, n * 0.26 + 0.05, 0.75, 0.18);
    g.fillStyle = ink('#8a5e18', 'print'); text(g, '₹', 0, n * 0.26 + 0.05, 0.3, '#7a5214');
  }, { w: 1.8, h: n * 0.26 + 0.6, name: 'coins' }),
  // a paper bar chart: PAM's true spend vs naive ledger
  chart: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.cream); D.rect(g, -2, 0, 4, 3.4, 0.12);
    g.fillStyle = ink(C.teal); D.rect(g, -1.4, 0.4, 0.8, 1.2, 0.05);
    g.fillStyle = ink(C.verm); D.rect(g, -0.3, 0.4, 0.8, 2.6, 0.05);
    g.fillStyle = ink(C.mari); D.rect(g, 0.8, 0.4, 0.8, 1.8, 0.05);
    g.fillStyle = ink(C.ink, 'print'); D.rect(g, -1.7, 0.33, 3.4, 0.06);
  }, { w: 4.2, h: 3.6, name: 'chart' }),
  // radio tower: an open lattice cut (holes are part of the drawing via thin bars), a dish, a red beacon
  tower: (h = 9) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#6d6a73'); D.poly(g, [[-1.3, 0], [-0.95, 0], [-0.12, h], [-0.32, h]]); D.poly(g, [[1.3, 0], [0.95, 0], [0.12, h], [0.32, h]]);
    for (let k = 1; k < 8; k++) { const y = h * k / 8, wd = 1.15 * (1 - y / h) + 0.2; D.rect(g, -wd, y, wd * 2, 0.12); D.poly(g, [[-wd, y], [-wd + 0.16, y], [wd - 0.05, y + h / 8], [wd - 0.2, y + h / 8]]); }
    g.fillStyle = ink(C.cream); D.ell(g, 0.55, h * 0.72, 0.65, 0.7);
    g.fillStyle = ink(C.verm); D.ell(g, 0, h + 0.15, 0.28, 0.28);
    g.fillStyle = ink(C.indigo, 'print'); D.ell(g, 0.55, h * 0.72, 0.3, 0.32);
  }, { w: 3, h: h + 0.6, name: 'tower' }),
  // signal arcs between the towers
  arcs: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.mari); for (let k = 0; k < 3; k++) { const r0 = 0.5 + k * 0.55; g.beginPath(); g.arc(0, 0.35, r0 + 0.22, 0.25 * Math.PI, 0.75 * Math.PI); g.arc(0, 0.35, r0, 0.75 * Math.PI, 0.25 * Math.PI, true); g.closePath(); g.fill(); }
    g.fillStyle = ink(C.verm); D.ell(g, 0, 0.35, 0.3, 0.3); D.rect(g, -0.09, 0.35, 0.18, 1.8);
  }, { w: 4.2, h: 2.6, name: 'arcs' }),
  shield: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.indigo); D.poly(g, [[0, 0], [1.5, 1.3], [1.5, 3.1], [0, 3.5], [-1.5, 3.1], [-1.5, 1.3]]);
    g.fillStyle = ink(C.indigoL); D.poly(g, [[0, 0.4], [1.15, 1.45], [1.15, 2.85], [0, 3.15], [-1.15, 2.85], [-1.15, 1.45]]);
    g.fillStyle = ink(C.mari); D.rect(g, -0.55, 1.1, 1.1, 0.95, 0.12);
    g.fillStyle = ink(C.cream); g.beginPath(); g.arc(0, 2.05, 0.4, 0, Math.PI); g.arc(0, 2.05, 0.24, Math.PI, 0, true); g.closePath(); g.fill();
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0, 1.6, 0.11, 0.13);
  }, { w: 3.2, h: 3.6, name: 'shield' }),
  phone: (screen, label) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#25262b'); D.rect(g, -1, 0, 2, 3.8, 0.28);
    g.fillStyle = ink(screen); D.rect(g, -0.82, 0.32, 1.64, 3.15, 0.1);
    g.fillStyle = ink(C.cream, 'print'); for (let k = 0; k < 5; k++) D.rect(g, -0.6, 2.9 - k * 0.45, 0.9 + (k % 3) * 0.2, 0.12, 0.05);
    text(g, label, 0, 0.75, 0.32, '#fff6e2', { font: 'monospace' });
  }, { w: 2.2, h: 4, name: 'phone' }),
  monitor: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#5a5550'); D.rect(g, -0.25, 0, 0.5, 0.9); D.rect(g, -0.9, 0, 1.8, 0.18, 0.06);
    g.fillStyle = ink('#25262b'); D.rect(g, -1.8, 0.8, 3.6, 2.4, 0.15);
    g.fillStyle = ink('#2f6d73'); D.rect(g, -1.6, 1.0, 3.2, 2.0, 0.08);
    g.fillStyle = ink(C.mari, 'print'); for (let k = 0; k < 4; k++) D.rect(g, -1.4, 2.7 - k * 0.42, 1.2 + (k % 2) * 0.9, 0.14, 0.05);
  }, { w: 3.8, h: 3.4, name: 'monitor' }),
  bridgeArc: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.verm); g.beginPath(); g.arc(0, 0, 3.2, 0, Math.PI); g.arc(0, 0, 2.7, Math.PI, 0, true); g.closePath(); g.fill();
    g.fillStyle = ink(C.cream, 'print'); for (let k = 0; k < 9; k++) { const a = Math.PI * (k + 0.5) / 9; D.ell(g, Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0.1, 0.1); }
  }, { w: 6.6, h: 3.4, name: 'bridgeArc' }),
  robot: (body) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4a4a52'); D.rect(g, -0.6, 0, 0.35, 0.9); D.rect(g, 0.25, 0, 0.35, 0.9);
    g.fillStyle = ink(body); D.rect(g, -0.9, 0.8, 1.8, 1.5, 0.25);
    g.fillStyle = ink(P2.shade(body, 0.2)); D.rect(g, -0.75, 2.2, 1.5, 1.1, 0.3);
    g.fillStyle = ink('#4a4a52'); D.rect(g, -0.05, 3.2, 0.1, 0.45); g.fillStyle = ink(C.verm); D.ell(g, 0, 3.7, 0.15, 0.15);
    g.fillStyle = ink('#22201d', 'print'); D.ell(g, -0.32, 2.75, 0.14, 0.16); D.ell(g, 0.32, 2.75, 0.14, 0.16);
    g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.5, 1.2, 1, 0.45, 0.08);
  }, { w: 2, h: 3.9, name: 'robot' }),
  car: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#25262b'); D.ell(g, -1.1, 0.38, 0.4, 0.4); D.ell(g, 1.1, 0.38, 0.4, 0.4);
    g.fillStyle = ink(C.verm); D.poly(g, [[-1.9, 0.5], [1.9, 0.5], [1.95, 1.05], [0.6, 1.25], [0.1, 1.75], [-1, 1.75], [-1.95, 1.05]]);
    g.fillStyle = ink('#bfd6d8', 'print'); D.poly(g, [[-0.85, 1.25], [0, 1.25], [-0.15, 1.6], [-0.85, 1.6]]);
    g.fillStyle = ink(C.cream, 'print'); D.ell(g, 1.2, 0.9, 0.3, 0.26); text(g, '7', 1.2, 0.9, 0.36, C.ink);
  }, { w: 4.2, h: 2, name: 'car' }),
  notebook: (col, label) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(col); D.rect(g, -0.9, 0, 1.8, 2.4, 0.08);
    g.fillStyle = ink(C.cream); D.rect(g, -0.6, 1.4, 1.2, 0.6, 0.05);
    g.fillStyle = ink(P2.shade(col, -0.3), 'print'); D.rect(g, -0.9, 0, 0.18, 2.4);
    text(g, label, 0, 1.7, 0.3, C.ink, { font: 'monospace' });
  }, { w: 2, h: 2.6, name: 'notebook' }),
  eagle: () => P2.drawnPiece((g, ink) => {
    const wing = (side, col, k) => { g.fillStyle = ink(col); for (let f = 0; f < 6; f++) { const a = side > 0 ? 0.25 + f * 0.16 : Math.PI - 0.25 - f * 0.16; P2.fillLeaf(g, side * 0.35, 1.9, (2.6 - f * 0.22) * k, a, 0.22); } };
    wing(-1, '#3a2c22', 1); wing(1, '#3a2c22', 1);                                     // primaries
    wing(-1, '#6a4a30', 0.68); wing(1, '#6a4a30', 0.68);                               // coverts, a step lighter
    g.fillStyle = ink(C.cream); D.poly(g, [[-0.35, 0.35], [0.35, 0.35], [0.5, 0], [-0.5, 0]]);        // white tail fan
    g.fillStyle = ink('#4a3426'); D.ell(g, 0, 1.4, 0.55, 1.05);                                         // body
    g.fillStyle = ink(C.cream); D.ell(g, 0, 2.55, 0.45, 0.42);                                          // white head
    g.fillStyle = ink(C.mari); D.poly(g, [[0.3, 2.62], [0.85, 2.45], [0.32, 2.38]]);                    // beak
    g.fillStyle = ink(C.mari); D.rect(g, -0.25, 0.3, 0.14, 0.35); D.rect(g, 0.12, 0.3, 0.14, 0.35);   // talons
    g.fillStyle = ink('#1a140f', 'print'); D.ell(g, 0.18, 2.62, 0.06, 0.06);
    g.fillStyle = ink('#7a5a3e', 'print'); for (let k = 0; k < 5; k++) D.ell(g, (k - 2) * 0.18, 1.2 + (k % 2) * 0.2, 0.08, 0.14);
  }, { w: 6.4, h: 3.6, name: 'eagle' }),
  milestone: (label, sub, col) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#e9e0cc'); g.beginPath(); g.moveTo(-0.9, 0); g.lineTo(0.9, 0); g.lineTo(0.9, 1.6); g.arc(0, 1.6, 0.9, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = ink(col); g.beginPath(); g.moveTo(-0.9, 1.6); g.arc(0, 1.6, 0.9, Math.PI, 0, true); g.closePath(); g.fill();
    g.fillStyle = ink('#cfc4ad'); D.rect(g, -1, 0, 2, 0.25, 0.04);
    text(g, label, 0, 1.15, 0.36, C.ink); text(g, sub, 0, 0.62, 0.2, '#5a4a38', { weight: 400 });
  }, { w: 2.2, h: 2.6, name: 'milestone' }),
  postbox: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#3b3a38'); D.rect(g, -0.6, 0, 1.2, 0.25, 0.04);
    g.fillStyle = ink(C.verm); D.rect(g, -0.5, 0.2, 1.0, 2.0, 0.12); g.beginPath(); g.arc(0, 2.2, 0.5, 0, Math.PI); g.fill();
    g.fillStyle = ink('#9c2f1d'); D.rect(g, -0.55, 2.05, 1.1, 0.16, 0.05);
    g.fillStyle = ink('#2a1e14', 'print'); D.rect(g, -0.3, 1.6, 0.6, 0.08);
    g.fillStyle = ink(C.gold, 'print'); text(g, 'POST', 0, 1.1, 0.22, '#f3d68a');
  }, { w: 1.4, h: 2.8, name: 'postbox' }),
  letter: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#f1e6cc'); D.rect(g, -1, 0, 2, 1.3, 0.04);
    g.fillStyle = ink('#e1d2b0'); D.poly(g, [[-1, 1.3], [1, 1.3], [0, 0.55]]);
    g.fillStyle = ink(C.verm); D.ell(g, 0, 0.6, 0.18, 0.18);
    g.fillStyle = ink(C.indigo, 'print'); D.rect(g, 0.55, 0.85, 0.3, 0.32);
  }, { w: 2.2, h: 1.4, name: 'letter' }),
  signpost: (lines) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#7a5232'); D.rect(g, -0.13, 0, 0.26, 3.6);
    lines.forEach(([s, col, dir], k) => {
      const y = 3.1 - k * 0.75; g.fillStyle = ink(col);
      D.poly(g, dir > 0 ? [[-0.5, y - 0.28], [1.6, y - 0.28], [1.95, y], [1.6, y + 0.28], [-0.5, y + 0.28]] : [[0.5, y - 0.28], [-1.6, y - 0.28], [-1.95, y], [-1.6, y + 0.28], [0.5, y + 0.28]]);
      text(g, s, dir > 0 ? 0.65 : -0.65, y, 0.3, C.cream);
    });
  }, { w: 4.2, h: 3.8, name: 'signpost' }),
  flag: (col) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#6a5040'); D.rect(g, -0.07, 0, 0.14, 4.4);
    g.fillStyle = ink(col); D.poly(g, [[0.05, 4.3], [1.9, 4.0], [1.6, 3.65], [1.9, 3.3], [0.05, 3.2]]);
    g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0.85, 3.75, 0.22, 0.22);
  }, { w: 4.2, h: 4.6, name: 'flag' }),
  bunting: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#6a5040'); D.rect(g, -3.1, 0, 0.12, 3.2); D.rect(g, 2.98, 0, 0.12, 3.2); D.rect(g, -3.1, 3.0, 6.2, 0.06);
    [C.mari, C.verm, C.teal, C.indigoL, C.mari, C.verm, C.teal].forEach((c, k) => { g.fillStyle = ink(c); const x = -2.7 + k * 0.9; D.poly(g, [[x - 0.35, 3.03], [x + 0.35, 3.03], [x, 2.35]]); });
  }, { w: 6.4, h: 3.3, name: 'bunting' }),
};

/* house prints for box folds: a washed wall, a plinth band, windows with shutters, a door, roof tiles */
const wallPaint = (wall, trim, { door = true, windows = 2, sign = null } = {}) => (P) => {
  const { box, g } = P;
  P.gradient(P2.shade(wall, 0.06), P2.shade(wall, -0.08), 0.4); P.felt(0.5);
  P.layer((gg) => { gg.fillStyle = P2.shade(wall, -0.22); gg.fillRect(box.x0, box.y0, box.w, box.h * 0.14); }, P2.shade(wall, -0.22));
  const ww = box.w / (windows + (door ? 1.4 : 0.6));
  P.layer((gg) => {
    for (let k = 0; k < windows; k++) {
      const x = box.x0 + ww * (0.5 + k * 1.15) + (door && k >= windows / 2 ? ww * 1.2 : 0), y = box.y0 + box.h * 0.42;
      gg.fillStyle = trim; gg.fillRect(x - ww * 0.12, y - box.h * 0.06, ww * 0.84, box.h * 0.4);
    }
  }, trim);
  const panes = (gg, lit) => {
    for (let k = 0; k < windows; k++) {
      const x = box.x0 + ww * (0.5 + k * 1.15) + (door && k >= windows / 2 ? ww * 1.2 : 0), y = box.y0 + box.h * 0.42;
      gg.fillStyle = lit ? '#fff' : '#f3c46a'; gg.fillRect(x, y, ww * 0.6, box.h * 0.28);
      if (!lit) { gg.fillStyle = '#ffe3a0'; gg.fillRect(x + ww * 0.08, y + box.h * 0.16, ww * 0.16, box.h * 0.09); gg.fillStyle = trim; gg.fillRect(x + ww * 0.28, y, ww * 0.04, box.h * 0.28); gg.fillRect(x, y + box.h * 0.13, ww * 0.6, box.h * 0.02); }
    }
  };
  P.draw((gg) => panes(gg, false));
  P.glow((gg) => panes(gg, true));
  if (door) P.layer((gg) => { const x = box.x0 + box.w / 2 - ww * 0.35; gg.fillStyle = trim; gg.fillRect(x, box.y0, ww * 0.7, box.h * 0.62); gg.beginPath(); gg.arc(x + ww * 0.35, box.y0 + box.h * 0.62, ww * 0.35, 0, Math.PI); gg.fill(); }, trim);
  if (sign) P.layer((gg) => { gg.fillStyle = C.cream; gg.fillRect(box.x0 + box.w * 0.18, box.y0 + box.h * 0.8, box.w * 0.64, box.h * 0.16); }, C.cream);
  if (sign) P.draw((gg) => text(gg, sign, box.x0 + box.w / 2, box.y0 + box.h * 0.88, box.h * 0.1, C.ink));
  P.innerShade(P2.shade(wall, -0.5), { alpha: 0.3, blurPx: 10 }); void g;
};
const roofPaint = (col) => (P) => {
  P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0.5);
  P2.scallopTiles(P, P.box, { color: col, rows: 6 });
  P.innerShade(P2.shade(col, -0.5), { alpha: 0.3, blurPx: 8 });
};
const gablePaint = (wall) => (P) => { P.gradient(P2.shade(wall, 0.04), P2.shade(wall, -0.1), 0.3); P.felt(0.5); P.innerShade(P2.shade(wall, -0.5), { alpha: 0.3, blurPx: 8 }); };

/* ───────── placing: every piece belongs to the station nearest it, and rises when the camera gets there ───────── */
const groups = STATIONS.map(() => []);
const stationOf = (x) => Math.max(0, Math.min(STATIONS.length - 1, Math.round(x / 32)));
const put = (piece, o) => { const h = H.popup(piece[0], piece[1], { ...(o.cross ? {} : { yaw: -0.3 + (rnd() - 0.5) * 0.25 }), ...o }); groups[stationOf(o.x)].push(h); return h; };
const house = (x, z, { w = 5, d = 4, wallH = 3.4, roofH = 2.4, wall, trim, roof, yaw = 0, sign = null, windows = 2, chimney = false, seed }) => {
  const node = boxFold({ w, d, wallH, roofH, paper: H.paper, seed, print: H.cardOpts(x, z), paints: { front: wallPaint(wall, trim, { sign, windows }), gable: gablePaint(wall), roof: roofPaint(roof) } });
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: w * 0.5 });
  groups[stationOf(x)].push(h);
  H.glowing(h.group);
  if (chimney) LIFE.chimneys.push([x + w * 0.25, wallH + roofH + 0.4, z - d * 0.4]);
  return h;
};
const LIFE = { chimneys: [], flowers: [] };

const [S0, S1, S2, S3, S4, S5, S6, S7] = STATIONS;
await new Promise((r) => setTimeout(r, 0));
// 0 — hello: the maker's workshop with the vbs signpost, a rangoli, bunting, neem shade
house(S0[0] + 3, S0[1] - 3, { w: 6, d: 4.4, wallH: 3.6, roofH: 2.4, wall: '#e9c98f', trim: C.indigo, roof: C.terra, sign: 'vbs · workshop', windows: 2, chimney: true, seed: 11 });
await new Promise((r) => setTimeout(r, 0));
put(K.signpost([['projects', C.indigo, 1], ['about', C.verm, -1], ['contact', C.teal, 1]]), { x: S0[0] - 7.5, z: S0[1] + 1.5, scale: 1.1 });
await new Promise((r) => setTimeout(r, 0));
put(K.bunting(), { x: S0[0] + 3, z: S0[1] + 1.2, scale: 1 });
await new Promise((r) => setTimeout(r, 0));
put(K.neem(1.15), { x: S0[0] - 11, z: S0[1] - 4, cross: true, sway: 0.7 });
await new Promise((r) => setTimeout(r, 0));
put(K.palm(1), { x: S0[0] + 11, z: S0[1] - 5, cross: true, sway: 0.7 });
await new Promise((r) => setTimeout(r, 0));
put(K.flag(C.indigo), { x: S0[0] - 1.5, z: S0[1] - 5.6 });
await new Promise((r) => setTimeout(r, 0));
put(K.person('#3e8a80', '#f0e2c4'), { x: S0[0] - 2, z: S0[1] + 3.5 });
await new Promise((r) => setTimeout(r, 0));
put(K.marigolds(), { x: S0[0] + 7.5, z: S0[1] + 1.8 }); LIFE.flowers.push([S0[0] + 7.5, 0.8, S0[1] + 1.8]);
await new Promise((r) => setTimeout(r, 0));
put(K.bush(1), { x: S0[0] - 8, z: S0[1] - 2.4 });

await new Promise((r) => setTimeout(r, 0));
// 1 — PAM: a household street, coin stacks, a bar chart, an auto-rickshaw
house(S1[0] - 4, S1[1] - 3, { w: 4.6, d: 3.8, wall: '#d9a07a', trim: '#2f5f64', roof: C.terra, windows: 2, chimney: true, seed: 21 });
house(S1[0] + 3, S1[1] - 4.5, { w: 4.2, d: 3.6, wallH: 4.2, wall: '#a9c3c0', trim: C.verm, roof: '#9c4a34', windows: 2, seed: 23 });
house(S1[0] + 9.5, S1[1] - 2.5, { w: 4.4, d: 3.6, wall: '#e6cf8c', trim: C.indigo, roof: C.terra, sign: 'PAM', windows: 1, seed: 25 });
await new Promise((r) => setTimeout(r, 0));
put(K.coins(7), { x: S1[0] - 8.5, z: S1[1] + 1.2 }); put(K.coins(4), { x: S1[0] - 7.3, z: S1[1] + 1.8 }); put(K.coins(10), { x: S1[0] - 6.2, z: S1[1] + 1.0 });
await new Promise((r) => setTimeout(r, 0));
put(K.chart(), { x: S1[0] + 1.5, z: S1[1] + 1.5 });
await new Promise((r) => setTimeout(r, 0));
put(K.rickshaw(), { x: S1[0] + 7, z: S1[1] + 2.6 });
await new Promise((r) => setTimeout(r, 0));
put(K.person('#c4452c', '#3c4f8c'), { x: S1[0] - 1.5, z: S1[1] + 2.5 });
await new Promise((r) => setTimeout(r, 0));
put(K.marigolds(), { x: S1[0] - 4, z: S1[1] + 1.4 }); LIFE.flowers.push([S1[0] - 4, 0.8, S1[1] + 1.4]);

await new Promise((r) => setTimeout(r, 0));
// 2 — StudEase: a college with a clock on its ridge, a flag, students, books
{
  const x = S2[0], z = S2[1] - 4;
  const node = boxFold({ w: 11, d: 5, wallH: 4.6, roofH: 2.6, paper: H.paper, seed: 31, print: H.cardOpts(x, z), paints: { front: wallPaint('#efe0c0', '#8a3b2a', { sign: 'StudEase College', windows: 4 }), gable: gablePaint('#efe0c0'), roof: roofPaint('#8a3b2a') } });
  const clock = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a3b2a'); D.rect(g, -1, 0, 2, 1.6, 0.1); g.fillStyle = ink(C.cream); D.ell(g, 0, 1.25, 0.95, 0.95); g.fillStyle = ink(C.ink, 'print'); D.rect(g, -0.04, 1.25, 0.08, 0.7); D.rect(g, -0.04, 1.21, 0.55, 0.08); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; D.ell(g, Math.cos(a) * 0.75, 1.25 + Math.sin(a) * 0.75, 0.05, 0.05); } }, { w: 2.2, h: 2.4, name: 'clock' });
  const h = H.popup(null, null, { node, height: 7.2, x, z, yaw: 0, solid: 5 });
  H.popup(clock[0], clock[1], { x: 0, z: 0, parent: node.userData.ridge, order: 0 });
  groups[2].push(h); H.glowing(h.group);
}
await new Promise((r) => setTimeout(r, 0));
put(K.flag(C.mari), { x: S2[0] - 8, z: S2[1] - 1.5 });
await new Promise((r) => setTimeout(r, 0));
put(K.notebook(C.teal, 'fees'), { x: S2[0] + 7.5, z: S2[1] + 2.4 }); put(K.notebook(C.verm, '318 ✓'), { x: S2[0] + 9.2, z: S2[1] + 2.0 });
await new Promise((r) => setTimeout(r, 0));
put(K.person('#3c4f8c', '#f0e2c4'), { x: S2[0] - 3, z: S2[1] + 2.6 }); put(K.person('#e1972f', '#5a6fae'), { x: S2[0] - 1.8, z: S2[1] + 3.0 }); put(K.person('#d98a8f', '#2f6d4f'), { x: S2[0] + 2.5, z: S2[1] + 2.2 });
await new Promise((r) => setTimeout(r, 0));
put(K.neem(1), { x: S2[0] - 12, z: S2[1] - 3, cross: true, sway: 0.7 }); put(K.neem(0.9), { x: S2[0] + 12.5, z: S2[1] - 2, cross: true, sway: 0.7 });

await new Promise((r) => setTimeout(r, 0));
// 3 — QuantumLink: Alice's and Bob's towers, signal arcs, a lattice of crystals, a shield
await new Promise((r) => setTimeout(r, 0));
put(K.tower(9), { x: S3[0] - 8, z: S3[1] - 3, cross: true }); put(K.tower(8), { x: S3[0] + 8, z: S3[1] - 3.5, cross: true });
await new Promise((r) => setTimeout(r, 0));
put(K.arcs(), { x: S3[0] - 4.5, z: S3[1] - 2 }); put(K.arcs(), { x: S3[0] + 4.5, z: S3[1] - 2.4 });
await new Promise((r) => setTimeout(r, 0));
put(K.shield(), { x: S3[0], z: S3[1] + 0.5, scale: 1.2 });
for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {   // the lattice: hexagonal crystals on a skewed grid
  const x = S3[0] - 4 + i * 4 + j * 2, z = S3[1] + 3 + j * 1.8, hgt = 1.4 + ((i + j) % 3) * 0.6, col = [C.indigo, C.indigoL, C.teal][(i + j) % 3];
  const fp = Array.from({ length: 6 }, (_, k) => [Math.cos(k / 6 * 6.283) * 0.7, Math.sin(k / 6 * 6.283) * 0.7]);
  const facet = (c) => (P) => { P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.12), 0.5); P.layer((g) => { const b = P.box; g.fillStyle = P2.shade(c, 0.25); g.fillRect(b.x0 + b.w * 0.15, b.y0, b.w * 0.18, b.h); }, P2.shade(c, 0.25)); P.innerShade(P2.shade(c, -0.5), { alpha: 0.3, blurPx: 6 }); };
  const node = prismFold(fp, { h: hgt, roof: 'pyramid', roofH: 0.9, paper: H.paper, seed: 41 + i * 3 + j, print: H.cardOpts(x, z), paints: { wall: facet(col), roof: facet(P2.shade(col, 0.15)) }, center: true });
  groups[3].push(H.popup(null, null, { node, height: hgt + 0.9, x, z, yaw: 0.3 }));
}

await new Promise((r) => setTimeout(r, 0));
// 4 — the tinkerer's yard: ClipBridge (PC <-> phone over a bridge), Notepad x4, MCP robots, the RL car, crops, TermADB
await new Promise((r) => setTimeout(r, 0));
put(K.monitor(), { x: S4[0] - 1, z: S4[1] - 6 }); put(K.bridgeArc(), { x: S4[0] + 3, z: S4[1] - 6.6 }); put(K.phone('#2f6d73', 'clip'), { x: S4[0] + 7.2, z: S4[1] - 6 });
['kotlin', 'flutter', 'rust', 'no_std'].forEach((l, k) => put(K.notebook([C.mari, C.teal, C.verm, C.indigoL][k], l), { x: S4[0] - 2 + k * 1.6, z: S4[1] + 1.4 + (k % 2) * 0.4 }));
await new Promise((r) => setTimeout(r, 0));
put(K.robot(C.teal), { x: S4[0] - 12.5, z: S4[1] - 1 }); put(K.robot(C.mari), { x: S4[0] - 10.8, z: S4[1] - 0.2 }); put(K.robot(C.indigoL), { x: S4[0] - 9.3, z: S4[1] - 1.2 });
await new Promise((r) => setTimeout(r, 0));
put(K.car(), { x: S4[0] - 9, z: S4[1] - 7.2 });
await new Promise((r) => setTimeout(r, 0));
put(K.phone('#23262d', '$ adb'), { x: S4[0] + 11.5, z: S4[1] + 0.5 });
for (let k = 0; k < 7; k++) { const x = S4[0] + 5 + k * 1.3, z = S4[1] - 8.5 + (k % 3) * 2.3; put(K.marigolds(), { x, z, scale: 0.55 }); }

await new Promise((r) => setTimeout(r, 0));
// 5 — about: the eagle on a rock under a neem, a small home
await new Promise((r) => setTimeout(r, 0));
put(K.rock(1.6), { x: S5[0] - 2, z: S5[1] + 1 });
await new Promise((r) => setTimeout(r, 0));
put(K.eagle(), { x: S5[0] - 2.1, z: S5[1] + 1.3, scale: 1.15 });
house(S5[0] + 6, S5[1] - 3.5, { w: 5, d: 4, wall: '#cfd8c6', trim: C.terra, roof: '#9c4a34', windows: 2, chimney: true, seed: 51 });
await new Promise((r) => setTimeout(r, 0));
put(K.neem(1.25), { x: S5[0] - 9, z: S5[1] - 3, cross: true, sway: 0.7 });
await new Promise((r) => setTimeout(r, 0));
put(K.palm(1.1), { x: S5[0] + 12, z: S5[1] - 1.5, cross: true, sway: 0.7 });
await new Promise((r) => setTimeout(r, 0));
put(K.bush(1.1), { x: S5[0] + 2, z: S5[1] + 2.4 });

await new Promise((r) => setTimeout(r, 0));
// 6 — experience: milestones along the road
[['2017', 'diploma EEE', '#c97a1d'], ['2023', 'B.Tech AI·ML', C.teal], ['2026', 'intern', C.indigoL], ['NOW', 'engineer', C.verm]].forEach(([a, b, c], k) => {
  const x = S6[0] - 9 + k * 6; put(K.milestone(a, b, c), { x, z: roadZ(x) - 2.6, scale: 1.2 });
});
await new Promise((r) => setTimeout(r, 0));
put(K.neem(1), { x: S6[0] - 3, z: S6[1] - 7, cross: true, sway: 0.7 });
await new Promise((r) => setTimeout(r, 0));
put(K.person('#3e8a80', '#f0e2c4'), { x: S6[0] + 7.5, z: roadZ(S6[0] + 7.5) - 1.8 }); put(K.marigolds(), { x: S6[0] - 6, z: S6[1] - 3.5 }); put(K.bush(1), { x: S6[0] + 3, z: S6[1] - 4.5 }); put(K.rock(1), { x: S6[0] - 10.5, z: S6[1] - 3.2 }); put(K.palm(1), { x: S6[0] + 8, z: S6[1] - 7, cross: true, sway: 0.7 });

await new Promise((r) => setTimeout(r, 0));
// 7 — contact: a red post office, a postbox, letters on the way
house(S7[0] + 1, S7[1] - 3.5, { w: 6.4, d: 4.4, wallH: 3.8, wall: '#c9553a', trim: C.cream, roof: '#7d2f20', sign: 'POST · DAK', windows: 2, seed: 71 });
await new Promise((r) => setTimeout(r, 0));
put(K.postbox(), { x: S7[0] - 5.5, z: S7[1] + 1.2, scale: 1.15 });
await new Promise((r) => setTimeout(r, 0));
put(K.letter(), { x: S7[0] - 3.5, z: S7[1] + 2.4 }); put(K.letter(), { x: S7[0] - 1.6, z: S7[1] + 2.9, scale: 0.85 });
await new Promise((r) => setTimeout(r, 0));
put(K.person('#e1972f', '#3c4f8c'), { x: S7[0] + 5.5, z: S7[1] + 2.2 });
await new Promise((r) => setTimeout(r, 0));
put(K.palm(1), { x: S7[0] + 11, z: S7[1] - 2.5, cross: true, sway: 0.7 });
await new Promise((r) => setTimeout(r, 0));
put(K.bunting(), { x: S7[0] + 1, z: S7[1] + 0.8 }); put(K.marigolds(), { x: S7[0] + 7, z: S7[1] + 1.5 }); put(K.letter(), { x: S7[0] + 0.5, z: S7[1] + 3.4, scale: 0.75 }); put(K.bush(0.9), { x: S7[0] - 8.5, z: S7[1] - 2 });

performance.mark('seam:stations');
/* ───────── the fill: groups of different pieces between and behind the stations, off the road ───────── */
await new Promise((r) => setTimeout(r, 0));
rnd = P2.rng(907);
const occupied = [];
for (const [sx, sz] of STATIONS) occupied.push([sx, sz - 1, 13]);
const free = (x, z) => Math.abs(z - roadZ(x)) > 3.4 && !occupied.some(([ox, oz, r]) => Math.hypot(x - ox, (z - oz) * 1.4) < r);
// a few shared prints per kind (print once, stamp many)
const variants = (fn, n) => Array.from({ length: n }, () => { const [pts, paint] = fn(); return [pts, H.printed(pts, paint, { cross: fn.cross })]; });
const VN = Object.assign(() => K.neem(between(0.8, 1.1)), { cross: true }), VP = Object.assign(() => K.palm(between(0.85, 1.1)), { cross: true });
const V = { neem: variants(VN, 2), palm: variants(VP, 2), bush: variants(() => K.bush(between(0.8, 1.2)), 2), rock: variants(() => K.rock(between(0.7, 1.2)), 2), mari: variants(() => K.marigolds(), 2) };
const stamp = (kind, x, z, o = {}) => { const [pts, materials] = pick(V[kind]); const h = H.popup(pts, null, { x, z, materials, effects: 0, ...o }); groups[stationOf(x)].push(h); return h; };
let fillN = 0;
for (let gx = -36; gx < 258; gx += 9.5) for (let gz = -42; gz < 26; gz += 9.5) {
  if (++fillN % 40 === 0) await new Promise((r) => setTimeout(r, 0));
  const x = gx + (rnd() - 0.5) * 4, z = gz + (rnd() - 0.5) * 4;
  if (!free(x, z) || rnd() < 0.4) continue;
  const near = Math.abs(z - roadZ(x)) < 9;
  const r = rnd();
  if (r < 0.28) stamp('neem', x, z, { cross: true, sway: 0.7 });
  else if (r < 0.42) stamp('palm', x, z, { cross: true, sway: 0.7 });
  else if (r < 0.62) { stamp('bush', x, z); if (rnd() < 0.6) stamp('rock', x + 1.8, z + 0.8); }
  else if (r < 0.8 || near) { stamp('mari', x, z); LIFE.flowers.push([x, 0.8, z]); if (rnd() < 0.5) stamp('bush', x - 2, z - 1); }
  else stamp('rock', x, z);
}

performance.mark('seam:fill');
/* ───────── life ───────── */
await new Promise((r) => setTimeout(r, 0));
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34] });
life.fallers({ count: 40, cut: 'leaf', colors: [C.leaf, '#8fae68', C.mari], size: [0.2, 0.3], land: 9 });
life.flock({ size: 5, height: 4, colors: ['#f6f1e6', '#e9e2d4'] });
life.flyers({ count: 10, colors: ['#fff6e0', C.mari, C.indigoL], anchors: LIFE.flowers.slice(0, 40), roam: 1.6 });
life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.2, 0.45], colors: ['#f3e8d2', '#ece0c8'] });
life.cloudShadows({ count: 4 });
life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

/* ───────── camera on the scroll, stations rise as it arrives ───────── */
let want = 0, cur = 0;
export function setProgress(p) { want = Math.max(0, Math.min(STATIONS.length - 1, p)); }
const risen = new Set();
const rise = (i) => { if (risen.has(i) || !groups[i]) return; risen.add(i); const list = groups[i].slice().sort((a, b) => a.order - b.order), n = list.length; list.forEach((h, k) => H.fold(h, true, Math.min(k * 0.05, 1.2 * k / n))); };
H.onRestart(() => { risen.clear(); cur = want; });
const station = (p) => {
  const i = Math.min(STATIONS.length - 2, Math.floor(p)), t = p - i, s = t * t * (3 - 2 * t);
  const [x0, z0] = STATIONS[i], [x1, z1] = STATIONS[i + 1];
  return [x0 + (x1 - x0) * s, z0 + (z1 - z0) * s, t];
};
let lastShadow = null;
H.setCameraController((time, dt, ctx) => {
  cur += (want - cur) * (1 - Math.exp(-3.2 * Math.max(0, dt)));
  for (let i = 0; i <= Math.min(STATIONS.length - 1, Math.round(cur + 0.35)); i++) rise(i);
  const [sx, sz, t] = station(cur);
  const narrow = innerWidth < 900 || innerWidth / innerHeight < 1.1;
  const tgt = narrow ? [sx, 1.4, sz + 7] : [sx - 10.5, 1.6, sz + 0.5];   // the diorama sits right of the panel (desktop) or above it (phone)
  const travel = Math.sin(Math.PI * t);                                  // between stations the camera lifts and pulls back a little
  const azim = -0.32 + Math.sin(cur * 0.9) * 0.12, dist = (narrow ? 50 : 38) + travel * 8, pitch = 46 + travel * 3;
  const pos = polarCameraPos({ target: tgt, azim, pitchDeg: pitch, dist, time, drift: 0.25 });
  ctx.target.set(...tgt); ctx.camera.position.set(...pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(sx, 1.5, sz);
  // the shadow map only needs refitting when the view has actually travelled
  if (!lastShadow || Math.hypot(sx - lastShadow[0], sz - lastShadow[1]) > 14) {
    lastShadow = [sx, sz];
    ctx.fitShadow(ctx.lights, ctx.target);
  }
});

H.start();

performance.mark('seam:done');
if (typeof window !== 'undefined') { const m = (n) => performance.getEntriesByName(n)[0]?.startTime ?? 0; const t = (a, b) => Math.round(m(b) - m(a)); window.__seamPhases = { harness: t('seam:import','seam:harness'), ground: t('seam:harness','seam:ground'), stations: t('seam:ground','seam:stations'), fill: t('seam:stations','seam:fill'), life: t('seam:fill','seam:done') }; }
