import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DataTexture, FloatType, NearestFilter, NormalBlending,
  PerspectiveCamera, Points, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3,
} from 'three';
import { createEngine } from '../../src/lib/three/engine';
import { descentPalette } from '../../src/styles/palettes';
import { FORMATION, FORMATION_COUNT, GLYPH_FORMATIONS, LEDGER_ROWS, buildFormations, calendarWeeks, type LogoSampler } from '../formations';

const vertex = /* glsl */ `
  uniform sampler2D uForms;
  uniform int uSide, uFormA, uFormB;
  uniform float uMix, uTime, uFlow, uLift, uDay, uWeeks, uSize, uDpr, uAspect, uPointerOn, uGlyphA, uGlyphB, uScale;
  uniform vec2 uPointer;
  uniform vec3 uOffset;
  varying float vGlyph;
  varying float vHot;
  varying float vSeed;
  varying float vDim;

  float hash(float n) { return fract(sin(n * 12.9898 + 4.1414) * 43758.5453); }
  vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
  vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }

  vec3 formPos(int f, vec4 r, float seed, out float hot, out float dim) {
    float t = uTime;
    hot = 0.0;
    dim = 0.0;
    if (f == 0) return rotY(r.xyz, t * 0.04);
    if (f == 1) {
      vec3 p = r.xyz;
      dim = step(0.5, r.w);
      p.z += 0.05 * sin(p.x * 3.2 + t * 1.1);
      return rotY(p, 0.2 * sin(t * 0.27));
    }
    if (f == 2) {
      vec3 p = r.xyz;
      p.y += 0.035 * sin(t * 0.9 + r.w * 2.1);
      return rotY(rotX(p, -0.14), -0.34 + 0.06 * sin(t * 0.3));
    }
    if (f == 3) {
      float x = r.x;
      bool packet = r.w > 1.5;
      if (packet) {
        x = mod(r.x + 1.6 + t * 0.55, 3.2) - 1.6;
        hot = step(0.8, fract(seed * 7.0));
      }
      float a = x * 1.6 + t * 0.28;
      vec3 p = vec3(x, r.y * cos(a), r.y * sin(a));
      if (packet) p += vec3(0.0, -sin(a), cos(a)) * r.z;
      return rotY(rotX(p, 0.25), -0.28);
    }
    if (f == 4) {
      float row = mod(floor(t * 2.4), ${LEDGER_ROWS}.0);
      hot = 1.0 - step(0.5, abs(r.w - row));
      vec3 p = r.xyz;
      p.z += 0.06 * sin(p.x * 2.0 + t * 0.8);
      return rotY(rotX(p, -0.62), 0.42);
    }
    if (f == 5) {
      vec3 p = r.xyz;
      if (r.w > 0.5) {
        float k = abs(fract(t * 0.07 + seed) * 2.0 - 1.0);
        k = k * k * (3.0 - 2.0 * k);
        p = mix(p, vec3(-r.x, r.y, -r.z), k) + vec3(0.0, sin(k * 3.14159) * 0.35, 0.0);
        hot = 0.55;
      }
      return rotY(p, t * 0.12);
    }
    if (f == 6) {
      vec3 p = r.xyz;
      p.z *= 1.0 + 0.12 * sin(t * 0.8);
      return rotY(rotX(p, 1.02), t * 0.16 + 0.5);
    }
    if (f == 7) {
      float boxY = uLift * 2.8 - 0.25;
      vec3 p = r.xyz;
      float top = 0.475 + boxY;
      if (r.w < 0.5) p.y += boxY;
      else if (r.w < 1.5) p = vec3(0.0, mix(top, 4.2, r.y), 0.0);
      else { p = vec3(r.x, top + 0.1 + r.z * 0.4, r.z); hot = 1.0; }
      p = rotX(p, 0.16);
      return rotY(p, -0.5 + 0.05 * sin(t * 0.4));
    }
    if (f == 8) {
      vec3 p = vec3((r.x / (uWeeks - 1.0) - 0.5) * 3.0, r.z - 0.55, (r.y / 6.0 - 0.5) * 0.95);
      hot = 1.0 - step(0.6, abs(r.w - uDay));
      dim = step(uDay + 0.6, r.w) * 0.6;
      return rotY(rotX(p, 0.55), -0.4);
    }
    return r.xyz;
  }

  void main() {
    int id = gl_VertexID;
    float seed = hash(float(id));
    ivec2 c = ivec2(id % uSide, id / uSide);
    vec4 ra = texelFetch(uForms, ivec2(c.x, c.y + uFormA * uSide), 0);
    vec4 rb = texelFetch(uForms, ivec2(c.x, c.y + uFormB * uSide), 0);
    float ha, hb, da, db;
    vec3 pa = formPos(uFormA, ra, seed, ha, da);
    vec3 pb = formPos(uFormB, rb, seed, hb, db);
    float m = clamp((uMix - seed * 0.35) / 0.65, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    vec3 p = mix(pa, pb, m);
    float turb = sin(m * 3.14159) * uFlow;
    p += vec3(sin(p.y * 2.3 + uTime * 1.1 + seed * 6.0), sin(p.z * 2.1 + uTime * 0.9 + seed * 3.0), sin(p.x * 1.7 - uTime * 0.8)) * turb * 0.42;
    p = p * uScale + uOffset;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uPointer;
    d.x *= uAspect;
    float dist = length(d);
    float push = uPointerOn * (1.0 - smoothstep(0.0, 0.3, dist));
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
    dir.x /= uAspect;
    ndc += dir * push * 0.085;
    clip.xy = ndc * clip.w;
    gl_Position = clip;

    float glyph = mix(uGlyphA, uGlyphB, m) * step(seed, 0.42);
    vGlyph = glyph;
    vSeed = seed;
    vHot = max(step(seed, 0.03), mix(ha, hb, m));
    vDim = mix(da, db, m);
    float persp = 6.2 / max(0.6, -mv.z);
    gl_PointSize = uSize * uDpr * persp * (1.0 + glyph * 2.8) * (0.7 + seed * 0.6);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec3 uInk, uLight, uSignal;
  uniform float uTone, uAlpha, uTime;
  varying float vGlyph;
  varying float vHot;
  varying float vSeed;
  varying float vDim;

  void main() {
    vec2 uv = gl_PointCoord;
    float a;
    if (vGlyph > 0.5) {
      float idx = floor(fract(vSeed * 13.7 + floor(uTime * 2.5 + vSeed * 10.0) * 0.137) * 16.0);
      vec2 cell = vec2(mod(idx, 4.0), floor(idx / 4.0));
      a = texture2D(uAtlas, (cell + uv) / 4.0).r;
    } else {
      float d = length(uv - 0.5);
      a = 1.0 - smoothstep(0.24, 0.5, d);
    }
    vec3 base = mix(uInk, uLight, uTone);
    vec3 col = mix(base, uSignal, clamp(vHot, 0.0, 1.0));
    float alpha = a * uAlpha * mix(0.8, 0.88, uTone) * (1.0 - vDim * 0.7);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

export interface SwarmState {
  formA: number;
  formB: number;
  mix: number;
  tone: number;
  alpha: number;
  lift: number;
  day: number;
  flow: number;
}

export interface Swarm {
  set(state: Partial<SwarmState>): void;
  pointer(x: number, y: number, on: boolean): void;
  setActive(on: boolean): void;
  invalidate(): void;
  readonly stats: { frames: number };
}

export interface SwarmOptions {
  side: number;
  calendar: number[];
  logo?: LogoSampler;
  maxDpr: number;
  onLost(): void;
  onRestored(): void;
  onFirstFrame(): void;
  /** Speed of the idle animation; the calm (reduced-motion) mode runs it slower. */
  timeScale?: number;
}

function glyphAtlas(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.font = '600 46px "Monaspace Neon", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  [...'0123456789ABCDEF'].forEach((g, i) => ctx.fillText(g, (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 35));
  const texture = new CanvasTexture(canvas);
  texture.flipY = false;
  texture.generateMipmaps = false;
  return texture;
}

export function createSwarm(canvas: HTMLCanvasElement, options: SwarmOptions): Swarm {
  const { side } = options;
  const n = side * side;
  const forms = new DataTexture(buildFormations(side, { calendar: options.calendar, logo: options.logo }), side, side * FORMATION_COUNT, RGBAFormat, FloatType);
  forms.minFilter = forms.magFilter = NearestFilter;
  forms.generateMipmaps = false;
  forms.needsUpdate = true;

  const uniforms = {
    uForms: { value: forms },
    uAtlas: { value: glyphAtlas() },
    uSide: { value: side },
    uFormA: { value: FORMATION.scatter as number },
    uFormB: { value: FORMATION.logo as number },
    uMix: { value: 0 },
    uTime: { value: 0 },
    uFlow: { value: 1 },
    uLift: { value: 0 },
    uDay: { value: 0 },
    uWeeks: { value: calendarWeeks(options.calendar) },
    uSize: { value: 2.2 },
    uDpr: { value: 1 },
    uAspect: { value: 1 },
    uPointer: { value: new Vector2(9, 9) },
    uPointerOn: { value: 0 },
    uGlyphA: { value: 0 },
    uGlyphB: { value: 0 },
    uScale: { value: 1 },
    uOffset: { value: new Vector3() },
    uTone: { value: 0 },
    uAlpha: { value: 1 },
    uInk: { value: new Color(descentPalette.particleInk) },
    uLight: { value: new Color(descentPalette.particleLight) },
    uSignal: { value: new Color(descentPalette.signal) },
  };

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
  const material = new ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader: fragment,
    transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);
  const camera = new PerspectiveCamera(35, 1, 0.1, 40);
  camera.position.set(0, 0, 6.2);

  let first = true;
  let pointerTarget = 0;
  const engine = createEngine(canvas, {
    alpha: true, antialias: false, maxDpr: options.maxDpr, toneMapping: 'none',
    onContextLost: options.onLost,
    onContextRestored: () => { first = true; options.onRestored(); },
    onDegrade: (level) => {
      uniforms.uSize.value *= level === 'reduced' ? 0.92 : 1;
      if (level === 'minimal') uniforms.uFlow.value = 0.4;
    },
  });

  engine.onResize(({ width, height, dpr }) => {
    const aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = aspect;
    uniforms.uDpr.value = dpr;
    const halfH = Math.tan((35 * Math.PI) / 360) * 6.2;
    const halfW = halfH * aspect;
    if (aspect >= 1.05) {
      uniforms.uScale.value = Math.min(0.86, (halfW * 0.44) / 1.6);
      uniforms.uOffset.value.set(halfW * 0.52, -0.08, 0);
      uniforms.uSize.value = 2.3;
    } else {
      uniforms.uScale.value = Math.min(0.62, (halfW * 0.96) / 2.0);
      uniforms.uOffset.value.set(0, halfH * 0.44, 0);
      uniforms.uSize.value = 1.9;
    }
  });

  engine.onFrame((dt) => {
    uniforms.uTime.value += dt * (options.timeScale ?? 1);
    uniforms.uPointerOn.value += (pointerTarget - uniforms.uPointerOn.value) * Math.min(1, dt * 6);
    engine.renderer.render(scene, camera);
    if (first) { first = false; options.onFirstFrame(); }
  });

  return {
    stats: engine.stats,
    set(state) {
      if (state.formA !== undefined) { uniforms.uFormA.value = state.formA; uniforms.uGlyphA.value = GLYPH_FORMATIONS.has(state.formA) ? 1 : 0; }
      if (state.formB !== undefined) { uniforms.uFormB.value = state.formB; uniforms.uGlyphB.value = GLYPH_FORMATIONS.has(state.formB) ? 1 : 0; }
      if (state.mix !== undefined) uniforms.uMix.value = state.mix;
      if (state.tone !== undefined) uniforms.uTone.value = state.tone;
      if (state.alpha !== undefined) uniforms.uAlpha.value = state.alpha;
      if (state.lift !== undefined) uniforms.uLift.value = state.lift;
      if (state.day !== undefined) uniforms.uDay.value = state.day;
      if (state.flow !== undefined) uniforms.uFlow.value = state.flow;
      engine.invalidate(2);
    },
    pointer(x, y, on) {
      uniforms.uPointer.value.set(x, y);
      pointerTarget = on ? 1 : 0;
      engine.invalidate(20);
    },
    setActive(on) { engine.setContinuous(on); },
    invalidate() { engine.invalidate(2); },
  };
}

/** Samples the "vbs" logotype from canvas text, so the swarm spells the mark in the page's own typeface. */
export function sampleLogo(count: number, rand: () => number): Array<[number, number]> {
  const W = 900, H = 450;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#000';
  ctx.font = '800 330px "Archivo", sans-serif';
  if ('fontStretch' in ctx) (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'expanded';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('vbs', W / 2, H / 2 + 12);
  const img = ctx.getImageData(0, 0, W, H).data;
  const filled: Array<[number, number]> = [];
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (img[(y * W + x) * 4 + 3]! > 128) filled.push([x, y]);
  if (!filled.length) return [];
  const out: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    const p = filled[Math.floor(rand() * filled.length)]!;
    out.push([(p[0] + rand() * 2 - W / 2) / (W / 2), (H / 2 - p[1] - rand() * 2) / (W / 2)]);
  }
  return out;
}
