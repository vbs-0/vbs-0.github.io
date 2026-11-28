import { Color, DoubleSide, Mesh, OrthographicCamera, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial, TextureLoader, Vector2 } from 'three';
import { createEngine } from '../../src/lib/three/engine';
import { seamPalette } from '../../src/styles/palettes';

/**
 * A cotton banner hanging from a rod, printed with the name in indigo ink.
 * Folds are analytic (pinned top edge, sag, two slow waves); the weave texture supplies the surface,
 * and a canvas-printed texture supplies the ink, including its slight bleed into the threads.
 */
const vertex = /* glsl */ `
  uniform float uTime, uAspect;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying vec3 vNormal;

  vec3 fold(vec2 uv) {
    float t = uTime;
    float pinned = smoothstep(0.0, 0.22, uv.y);
    float sag = sin(uv.x * 3.14159) * 0.06 * (1.0 - uv.y);
    float w1 = sin(uv.x * 4.6 + uv.y * 1.4 + t * 0.7) * 0.085;
    float w2 = sin(uv.x * 8.4 - uv.y * 2.1 - t * 0.5) * 0.042;
    float w3 = sin(uv.y * 6.2 + uv.x * 2.0 + t * 0.4) * 0.05;
    float push = exp(-pow((uv.x - uPointer.x) * 5.0, 2.0) - pow((uv.y - uPointer.y) * 4.0, 2.0)) * 0.09;
    return vec3(0.0, w1 * pinned + w2 * pinned, (w3 + sag + push) * pinned);
  }

  void main() {
    vUv = uv;
    vec3 p = position;
    float e = 0.004;
    vec3 a = fold(uv);
    vec3 bx = fold(uv + vec2(e, 0.0));
    vec3 by = fold(uv + vec2(0.0, e));
    p += a;
    vec3 dx = (bx - a) / (e * 2.2);
    vec3 dy = (by - a) / (e * 2.6);
    vNormal = normalize(cross(dx, dy));
    if (vNormal.z < 0.0) vNormal = -vNormal;
    vWorld = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uWeave, uPrint;
  uniform vec3 uCloth, uInk, uShadow;
  uniform float uTone;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying vec3 vNormal;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 key = normalize(vec3(-0.45, 0.55, 0.72));
    float light = pow(clamp(dot(n, key) * 0.5 + 0.5, 0.0, 1.0), 1.35);
    float sheen = pow(clamp(dot(n, normalize(vec3(0.4, -0.2, 0.9))), 0.0, 1.0), 6.0);
    vec2 weaveUv = vUv * vec2(9.0, 12.0);
    float weave = texture2D(uWeave, weaveUv).r;
    vec3 base = uCloth * (0.72 + 0.4 * light) * (0.88 + 0.24 * weave);
    base += sheen * 0.10;
    vec4 ink = texture2D(uPrint, vUv);
    vec3 inkColor = uInk * (0.92 + 0.16 * weave);
    vec3 color = mix(base, inkColor, ink.a * 0.96);
    float edge = smoothstep(0.0, 0.012, vUv.x) * smoothstep(1.0, 0.988, vUv.x);
    color *= 0.82 + 0.18 * edge;
    float ao = 0.82 + 0.18 * smoothstep(0.0, 0.24, vUv.y);
    color *= ao;
    color = mix(color, uShadow, uTone * 0.04);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export interface ClothOptions {
  /** The name, one line per array entry, printed in indigo on the cloth. */
  name: string[];
  maxDpr: number;
  onLost(): void;
  onRestored(): void;
  onFirstFrame(): void;
}

/** Draws the printed name onto a canvas so the ink can be mapped onto the cloth with its own texture. */
function printTexture(name: string[]): HTMLCanvasElement {
  const W = 1024, H = 1280;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#22384c';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const fit = (text: string, max: number, start: number) => {
    let size = start;
    do { g.font = `600 ${size}px "Newsreader", Georgia, serif`; size -= 6; } while (g.measureText(text).width > max && size > 40);
    return size + 6;
  };
  const width = W * 0.62;
  const sizes = name.map((line) => fit(line, width, 150));
  let y = H * 0.33;
  name.forEach((line, i) => {
    const size = sizes[i] ?? 120;
    g.font = `600 ${size}px "Newsreader", Georgia, serif`;
    g.fillText(line, W / 2, y);
    y += size * 1.05;
  });
  g.font = '500 40px "Courier Prime", monospace';
  g.fillText('SOFTWARE ENGINEER · AI / ML', W / 2, H * 0.82);
  g.font = '500 34px "Courier Prime", monospace';
  g.fillText('FULL-STACK, TAKEN LITERALLY', W / 2, H * 0.875);
  // Ink bleed: a soft shadow copy at low alpha, then a little speckle so the print sits in the weave.
  const bleed = document.createElement('canvas');
  bleed.width = W; bleed.height = H;
  const b = bleed.getContext('2d')!;
  b.filter = 'blur(2.5px)';
  b.drawImage(c, 0, 0);
  g.globalAlpha = 0.35;
  g.drawImage(bleed, 0, 0);
  g.globalAlpha = 1;
  const img = g.getImageData(0, 0, W, H);
  for (let i = 3; i < img.data.length; i += 4) {
    if (img.data[i]! > 0 && Math.random() < 0.16) img.data[i] = Math.round(img.data[i]! * 0.55);
  }
  g.putImageData(img, 0, 0);
  return c;
}

export function createCloth(canvas: HTMLCanvasElement, options: ClothOptions) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 3;
  const geometry = new PlaneGeometry(2, 2, 64, 78);
  const loader = new TextureLoader();
  const weave = loader.load('/tex/cloth.png');
  weave.wrapS = weave.wrapT = RepeatWrapping;
  const print = loader.load(printTexture(options.name).toDataURL());
  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new Vector2(0.5, 0.5) },
    uAspect: { value: 1 },
    uWeave: { value: weave },
    uPrint: { value: print },
    uCloth: { value: new Color(seamPalette.cloth) },
    uInk: { value: new Color(seamPalette.indigo) },
    uShadow: { value: new Color(seamPalette.paperDeep) },
    uTone: { value: 0 },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, side: DoubleSide });
  const mesh = new Mesh(geometry, material);
  scene.add(mesh);

  let fresh = true;
  const engine = createEngine(canvas, {
    alpha: true, antialias: true, maxDpr: options.maxDpr, toneMapping: 'none',
    onContextLost: options.onLost,
    onContextRestored: () => { fresh = true; options.onRestored(); },
  });
  engine.onResize(({ width, height }) => { uniforms.uAspect.value = width / height; });
  engine.onFrame((dt) => {
    uniforms.uTime.value += dt;
    engine.renderer.render(scene, camera);
    if (fresh) { fresh = false; options.onFirstFrame(); }
  });

  return {
    point(x: number, y: number) { uniforms.uPointer.value.set(x, 1 - y); },
    setActive(on: boolean) { engine.setContinuous(on); },
  };
}
