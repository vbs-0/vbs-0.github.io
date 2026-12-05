
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { imagePath } from './stations.js';

export const STEP = 16.7;
export const range = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const paint = {
  cream: '#f8ead1', sand: '#c8ab7f', dark: '#233752', navy: '#244277', blue: '#3b68a4',
  vermilion: '#c85a3e', brass: '#d2a64b', yellow: '#f3c863', jade: '#518a74',
  mist: '#abc9cb', lilac: '#9789ba', violet: '#67608f', black: '#242931',
  cobalt: '#315be1', tangerine: '#ee6837', turquoise: '#27a5a2', mint: '#6acdda',
  raspberry: '#cb3664', lime: '#b9cf55', plum: '#6b3986', honey: '#edae32',
};

const palette = [
  { body: '#2a4cbd', mat: '#e3ad35', ink: '#785922', marking: '#fff7d6', parts: ['#f47b47', '#3cc8c1', '#ffe57e'], trail: ['BUILD', 'RUN', 'CHECK'], mark: 'circuit' },
  { body: '#ae3152', mat: '#eb8667', ink: '#9a3d54', marking: '#fff2d2', parts: ['#f7c04b', '#41bcae', '#835ab3'], trail: ['READ', 'MATCH', 'TOTAL'], mark: 'ledger' },
  { body: '#087763', mat: '#80bf9a', ink: '#22664e', marking: '#fff8d8', parts: ['#f1ae57', '#de6586', '#624ea0'], trail: ['FEES', 'RULES', 'BALANCE'], mark: 'ledger' },
  { body: '#6142a1', mat: '#7649b3', ink: '#3f2d77', marking: '#ffd180', parts: ['#43c8d6', '#bada55', '#df628f'], trail: ['SEND', 'SEAL', 'RECEIVE'], mark: 'circuit' },
  { body: '#a96216', mat: '#edbd4e', ink: '#825213', marking: '#fff1cf', parts: ['#ed6a3d', '#3e9e9a', '#55438d'], trail: ['TOOL', 'TEST', 'TRY'], mark: 'track' },
  { body: '#a14442', mat: '#d67a77', ink: '#852e4f', marking: '#ffedc4', parts: ['#f1b846', '#258aa1', '#784eac'], trail: ['2017', '2023', '2026'], mark: 'timeline' },
  { body: '#237481', mat: '#67bcbe', ink: '#246673', marking: '#fbf3d2', parts: ['#ef7653', '#ecbe4f', '#8d66b5'], trail: ['WRITE', 'STAMP', 'SEND'], mark: 'post' },
];
const mats = new Map();
const boxes = new Map();
const loader = new THREE.TextureLoader();
export const textureEvents = new EventTarget();

export function material(color) {
  if (!mats.has(color)) {
    const wood = color === paint.sand || color === paint.cream;
    mats.set(color, new THREE.MeshStandardMaterial({
      color, roughness: wood ? .77 : .64, map: wood ? grain : enamel,
    }));
  }
  return mats.get(color);
}

export function graphic(width, height, draw) {
  const page = document.createElement('canvas');
  page.width = width;
  page.height = height;
  draw(page.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(page);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const grain = graphic(384, 384, (g, w, h) => {
  g.fillStyle = '#f8f6f2';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) {
    const shade = Math.round(228 + 19 * Math.sin(y * .146) + 7 * Math.cos(y * 1.42));
    g.strokeStyle = 'rgba(' + shade + ',' + (shade - 3) + ',' + (shade - 7) + ',.44)';
    g.lineWidth = .7;
    g.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const lineY = y + Math.sin(x * .016 + y * .07) * 2.6 + Math.sin(x * .028 + y * .026) * .6;
      if (x === 0) g.moveTo(x, lineY);
      else g.lineTo(x, lineY);
    }
    g.stroke();
  }
});

const enamel = graphic(192, 192, (g, w, h) => {
  const pixels = g.createImageData(w, h);
  let seed = 719;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const value = 245 + seed % 11;
    pixels.data.set([value, value, value, 255], i);
  }
  g.putImageData(pixels, 0, 0);
});

function artMaterial(texture, lit = false) {
  return lit ? new THREE.MeshStandardMaterial({ map: texture, roughness: .86 })
    : new THREE.MeshBasicMaterial({ map: texture, color: '#e6edf4', toneMapped: false });
}

export function block(parent, w, h, d, color, x = 0, y = 0, z = 0, soft = 0) {
  const key = [w, h, d, soft].join();
  if (!boxes.has(key)) {
    boxes.set(key, soft ? new RoundedBoxGeometry(w, h, d, 2, Math.min(soft, w * .45, h * .45, d * .45))
      : new THREE.BoxGeometry(w, h, d));
  }
  const piece = new THREE.Mesh(boxes.get(key), typeof color === 'string' ? material(color) : color);
  piece.position.set(x, y, z);
  piece.castShadow = piece.receiveShadow = true;
  parent.add(piece);
  return piece;
}

export function disc(parent, r, h, color, x, y, z, segments = 24) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, segments), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function bar(parent, start, end, r, color, sides = 9) {
  const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
  const axis = b.clone().sub(a);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, axis.length(), sides), material(color));
  mesh.position.copy(a.add(b).multiplyScalar(.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function printMaterial(background, draw) {
  return artMaterial(graphic(800, 500, (g, w, h) => {
    g.fillStyle = background; g.fillRect(0, 0, w, h);
    draw(g, w, h);
  }), true);
}

function panel(parent, width, height, front, x, y, z) {
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(width, height), front);
  surface.position.set(x, y, z);
  surface.receiveShadow = true;
  parent.add(surface);
  return surface;
}

function label(text, fill = '#ebdbbb', ink = '#244477') {
  return printMaterial(fill, (g, w, h) => {
    g.strokeStyle = ink; g.lineWidth = 4; g.strokeRect(22, 23, w - 44, h - 46);
    g.fillStyle = ink; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.font = 'bold 141px monospace';
    g.fillText(text, w / 2, h / 2, w - 70);
  });
}

function flatPrint(parent, width, length, front, x, y, z, yaw = 0) {
  const print = panel(parent, width, length, front, x, y, z);
  print.rotation.order = 'YXZ';
  print.rotation.set(-Math.PI / 2, yaw, 0);
  return print;
}

function fastener(parent, x, y, z, front = false, color = paint.brass) {
  const stud = disc(parent, .073, .046, color, x, y, z, 10);
  if (front) {
    stud.rotation.x = Math.PI / 2;
    block(parent, .077, .014, .012, '#695230', x, y, z + .025).rotation.z = -.28;
  } else {
    block(parent, .077, .011, .014, '#695230', x, y + .029, z).rotation.y = -.28;
  }
}

function plank(parent, width, height, x, y, z, text, fill = '#eee0bd', color = paint.navy) {
  const board = block(parent, width, height, .10, paint.sand, x, y, z, .047);
  panel(parent, width - .12, height - .09, label(text, fill, color), x, y, z + .052);
  for (const side of [-1, 1]) fastener(parent, x + side * (width / 2 - .105), y, z + .06, true);
  return board;
}

function draftSurface(theme, title) {
  return printMaterial(theme.mat, (g, w, h) => {
    g.strokeStyle = theme.ink + '72';
    g.lineWidth = 1;
    for (let x = 0; x < w; x += 28) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = theme.marking;
    g.lineWidth = 2;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeRect(22, 22, w - 44, h - 44);
    for (const x of [40, w - 40]) for (const y of [40, h - 40]) {
      g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2);
      g.moveTo(x - 16, y); g.lineTo(x + 16, y); g.moveTo(x, y - 16); g.lineTo(x, y + 16); g.stroke();
    }
    g.font = 'bold 17px monospace';
    g.fillStyle = theme.ink;
    g.fillText(title.toUpperCase(), 62, h - 38);
    g.textAlign = 'right';
    g.fillText('▲', w - 65, h - 38);
    if (theme.mark !== 'circuit') return;
    g.strokeStyle = theme.marking + 'be';
    g.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const y = 73 + i * 39;
      const start = i % 2 ? 46 : w - 46;
      const direction = i % 2 ? 1 : -1;
      const end = start + direction * (116 + i % 3 * 31);
      g.beginPath(); g.moveTo(start, y); g.lineTo(start + direction * 64, y);
      g.lineTo(end, y + 31); g.lineTo(end + direction * 44, y + 31); g.stroke();
      g.beginPath(); g.arc(end + direction * 47, y + 31, 5, 0, Math.PI * 2); g.stroke();
    }
  });
}

function titledBackdrop(theme, title, index) {
  return printMaterial(theme.body, (g, w, h) => {
    g.strokeStyle = theme.marking + '90';
    g.lineWidth = 1.5;
    g.strokeRect(18, 22, w - 36, h - 44);
    g.fillStyle = theme.marking;
    g.font = 'bold 31px sans-serif';
    g.fillText(title.toUpperCase(), 46, 93);
    g.font = 'bold 21px monospace';
    g.textAlign = 'right';
    g.fillText(String(index + 1).padStart(2, '0'), w - 45, 91);
    g.textAlign = 'left';
    const [colorOne, colorTwo, colorThree] = theme.parts;
    [colorOne, colorTwo, colorThree].forEach((tint, i) => {
      const x = 49 + 254 * i;
      g.fillStyle = tint;
      g.fillRect(x, 133, 44, 6);
      g.fillStyle = theme.marking;
      g.font = '17px monospace';
      g.fillText(theme.trail[i], x, 166);
    });
    if (theme.mark === 'ledger') {
      g.strokeStyle = theme.marking + '5b';
      g.lineWidth = 2;
      g.strokeRect(47, 202, 706, 247);
      for (let row = 1; row < 8; row++) {
        g.beginPath(); g.moveTo(47, 202 + row * 31); g.lineTo(753, 202 + row * 31); g.stroke();
      }
      for (const x of [220, 400, 560]) { g.beginPath(); g.moveTo(x, 202); g.lineTo(x, 449); g.stroke(); }
    } else if (theme.mark === 'circuit') {
      g.fillStyle = theme.ink;
      for (let y = 200; y < 450; y += 24) for (let x = 50; x < w - 35; x += 24) {
        g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = colorTwo;
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(49, 400); g.lineTo(102, 400); g.lineTo(172, 290); g.lineTo(259, 290);
      g.lineTo(305, 335); g.lineTo(398, 335); g.lineTo(424, 279); g.lineTo(744, 279); g.stroke();
    } else {
      g.strokeStyle = theme.marking + '60';
      g.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        g.beginPath(); g.moveTo(59, 230 + i * 52); g.lineTo(180, 255 + i * 42); g.lineTo(619, 255 + i * 42); g.lineTo(745, 230 + i * 52); g.stroke();
      }
    }
  });
}

function rearBoard(root, theme, tag, index) {
  const structure = new THREE.Group();
  root.add(structure);
  block(structure, 10.61, 3.18, .23, paint.sand, -.13, 2.03, -3.89, .13);
  block(structure, 10.47, 3.05, .058, theme.body, -.13, 2.03, -3.752, .052);
  panel(structure, 10.32, 2.9, titledBackdrop(theme, tag, index), -.13, 2.03, -3.72);
  for (const x of [-5.12, 4.89]) for (const y of [.62, 3.43]) fastener(structure, x, y, -3.7, true);
  for (const x of [-4.78, 4.54]) {
    block(structure, .38, .25, .96, paint.sand, x, .47, -3.52, .059);
    block(structure, .095, 2.43, .16, theme.parts[0], x, 1.81, -3.67, .034);
  }
  return structure;
}

const codePrint = artMaterial(graphic(800, 500, (g, w, h) => {
  g.fillStyle = '#1a2b46'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#283c5c'; g.fillRect(0, 0, w, 55);
  [paint.vermilion, paint.yellow, '#84be98'].forEach((color, i) => {
    g.fillStyle = color; g.beginPath(); g.arc(28 + i * 23, 28, 6, 0, 7); g.fill();
  });
  g.font = '23px monospace'; g.fillStyle = '#aec2d9'; g.fillText('workbench.ts', 120, 36);
  const lines = ['// Engineering portfolio', '', 'const work = [', "  'PAM',", "  'StudEase',", "  'QuantumLink',", '];', '', 'tour.start(work);'];
  g.font = '28px monospace';
  lines.forEach((line, i) => {
    g.fillStyle = '#7c91af'; g.fillText(i + 1, 32, 98 + i * 42);
    g.fillStyle = i === 0 ? '#91b4c5' : [3, 4, 5].includes(i) ? '#f2cc7b' : '#e9edf3';
    g.fillText(line, 84, 98 + i * 42);
  });
}));

const blueprint = printMaterial('#355e8c', (g, w, h) => {
  g.strokeStyle = '#8ba9c3'; g.lineWidth = 1.15;
  for (let n = 18; n < w; n += 32) { g.beginPath(); g.moveTo(n, 15); g.lineTo(n, h - 15); g.stroke(); }
  for (let n = 17; n < h; n += 32) { g.beginPath(); g.moveTo(15, n); g.lineTo(w - 15, n); g.stroke(); }
  g.strokeStyle = '#d2deea'; g.lineWidth = 4; g.strokeRect(37, 35, w - 74, h - 70);
  for (const [x, y, r] of [[505, 244, 128], [505, 244, 88], [505, 244, 40], [211, 207, 65]]) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  }
  g.beginPath(); g.moveTo(110, 333); g.lineTo(110, 115); g.lineTo(310, 115); g.lineTo(310, 333); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(81, 382); g.lineTo(688, 382); g.moveTo(237, 84); g.lineTo(237, 370); g.moveTo(505, 77); g.lineTo(505, 358); g.stroke();
  g.fillStyle = '#e4e9e8'; g.font = '22px monospace'; g.fillText('VBS / WORKBENCH DRAWING', 75, 440);
});

const graphPaper = printMaterial('#eee0bd', (g, w, h) => {
  g.strokeStyle = '#628a9d'; g.lineWidth = 1;
  for (let x = 20; x < w; x += 25) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 20; y < h; y += 25) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.lineWidth = 5; g.strokeStyle = '#295b86';
  g.beginPath(); g.moveTo(80, 310); g.lineTo(150, 310); g.lineTo(228, 157); g.lineTo(321, 240);
  g.lineTo(470, 240); g.lineTo(535, 124); g.lineTo(692, 124); g.stroke();
});

function screenshotMaterial(file) {
  const texture = loader.load(imagePath(file), () => textureEvents.dispatchEvent(new Event('ready')));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return artMaterial(texture);
}

function monitor(parent, screen, w, h, x, y, z, tilt = 0, laptop = false) {
  const frame = new THREE.Group();
  frame.position.set(x, y, z);
  frame.rotation.y = tilt;
  parent.add(frame);
  if (!laptop) {
    block(frame, w * .36, .11, .73, paint.sand, 0, .065, .04, .06);
    block(frame, .28, .69, .3, paint.navy, 0, .39, -.14, .035);
  }
  const hinge = new THREE.Group();
  hinge.position.set(0, laptop ? .17 : .65, 0);
  frame.add(hinge);
  block(hinge, w, h, .23, paint.cream, 0, h / 2, 0, .09);
  block(hinge, w - .15, h - .17, .1, paint.dark, 0, h / 2, .114, .055);
  const screenRatio = (screen.map?.image?.width || 800) / (screen.map?.image?.height || 500);
  const viewWidth = w - .29;
  const viewHeight = Math.min(h - .32, viewWidth / Math.max(1.2, screenRatio));
  panel(hinge, viewWidth, viewHeight, screen, 0, h / 2 + .035, .169);
  disc(hinge, .027, .019, paint.blue, 0, h - .05, .126).rotation.x = Math.PI / 2;
  return hinge;
}

function deck(parent, tag, theme) {
  block(parent, 11.6, .51, 7.25, paint.sand, 0, -.13, -.42, .2);
  block(parent, 11.58, .21, 7.23, theme.body, 0, .12, -.42, .12);
  block(parent, 11.56, .18, 7.21, paint.cream, 0, .29, -.42, .14);
  for (let index = 0; index < 6; index++) {
    block(parent, 11.33, .008, .014, index % 2 ? '#a8845c' : '#d4ba8b', 0, -.34 + index * .061, 3.207);
  }
  block(parent, 11.08, .027, 6.76, theme.mat, 0, .385, -.46, .08);
  flatPrint(parent, 10.93, 6.65, draftSurface(theme, tag), 0, .4, -.46);
  block(parent, 2.58, .32, .071, paint.sand, 0, .075, 3.24, .023);
  panel(parent, 2.27, .257, label(tag), 0, .078, 3.282);
  for (const x of [-1.14, 1.14]) fastener(parent, x, .09, 3.28, true);
  for (const x of [-5.31, 5.31]) for (const z of [-3.6, 2.65]) fastener(parent, x, .423, z);
  for (let i = 0; i < 3; i++) {
    block(parent, .32, .072, .022, theme.parts[i], 4.13 + i * .45, .16, 3.212, .01);
  }
}

function makeExhibit(station, index) {
  const root = new THREE.Group();
  root.position.x = index * STEP;
  const theme = palette[index];
  deck(root, station.tab.toUpperCase(), theme);
  rearBoard(root, theme, station.tab, index);
  const movable = [];
  const cues = [];
  const add = (position, delay, method, draw, swing = .58) => {
    const piece = new THREE.Group();
    const target = new THREE.Vector3(...position);
    root.add(piece);
    draw(piece);
    movable.push({ piece, target, delay, method, swing });
    return piece;
  };
  const cue = (start, duration, render) => cues.push({ start, duration, render });
  return { root, add, movable, cue, cues, theme };
}

const smooth = (p) => p * p * (3 - 2 * p);
const release = (p) => 1 - (1 - p) ** 3;
const overshoot = (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;

export function poseStation(model, time) {
  for (const { piece, target, delay, method, swing } of model.movable) {
    const p = range((time - delay) / .53);
    const movement = 1 - release(p);
    piece.position.copy(target);
    piece.rotation.set(0, 0, 0);
    if (method === 'hinge') {
      piece.rotation.x = -(1 - overshoot(p)) * swing;
    } else if (method === 'slide') {
      piece.position.x += movement * 2.4;
      piece.position.z -= movement * .63;
    } else if (method === 'lift') {
      piece.position.y -= movement * 1.0;
    } else {
      piece.position.y += (1 - overshoot(p)) * 1.4;
      piece.position.x += movement * .42;
    }
    piece.visible = p > .035;
  }

  for (const { start, duration, render } of model.cues) render(range((time - start) / duration));
}


function indicator(parent, x, y, z, color) {
  disc(parent, .116, .045, paint.brass, x, y, z).rotation.x = Math.PI / 2;
  const light = block(parent, .137, .137, .056, color, x, y, z + .04, .029);
  light.material = light.material.clone();
  light.material.emissive.set(color);
  light.material.emissiveIntensity = 0;
  return light;
}

function chip(parent, x, y, z, w, d, color = paint.turquoise) {
  block(parent, w, .105, d, color, x, y, z, .05);
  const contacts = printMaterial(color, (g, width, height) => {
    g.strokeStyle = '#eec668';
    g.fillStyle = '#edbb53';
    g.lineWidth = 8;
    for (let i = 0; i < 6; i++) {
      const row = 49 + i * 76;
      g.beginPath(); g.moveTo(75, row); g.lineTo(154, row); g.lineTo(223, 250); g.stroke();
      g.beginPath(); g.moveTo(725, row); g.lineTo(646, row); g.lineTo(577, 250); g.stroke();
      for (const col of [75, 725]) { g.beginPath(); g.arc(col, row, 15, 0, Math.PI * 2); g.fill(); }
    }
    g.strokeStyle = '#f5e5b1'; g.lineWidth = 4; g.strokeRect(25, 28, width - 50, height - 56);
  });
  flatPrint(parent, w - .04, d - .04, contacts, x, y + .055, z);
  block(parent, w * .27, .125, d * .46, paint.black, x, y + .111, z, .043);
  for (const side of [-1,1]) for (let j = 0; j < 5; j++) {
    block(parent, .156, .04, .053, paint.brass, x + side * (w * .135 + .055), y + .082, z + (j - 2) * d * .082);
  }
}

function receipt(heading, category) {
  return printMaterial('#ffedca', (g, w, h) => {
    g.fillStyle = '#714143';
    g.font = 'bold 100px monospace'; g.fillText(heading, 64, 155, w - 128);
    g.font = '52px monospace'; g.fillText(category, 64, 246, w - 128);
    g.strokeStyle = '#a97159';g.lineWidth = 5;g.setLineDash([20, 10]);
    for (const y of [291, 357, 425]) {
      g.beginPath();g.moveTo(64,y);g.lineTo(w - 64,y);g.stroke();
    }
  });
}

function workLamp(parent) {
  disc(parent, .48, .15, paint.tangerine, 0, .08, 0);
  bar(parent, [0,.14,0], [.19,1.65,-.32], .11, paint.tangerine);
  bar(parent, [.28,.14,0], [.43,1.65,-.32], .048, paint.vermilion);
  bar(parent, [.19,1.65,-.32], [.86,2.92,-.28], .085, paint.tangerine);
  bar(parent, [.43,1.68,-.32], [1.03,2.89,-.28], .045, paint.vermilion);
  for (const [x,y,z] of [[.23,1.65,-.32],[.9,2.91,-.28]]) fastener(parent, x, y, z + .12, true);
  bar(parent, [.86,2.92,-.28], [1.24,2.99,-.31], .085, paint.tangerine);
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(.18,.51,.45,28), material(paint.tangerine));
  hood.position.set(1.2,2.8,-.31); hood.rotation.z=-.2; hood.castShadow=true; parent.add(hood);
  const bulb=disc(parent,.425,.041,paint.yellow,1.235,2.578,-.31);
  bulb.rotation.z=-.2;
  bulb.material=bulb.material.clone();
  bulb.material.emissive.set('#ffd059');
  return bulb;
}

function workshop({ add, cue, root }) {
  plank(root,2.19,.43,-3.5,3.03,-3.52,'WORKBENCH','#ffe180','#283d89');
  for (const [x,z] of [[-3.07,1.7],[2.12,2.48]]) {
    const sheet = block(root,1.31,.038,.92,paint.cream,x,.436,z,.018);
    sheet.rotation.y=x<0?-.14:.18;
    flatPrint(root,1.25,.87,graphPaper,x,.457,z,sheet.rotation.y);
  }
  add([-2.65,.41,-2.69],.06,'hinge',(p)=>{
    block(p,3.3,2.52,.15,paint.sand,0,1.3,0,.065);
    panel(p,3.11,2.32,blueprint,0,1.3,.082);
    for(const x of [-1.45,1.45])fastener(p,x,2.39,.103,true);
  }, .28);
  add([-.4,.42,.67],.12,'slide',(p)=>{
    block(p,4.17,.235,2.48,paint.cream,0,.15,.22,.105);
    block(p,3.81,.074,1.31,paint.navy,0,.286,-.09,.057);
    for(let row=0;row<4;row++)for(let col=0;col<12;col++){
      const tint=row===0&&col>8?paint.yellow:row===3&&col===11?paint.turquoise:'#6790d3';
      block(p,.243,.066,.225,tint,(col-5.5)*.293,.342,-.56+row*.281,.025);
    }
    block(p,1.03,.027,.46,'#e5d5b6',0,.29,1.0,.06);
    const lid=monitor(p,codePrint,4.13,2.5,0,.23,-1.02,0,true);
    cue(.31, .71, (t)=>{lid.rotation.x = -.14 + 1.53 * (1 - overshoot(t));});
  });
  add([3.31,.42,-1.68],.25,'lift',(p)=>{
    block(p,2.56,.26,1.55,paint.navy,0,.16,0,.099);
    block(p,2.48,1.82,1.11,paint.turquoise,0,1.18,-.11,.11);
    block(p,1.72,1.24,.092,paint.dark,-.2,1.33,.457,.055);
    plank(p,1.11,.266,0,1.989,.49,'SCOPE');
    for(const y of [.79,1.18,1.56])disc(p,.107,.082,paint.yellow,.872,y,.515,16).rotation.x=Math.PI/2;
    const pins=[[-.96,1.13,.52],[-.73,1.19,.52],[-.49,1.63,.52],[-.19,.99,.52],[.11,1.17,.52],[.44,1.48,.52]];
    const line=pins.slice(1).map((q,i)=>bar(p,pins[i],q,.023,paint.yellow,8));
    const light=indicator(p,-.83,.56,.49,'#78e88b');
    cue(.94,.38,(t)=>{
      light.material.emissiveIntensity=.75*t;
      line.forEach((segment,i)=>{segment.visible=t>(i+.2)/line.length;});
    });
  });
  add([-4.67,.42,-.2],.23,'lift',(p)=>{
    const lamp=workLamp(p);
    cue(.8,.27,(t)=>{lamp.material.emissiveIntensity=.72*release(t);});
  });
  add([3.5,.43,1.84],.47,'slide',(p)=>chip(p,0,.06,0,2.49,1.45));
  add([-3.83,.43,2.38],.39,'slide',(p)=>{
    bar(p,[-.94,.12,0],[-.29,.12,0],.123,paint.tangerine,16);
    bar(p,[-.29,.12,0],[.72,.12,0],.043,'#73849e');
    p.children.forEach((part)=>{part.rotation.y+=.12;});
    for(let i=0;i<3;i++)disc(p,.129,.026,paint.vermilion,-.88+i*.2,.12,0,14).rotation.z=Math.PI/2;
  });
}

function finance({ add, cue, root }) {
  plank(root,2.34,.43,-2.63,2.99,-3.51,'TRANSACTIONS','#ffe0a6','#88314b');
  add([2.28,.43,-1.42],.16,'hinge',(p)=>monitor(p,screenshotMaterial('pam-display'),4.66,2.68,0,0,0,-.15), .5);
  add([-3.19,.43,-.66],.08,'slide',(p)=>{
    block(p,3.18,.27,2.25,paint.sand,0,.15,0,.106);
    block(p,2.64,1.79,1.88,paint.raspberry,0,1.084,-.18,.13);
    block(p,2.36,.60,.09,paint.dark,0,.93,.788,.066);
    block(p,2.42,.32,.15,paint.tangerine,0,1.64,.812,.045);
    plank(p,1.57,.3,0,1.62,.901,'SORTER');
    for(const y of [.76,.99]) {
      const roller=new THREE.Group();
      roller.position.set(0,y,.87);p.add(roller);
      bar(roller,[-1.02,0,0],[1.02,0,0],.132,paint.brass,18);
      for(const x of [-.73,-.25,.25,.73]){
        const edge=disc(roller,.139,.046,paint.honey,x,0,0,14);edge.rotation.z=Math.PI/2;
      }
      bar(roller,[-.96,.095,.087],[.96,.095,.087],.022,'#f8dea1',8);
      cue(.43,.93,(t)=>{roller.rotation.x=t*7.8;});
    }
    const ramp=block(p,2.55,.08,1.98,paint.tangerine,0,.573,1.54,.06);
    ramp.rotation.x=.24;
    for(const x of [-1.23,1.23])bar(p,[x,.371,2.5],[x,.82,.88],.039,paint.brass);
    ['UPI','CARD','BANK'].forEach((text,i)=>{
      const slip = new THREE.Group();
      slip.position.x=(i-1)*.748; p.add(slip);
      block(slip,.638,.027,1.21,paint.cream,0,0,0,.016);
      flatPrint(slip,.606,1.17,receipt(text,['MATCH','RULE','POST'][i]),0,.016,0);
      cue(.45+i*.11,.63,(t)=>{
        slip.visible=t>.08;
        slip.position.y=.823-.285*smooth(t);
        slip.position.z=.71+release(t)*1.11;
        slip.rotation.x=.26;
      });
    });
    for(const x of [-1.21,1.21])for(const y of [.52,1.84])fastener(p,x,y,.777,true);
    disc(p,.23,.135,paint.honey,1.42,1.08,.29,24).rotation.z=Math.PI/2;
  });
  add([1.05,.43,1.71],.23,'lift',(p)=>{
    block(p,3.65,.22,1.42,paint.cream,0,.12,0,.071);
    plank(p,1.63,.19,0,.13,.77,'SPEND');
    [paint.turquoise,paint.honey,paint.tangerine].forEach((color,i)=>{
      const height=.66+i*.36;
      const bar=billBar(p,height,(i-1)*1.065,color);
      cue(.72+i*.12,.44,(t)=>{
        bar.scale.y=.06+.94*overshoot(t);
      });
    });
  });
  add([4.09,.43,1.59],.44,'slide',(p)=>{
    [5,8,3].forEach((count,i)=>{
      for(let j=0;j<count;j++){
        const x=(i%2)*.69,z=Math.floor(i/2)*.69,y=.048+j*.082;
        disc(p,.329,.081,j%2?paint.brass:paint.honey,x,y,z);
        if(j===count-1)disc(p,.214,.015,'#e3a43c',x,y+.041,z);
      }
    });
  });
  add([-1.05,.43,2.21],.5,'lift',(p)=>{
    block(p,1.33,.18,.79,paint.violet,0,.1,0,.06);
    for(let i=0;i<5;i++)block(p,.92,.041,.45,paint.cream,0,.20+i*.05,.045-i*.039,.015);
  });
}

function billBar(parent,height,x,color) {
  const group=new THREE.Group();
  group.position.set(x,.235,-.05); parent.add(group);
  block(group,.71,height,.79,color,0,height/2,0,.051);
  block(group,.57,.072,.065,paint.cream,0,.142,.404,.027);
  return group;
}

function ledger({ add, cue, root }) {
  plank(root,2.3,.46,-2.73,3.03,-3.51,'CAMPUS LEDGER','#e7f0bd','#285f48');
  add([1.95,.43,-1.55],.10,'hinge',(p)=>monitor(p,screenshotMaterial('studease-ledger'),4.75,2.64,0,0,0,-.13), .48);
  add([-3.07,.43,-.67],.12,'lift',(p)=>{
    block(p,3.2,.16,2.08,paint.plum,0,.16,0,.068);
    for(let i=0;i<7;i++)block(p,2.96,.071,1.88,i%3===0?'#f1dcae':paint.cream,0,.21+i*.09,0,.018);
    const cover=new THREE.Group();
    cover.position.set(-1.49,.849,0);p.add(cover);
    block(cover,2.99,.092,1.94,paint.raspberry,1.49,0,0,.04);
    flatPrint(cover,2.67,1.62,label('FEE REGISTER','#e9c4cf','#71345a'),1.49,.049,0);
    cue(.39,.6,(t)=>{cover.rotation.z=smooth(t)*1.52;});
    for(let i=0;i<6;i++)disc(p,.068,.092,paint.brass,-1.47,.849,-.75+i*.3,12);
    [paint.tangerine,paint.lime,paint.violet].forEach((color,i)=>{
      block(p,.27,.043,.323,color,1.48,.31+i*.14,-.62+i*.41,.022);
    });
  });
  add([-.58,.43,1.65],.29,'slide',(p)=>{
    block(p,2.24,.16,1.56,paint.navy,0,.09,0,.072);
    block(p,1.98,.09,1.28,paint.cream,0,.207,0,.046);
    const tick=new THREE.Group();
    tick.position.y=.27;p.add(tick);
    bar(tick,[-.61,0,-.02],[-.2,0,.32],.062,paint.jade);
    bar(tick,[-.2,0,.32],[.58,0,-.47],.062,paint.jade);
    const stamp=new THREE.Group();
    p.add(stamp);
    disc(stamp,.32,.52,paint.raspberry,0,.37,0,18);
    disc(stamp,.40,.101,paint.brass,0,.65,0,18);
    disc(stamp,.39,.123,paint.plum,0,.084,0,18);
    cue(.8,.64,(t)=>{
      const strike=Math.sin(Math.PI*smooth(t));
      stamp.position.set(.83*(1-strike),.29+.76*(1-t)-.4*strike,.63*(1-strike));
      tick.visible=t>.48;
    });
  });
  add([3.53,.43,1.60],.35,'slide',(p)=>{
    ['FEES','AID','LEDGER'].forEach((text,i)=>{
      const book=new THREE.Group();p.add(book);
      block(book,1.63,.18,1.11,[paint.turquoise,paint.honey,paint.plum][i],0,0,0,.046);
      block(book,1.43,.098,1.07,paint.cream,0,0,.018,.025);
      panel(book,1.2,.14,label(text),0,0,.563);
      cue(.42+i*.109,.5,(t)=>{
        book.position.set(i*.11 + .82*(1-release(t)), .106+i*.186, i*.075);
        book.rotation.y=(i-1)*.17*release(t);
      });
    });
  });
}

function relay({ add, cue, root }) {
  plank(root,2.31,.43,.01,3.15,-3.54,'SECURE RELAY','#e3bde0','#603b85');
  add([-3.1,.43,-1.36],.14,'slide',(p)=>{
    block(p,3.29,.17,1.49,paint.turquoise,0,.092,.11,.064);
    monitor(p,screenshotMaterial('quantumlink-handshake'),3.28,2.06,0,.16,0,.21);
    indicator(p,-1.29,.25,.84,'#62dfec');
  });
  add([3.1,.43,-1.26],.24,'slide',(p)=>{
    block(p,3.29,.17,1.49,paint.lilac,0,.092,.11,.064);
    monitor(p,screenshotMaterial('quantumlink-chat'),3.28,2.06,0,.16,0,-.24);
    const light=indicator(p,1.29,.25,.84,'#b8e65d');
    cue(1.2,.52,(t)=>{light.material.emissiveIntensity=t;});
  });
  add([0,.43,.26],.21,'lift',(p)=>{
    block(p,2.13,.3,1.67,paint.raspberry,0,.17,0,.105);
    block(p,1.49,1.2,.94,paint.plum,0,.89,0,.11);
    block(p,1.27,.51,.061,paint.dark,0,1.015,.489,.032);
    for(let i=0;i<5;i++){
      const x=(i-2)*.203;
      bar(p,[x,.825,.526],[x,1.23,.526],.049,paint.brass,9);
    }
    for(const x of [-.655,.655])for(const y of [.4,1.37])fastener(p,x,y,.499,true);
    const path=new THREE.CatmullRomCurve3([[-.48,1.43,0],[-.48,1.91,0],[-.28,2.2,0],[0,2.29,0],[.28,2.2,0],[.48,1.91,0],[.48,1.43,0]].map((v)=>new THREE.Vector3(...v)));
    const shackle=new THREE.Mesh(new THREE.TubeGeometry(path,32,.098,10),material(paint.cream));
    shackle.castShadow=true;p.add(shackle);
    cue(.57,.42,(t)=>{shackle.position.y=.38*(1-overshoot(t));});
    disc(p,.118,.055,paint.honey,0,.672,.514).rotation.x=Math.PI/2;
    block(p,.085,.15,.043,paint.honey,0,.602,.543,.025);
  });
  add([0,.43,2.04],.30,'lift',(p)=>{
    block(p,8.55,.16,.77,paint.lilac,0,.11,0,.055);
    for(const z of [-.25,.25])bar(p,[-4.11,.24,z],[4.11,.24,z],.045,paint.cream);
    for(const x of [-3.84,-2.26,2.26,3.84])fastener(p,x,.199,.29);
    for(let i=0;i<6;i++) {
      const color=i%2?'#63cee6':'#b7dc5b';
      const packet=block(p,.318,.261,.315,color,0,.336,0,.049);
      packet.material=packet.material.clone();
      packet.material.emissive.set(color);
      flatPrint(packet,.22,.22,receipt('01',''),0,.131,0);
      cue(.93+i*.087,.77,(t)=>{
        packet.visible=t>.018;
        packet.position.x=-3.88+smooth(t)*(5.36+i*.465);
        packet.material.emissiveIntensity=.12+.52*Math.sin(t*Math.PI);
      });
    }
  });
}

function sideBuilds({ add, cue, root }) {
  plank(root,2.1,.42,2.82,3.04,-3.52,'TEST TRACK','#ffe0a2','#764b25');
  add([-3.62,.43,-1.47],.10,'hinge',(p)=>{
    block(p,1.81,3.18,.26,paint.dark,0,1.68,0,.113);
    block(p,1.62,2.98,.067,paint.plum,0,1.68,.145,.072);
    panel(p,1.42,2.71,label('ADB','#c9ecdf','#30655e'),0,1.69,.187);
    block(p,.36,.05,.014,paint.dark,0,3.019,.191,.024);
    block(p,2.28,.14,.97,paint.turquoise,0,.095,.085,.08);
    for(let i=0;i<4;i++)fastener(p,-.73+i*.48,.185,.47);
  });
  add([1.67,.43,-.26],.14,'lift',(p)=>{
    block(p,5.44,.26,3.65,paint.turquoise,0,.14,0,.12);
    const oval=new THREE.EllipseCurve(0,0,1.89,1.11,0,Math.PI*2);
    const path=new THREE.CatmullRomCurve3(oval.getPoints(60).slice(0,-1).map(point=>new THREE.Vector3(point.x,0,point.y)),true);
    for(const [radius,color,y,flat] of [[.39,'#33354b',.363,.21],[.027,'#faf0bc',.451,.8]]) {
      const track=new THREE.Mesh(new THREE.TubeGeometry(path,72,radius,10,true),material(color));
      track.scale.y=flat;track.position.y=y;track.receiveShadow=true;p.add(track);
    }
    for(let i=0;i<24;i++){
      const t=i/24;
      const point=path.getPoint(t);
      const curb=block(p,.23,.086,.24,i%2?paint.cream:paint.tangerine,point.x*1.16,.374,point.z*1.21,.029);
      curb.rotation.y=Math.atan2(point.x,point.z);
    }
    const car=new THREE.Group();
    p.add(car);
    block(car,.93,.26,.53,paint.raspberry,0,.12,0,.073);
    block(car,.54,.205,.39,paint.cream,-.09,.286,0,.054);
    for(const x of [-.32,.32])for(const z of [-.27,.27])disc(car,.125,.087,paint.black,x,.08,z,16).rotation.x=Math.PI/2;
    for(const z of [-.167,.167])block(car,.068,.05,.085,paint.yellow,.471,.121,z,.025);
    const trackSign=block(p,.043,.66,.043,paint.sand,-.39,.637,-.16);
    block(p,.56,.31,.083,paint.tangerine,-.15,.868,-.16,.038);
    cue(.66,1.35,(t)=>{
      const progress=(.19+.83*smooth(t))%1;
      const pos=path.getPoint(progress);
      const direction=path.getTangent(progress);
      car.position.set(pos.x,.492,pos.z);
      car.rotation.y=-Math.atan2(direction.z,direction.x);
      trackSign.rotation.z=Math.sin(t*3.14)*.11;
    });
  });
  add([-1.29,.43,2.13],.38,'slide',(p)=>chip(p,0,.061,0,1.82,1.19,paint.plum));
  add([4.83,.43,1.89],.42,'lift',(p)=>{
    block(p,1.1,.18,.96,paint.plum,0,.098,0,.048);
    for(let i=0;i<3;i++)disc(p,.213,.11,paint.dark,0,.22+i*.093,0,18);
    disc(p,.1,.032,paint.honey,0,.48,0,16);
  });
}

function journey({ add, cue, root }) {
  plank(root,2.58,.43,2.96,3.12,-3.52,'ENGINEERING','#f6d19d','#813b47');
  add([-1.29,.43,-2.34],.12,'hinge',(p)=>{
    block(p,7.26,2.28,.16,paint.cream,0,1.26,0,.09);
    const timeline=printMaterial('#f0dfb9',(g,w,h)=>{
      g.fillStyle='#79384e';g.font='bold 47px monospace';g.fillText('FIELD MILESTONES',39,88);
      g.strokeStyle='#a45562';g.lineWidth=8;g.beginPath();g.moveTo(90,224);g.lineTo(711,224);g.stroke();
      ['CIRCUITS','AI / ML','SOFTWARE'].forEach((field,i)=>{
        const x=110+i*292;
        g.fillStyle='#69394f';g.font='bold 27px monospace';g.textAlign='center';g.fillText(field,x,342);
        g.beginPath();g.arc(x,224,16,0,Math.PI*2);g.fill();
      });
    });
    panel(p,6.99,2.07,timeline,0,1.26,.087);
    const needles=['2017','2023','2026'];
    for(let i=0;i<needles.length;i++){
      const x=-2.52+i*2.55;
      const pin=new THREE.Group();pin.position.set(x,1.56,.143);p.add(pin);
      block(pin,1.05,.4,.086,[paint.tangerine,paint.turquoise,paint.plum][i],0,.145,0,.053);
      panel(pin,.93,.295,label(needles[i]),0,.145,.05);
      cue(.50+i*.20,.42,(t)=>{
        pin.position.y=1.56+.69*(1-overshoot(t));
        pin.visible=t>.05;
      });
    }
    for(const x of [-3.46,3.46])fastener(p,x,2.27,.099,true);
  }, .43);
  add([2.61,.43,1.06],.17,'lift',(p)=>{
    [1.19,2.09,.92].forEach((height,i)=>{
      const x=(i-1)*1.34;
      const pedestal=new THREE.Group();p.add(pedestal);pedestal.position.x=x;
      block(pedestal,1.25,height,1.24,[paint.raspberry,paint.cobalt,paint.turquoise][i],0,height/2,0,.075);
      panel(pedestal,.9,.45,label(['2','1','3'][i]),0,height*.61,.628);
      block(pedestal,1.26,.082,1.25,paint.brass,0,height+.03,0,.035);
      cue(.40+i*.105,.45,(t)=>{pedestal.scale.y=.07+.93*overshoot(t);});
    });
    const medal=disc(p,.36,.097,paint.honey,0,2.55,.02,28);
    medal.rotation.x=Math.PI/2;
    bar(p,[0,2.18,-.03],[0,2.48,-.03],.037,paint.sand);
    cue(.86,.63,(t)=>{medal.rotation.z=(1-release(t))*2.5;medal.rotation.y=(1-smooth(t))*1.8;});
  });
  add([-3.26,.43,1.34],.35,'slide',(p)=>{
    for(let i=0;i<3;i++)block(p,2.3,.16,1.55,[paint.plum,paint.tangerine,paint.cream][i],i*.12,.12+i*.17,0,.07);
    const roll=disc(p,.20,1.98,paint.cream,.03,.69,.11);
    roll.rotation.z=Math.PI/2;
    disc(p,.22,.29,paint.raspberry,.03,.69,.11,20).rotation.z=Math.PI/2;
    flatPrint(p,1.49,.51,receipt('NVIDIA','CERTIFICATE'),.06,.54,.42,.078);
  });
}

function envelope(parent, w, d, x, y, z, heading, tint = '#ffedcc') {
  const group = new THREE.Group();
  parent.add(group);
  group.position.set(x,y,z);
  block(group,w,.071,d,tint,0,0,0,.043);
  const front=printMaterial(tint,(g, width, height)=>{
    g.strokeStyle='#3d7480';g.lineWidth=6;
    g.beginPath();g.moveTo(13,26);g.lineTo(width/2,height*.65);g.lineTo(width-13,26);g.stroke();
    g.fillStyle='#d36b48';g.fillRect(width-168,53,105,104);
    g.fillStyle='#53727a';g.font='bold 46px monospace';g.fillText(heading,55,height-78,width-110);
  });
  flatPrint(group,w-.05,d-.05,front,0,.037,0);
  return group;
}

function contact({ add, cue, root }) {
  plank(root,2.65,.45,-2.51,3.07,-3.52,'CORRESPONDENCE','#ffdfab','#365b66');
  add([2.12,.43,-.81],.10,'lift',(p)=>{
    block(p,3.64,2.36,2.12,paint.turquoise,0,1.19,0,.135);
    block(p,3.49,.29,2.13,paint.plum,0,2.45,0,.11);
    block(p,2.68,.226,.075,paint.dark,0,1.73,1.081,.045);
    block(p,2.85,.082,.45,paint.brass,0,1.596,1.25,.035);
    plank(p,2.17,.49,0,1.01,1.084,'OUTBOX','#ffe6ba','#315a62');
    for(const x of [-1.63,1.63])for(const y of [.29,2.20])fastener(p,x,y,1.078,true);
    const flag=new THREE.Group();flag.position.set(1.824,1.33,.44);p.add(flag);
    bar(flag,[0,0,0],[0,1.1,0],.042,paint.brass);
    block(flag,.66,.34,.079,paint.tangerine,.23,.96,0,.042);
    flag.rotation.x=1.06;
    const letter=envelope(p,1.93,1.03,0,1.67,2.25,'HELLO');
    const light=indicator(p,-1.42,1.52,1.103,'#b9e26a');
    cue(.62,.64,(t)=>{
      letter.position.z=2.25-1.33*smooth(t);
      letter.rotation.x=.14*(1-t);
      letter.visible=t<.94;
    });
    cue(1.15,.43,(t)=>{
      flag.rotation.x=1.06*(1-overshoot(t));
      light.material.emissiveIntensity=.6*t;
    });
  });
  add([-3.35,.43,-.96],.14,'hinge',(p)=>{
    block(p,2.91,2.03,.15,paint.cream,0,1.24,0,.068);
    for(const side of [-1,1])bar(p,[side*1.34,2.12,.078],[0,1.11,.078],.039,paint.turquoise);
    disc(p,.27,.052,paint.raspberry,0,1.13,.103,24).rotation.x=Math.PI/2;
    block(p,3.06,.23,1.11,paint.sand,0,.157,.13,.077);
    for(const x of [-1.28,1.28])fastener(p,x,.292,.51);
  }, .9);
  add([-2.02,.43,1.63],.31,'slide',(p)=>{
    for(let i=0;i<4;i++) {
      const card=envelope(p,1.96,1.18,i*.16,.07+i*.089,i*.06,'VBS',i%2?'#f3bf71':'#f2d7c5');
      card.rotation.y=(i-1)*.15;
    }
    disc(p,.315,.091,paint.plum,1.57,.058,.19);
    disc(p,.172,.52,paint.raspberry,1.57,.32,.19);
  });
}


const builders = [workshop, finance, ledger, relay, sideBuilds, journey, contact];

export function buildStation(station, index) {
  const model = makeExhibit(station, index);
  builders[index](model);
  return model;
}
