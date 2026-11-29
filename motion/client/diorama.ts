import {
  AmbientLight, CanvasTexture, Color, DirectionalLight, DoubleSide, Group, Mesh, MeshLambertMaterial, PCFSoftShadowMap,
  PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, Vector2, Vector3,
} from 'three';
import { createEngine } from '../../src/lib/three/engine';
import { seamPalette } from '../../src/styles/palettes';

/**
 * A pop-up diorama of the stack, following the papercraft material model: printed cardstock cards that stand up
 * from a printed ground on hinges, a thin dark cut edge with a pale lip on the lit side, layered prints inside each
 * silhouette, one warm key light from the side with soft shadows, and a long macro lens looking down into the world.
 */

interface CardSpec {
  title: string;
  sub: string;
  base: string;
  accents: string[];
  motifs: number;
  x: number;
  z: number;
  width: number;
  height: number;
  angle: number;
  rise: number;
}

const CARDS: CardSpec[] = [
  { title: 'Interface', sub: 'what people touch', base: '#c9b8a0', accents: ['#8a4a2f', '#2f4553', '#f2e8d6'], motifs: 5, x: -1.55, z: 0.75, width: 1.15, height: 0.86, angle: 0.16, rise: 0.0 },
  { title: 'Protocols', sub: 'what crosses the air', base: '#a8b4ae', accents: ['#2f4553', '#8a4a2f', '#eef0e6'], motifs: 4, x: -0.55, z: 0.2, width: 1.0, height: 1.12, angle: 0.05, rise: 0.06 },
  { title: 'Services', sub: 'where the rules live', base: '#8e9a94', accents: ['#f2e8d6', '#8a4a2f', '#33434e'], motifs: 6, x: 0.45, z: 0.32, width: 1.12, height: 0.95, angle: -0.06, rise: 0.12 },
  { title: 'Models', sub: 'what learns from data', base: '#b8a48c', accents: ['#5d3f2a', '#2f4553', '#f4ecdb'], motifs: 5, x: 1.45, z: 0.78, width: 1.06, height: 1.02, angle: -0.14, rise: 0.18 },
  { title: 'System', sub: 'what boots it', base: '#7f8a84', accents: ['#f2e8d6', '#8a4a2f', '#2b3b45'], motifs: 7, x: 2.3, z: 1.5, width: 1.2, height: 0.8, angle: -0.22, rise: 0.24 },
  { title: 'Ops', sub: 'what keeps it running', base: '#cbb9a2', accents: ['#8a4a2f', '#2f4553', '#f6efe0'], motifs: 4, x: -2.35, z: 1.55, width: 1.0, height: 0.78, angle: 0.24, rise: 0.3 },
];

/** Prints one card: a base sheet, a band, big countable motifs, the cut edge and the pale lip on the lit side. */
function printCard(spec: CardSpec, w = 512, h = 640): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = spec.base;
  g.fillRect(0, 0, w, h);
  // quiet fibre
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(60,40,20,${0.02 + Math.random() * 0.03})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
  }
  // a band of the first accent across the top third
  g.fillStyle = spec.accents[0]!;
  g.fillRect(w * 0.1, h * 0.12, w * 0.8, h * 0.055);
  g.fillStyle = spec.accents[1]!;
  g.fillRect(w * 0.1, h * 0.2, w * 0.46, h * 0.03);
  // big countable motifs in the lower two thirds, contrasting with the base
  const cols = 3, rows = Math.ceil(spec.motifs / cols);
  for (let i = 0; i < spec.motifs; i++) {
    const cx = w * (0.22 + (i % cols) * 0.28), cy = h * (0.38 + Math.floor(i / cols) * (0.42 / rows));
    const r = w * 0.055;
    g.fillStyle = spec.accents[(i + 2) % 3]!;
    if (i % 3 === 0) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); }
    else if (i % 3 === 1) { g.fillRect(cx - r, cy - r * 0.6, r * 2, r * 1.2); }
    else { g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r, cy + r * 0.8); g.lineTo(cx - r, cy + r * 0.8); g.closePath(); g.fill(); }
    // short warm shadow under each motif and a pale lip above it
    g.fillStyle = 'rgba(80,50,20,.22)'; g.fillRect(cx - r, cy + r * 0.62, r * 2, 3);
    g.fillStyle = 'rgba(255,250,238,.5)'; g.fillRect(cx - r, cy - r * 0.72, r * 2, 2);
  }
  // lettering, printed as ink
  g.fillStyle = seamPalette.ink;
  g.font = `600 ${Math.round(w * 0.13)}px "Newsreader", Georgia, serif`;
  g.fillText(spec.title, w * 0.1, h * 0.68);
  g.font = `400 ${Math.round(w * 0.045)}px "Courier Prime", monospace`;
  g.fillStyle = 'rgba(34,31,26,.75)';
  g.fillText(spec.sub.toUpperCase(), w * 0.1, h * 0.74);
  // the cut edge: a thin dark line at the silhouette, and a pale lip inside the lit (left/top) edges
  g.strokeStyle = 'rgba(59,43,26,.9)'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, w - 5, h - 5);
  g.strokeStyle = 'rgba(255,251,240,.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(9, h - 9); g.lineTo(9, 9); g.lineTo(w - 9, 9); g.stroke();
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function printGround(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = seamPalette.paper; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(90,70,40,${Math.random() * 0.045})`;
    g.fillRect(Math.random() * 1024, Math.random() * 1024, 1.6, 1.6);
  }
  // printed contours and a leading line, as on a folded paper map
  g.strokeStyle = 'rgba(34,56,76,.28)'; g.lineWidth = 2;
  for (let r = 60; r < 700; r += 46) { g.beginPath(); g.ellipse(512, 560, r, r * 0.62, 0.12, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = 'rgba(156,65,40,.5)'; g.lineWidth = 4; g.setLineDash([16, 12]);
  g.beginPath(); g.moveTo(-20, 760); g.bezierCurveTo(280, 700, 700, 830, 1044, 720); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = 'rgba(59,43,26,.5)'; g.lineWidth = 3; g.strokeRect(10, 10, 1004, 1004);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export interface DioramaOptions {
  maxDpr: number;
  onLost(): void;
  onRestored(): void;
  onFirstFrame(): void;
}

export function createDiorama(canvas: HTMLCanvasElement, options: DioramaOptions) {
  const scene = new Scene();
  scene.background = null;
  const camera = new PerspectiveCamera(26, 1, 0.1, 60);
  const key = new DirectionalLight(new Color('#ffe6c2'), 2.5);
  key.position.set(-5.5, 7, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7; key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
  key.shadow.radius = 4;
  key.shadow.bias = -0.0009;
  const fill = new AmbientLight(new Color('#cfd6d2'), 0.9);
  scene.add(key, fill);

  const ground = new Mesh(new PlaneGeometry(16, 16), new MeshLambertMaterial({ map: printGround() }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);

  const group = new Group();
  scene.add(group);
  const hinges: Array<{ pivot: Group; spec: CardSpec }> = [];
  for (const spec of CARDS) {
    const pivot = new Group();
    pivot.position.set(spec.x, 0, spec.z);
    pivot.rotation.y = spec.angle;
    const card = new Mesh(
      new PlaneGeometry(spec.width, spec.height),
      new MeshLambertMaterial({ map: printCard(spec), side: DoubleSide }),
    );
    card.position.y = spec.height / 2;
    card.castShadow = true;
    card.receiveShadow = true;
    pivot.add(card);
    // the card's own thickness: a second sheet a hair behind, so no card is a knife-thin sliver
    const back = new Mesh(new PlaneGeometry(spec.width, spec.height), new MeshLambertMaterial({ color: spec.base, side: DoubleSide }));
    back.position.set(0, spec.height / 2, -0.012);
    pivot.add(back);
    group.add(pivot);
    hinges.push({ pivot, spec });
  }

  let fresh = true;
  let progress = 0;
  const pointer = new Vector2();
  const target = new Vector3(0.35, 0.9, 0.6);
  const engine = createEngine(canvas, {
    alpha: true, antialias: true, maxDpr: options.maxDpr, toneMapping: 'none',
    onContextLost: options.onLost,
    onContextRestored: () => { fresh = true; options.onRestored(); },
  });
  engine.renderer.shadowMap.enabled = true;
  engine.renderer.shadowMap.type = PCFSoftShadowMap;

  engine.onResize(({ width, height }) => { camera.aspect = width / height; camera.updateProjectionMatrix(); });
  engine.onFrame(() => {
    // macro lens: 26° vertical, 46° down, close to the model
    const px = pointer.x * 0.5, py = pointer.y * 0.25;
    camera.position.set(0.15 + px, 4.05 + py, 5.5);
    camera.lookAt(target);
    for (const { pivot, spec } of hinges) {
      const p = Math.max(0, Math.min(1, (progress - spec.rise * 0.6) / 0.4));
      const t = p * p * (3 - 2 * p);
      const overshoot = Math.sin(t * Math.PI) * (1 - t) * 0.22; // one springy overshoot, settled by the end
      pivot.rotation.x = -(1 - t) * (Math.PI / 2) + overshoot;
    }
    engine.renderer.render(scene, camera);
    if (fresh) { fresh = false; options.onFirstFrame(); }
  });

  return {
    setProgress(p: number) { progress = Math.max(0, Math.min(1, p)); engine.invalidate(3); },
    point(x: number, y: number) { pointer.set(x * 2 - 1, 1 - y * 2); engine.invalidate(3); },
    setActive(on: boolean) { engine.setContinuous(on); },
  };
}
