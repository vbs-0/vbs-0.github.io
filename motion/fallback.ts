/**
 * Still art for each depth, drawn at build time from the same formations the swarm uses.
 * Shown without WebGL, without JavaScript and with reduced motion. Mirrors formPos() in
 * client/swarm.ts at t = 0, projected through the same camera.
 */
import { FORMATION, FORMATION_COUNT, buildFormations, calendarWeeks } from './formations';

const SIDE = 26;

function rotX([x, y, z]: number[], a: number) { const c = Math.cos(a), s = Math.sin(a); return [x!, c * y! - s * z!, s * y! + c * z!]; }
function rotY([x, y, z]: number[], a: number) { const c = Math.cos(a), s = Math.sin(a); return [c * x! + s * z!, y!, -s * x! + c * z!]; }

function place(f: number, r: number[], weeks: number): number[] | null {
  const [x, y, z, w] = r as [number, number, number, number];
  switch (f) {
    case FORMATION.scatter: return [x, y, z];
    case FORMATION.interface: return rotY(rotX([x, y, z], -0.14), -0.34);
    case FORMATION.protocol: {
      const a = x * 1.6;
      let p = [x, y * Math.cos(a), y * Math.sin(a)];
      if (w > 1.5) p = [p[0]!, p[1]! - Math.sin(a) * z, p[2]! + Math.cos(a) * z];
      return rotY(rotX(p, 0.25), -0.28);
    }
    case FORMATION.services: return rotY(rotX([x, y, z], -0.62), 0.42);
    case FORMATION.models: return [x, y, z];
    case FORMATION.system: return rotY(rotX([x, y, z], 1.02), 0.5);
    case FORMATION.ops: {
      const lift = 0.35 * 2.8 - 0.25;
      const top = 0.475 + lift;
      const p = w < 0.5 ? [x, y + lift, z] : w < 1.5 ? [0, top + (4.2 - top) * y, 0] : [x, top + 0.1 + z * 0.4, z];
      return rotY(rotX(p, 0.16), -0.5);
    }
    case FORMATION.record: return rotY(rotX([(x / (weeks - 1) - 0.5) * 3.0, z - 0.55, (y / 6 - 0.5) * 0.95], 0.55), -0.4);
    default: return null;
  }
}

/** One SVG per formation (index = formation id). The logotype is set as text in the page's display face. */
export function fallbackArt(calendar: number[]): string[] {
  const data = buildFormations(SIDE, { calendar, seed: 3 });
  const n = SIDE * SIDE;
  const weeks = calendarWeeks(calendar);
  const out: string[] = [];
  for (let f = 0; f < FORMATION_COUNT; f++) {
    if (f === FORMATION.logo) {
      out.push('<svg class="art" viewBox="-240 -160 480 320" focusable="false"><text class="art-logo" x="0" y="44" text-anchor="middle">vbs</text></svg>');
      continue;
    }
    const dots: string[] = [];
    for (let i = 0; i < n; i++) {
      const o = (f * n + i) * 4;
      const p = place(f, [data[o]!, data[o + 1]!, data[o + 2]!, data[o + 3]!], weeks);
      if (!p) continue;
      const k = 6.2 / (6.2 - p[2]!);
      const sx = p[0]! * k * 100, sy = -p[1]! * k * 100;
      if (Math.abs(sx) > 238 || Math.abs(sy) > 158) continue;
      dots.push(`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${(1.3 * k).toFixed(2)}"/>`);
    }
    out.push(`<svg class="art" viewBox="-240 -160 480 320" focusable="false"><g>${dots.join('')}</g></svg>`);
  }
  return out;
}
