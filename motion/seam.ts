/**
 * Stitched drawings. Every diagram is thread on paper: dashed running stitches, small holes where the
 * needle went through, and knots where lines meet. Plain SVG, so it is the art with or without WebGL.
 */

const stitch = (d: string, ink = 'currentColor', width = 2.4, dash = '8 6') =>
  `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
const hole = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="1.9" fill="currentColor" opacity=".55"/>`;
const holes = (pts: Array<[number, number]>) => pts.map(([x, y]) => hole(x, y)).join('');

const wrap = (body: string) => `<svg class="diagram" viewBox="0 0 320 220" aria-hidden="true" focusable="false">${body}</svg>`;

export const diagrams: Record<string, string> = {
  interface: wrap(`
    ${stitch('M34 40h132v104H34z')}${holes([[34, 40], [166, 40], [34, 144], [166, 144]])}
    ${stitch('M46 62h108M46 78h86M46 94h96M46 110h64', 'currentColor', 2, '5 5')}
    ${stitch('M46 126h38', 'var(--thread)', 3, '3 4')}
    ${stitch('M186 62h100v120H186z', 'var(--thread)')}${holes([[186, 62], [286, 62], [186, 182], [286, 182]])}
    ${stitch('M198 84h76M198 100h58M198 116h70M198 132h48M198 148h64', 'var(--thread)', 2, '5 5')}
    ${stitch('M186 20h58v30h-58z')}
  `),
  protocol: wrap(`
    ${stitch('M8 122c34-64 66-64 100 0s66 64 100 0 66-64 104 0')}
    ${stitch('M8 140c34-64 66-64 100 0s66 64 100 0 66-64 104 0', 'var(--thread)', 2.4, '4 6')}
    ${holes([[108, 122], [208, 122], [308, 122]])}
    ${stitch('M150 34v40M136 46l14-14 14 14')}
    ${stitch('M96 176h128', 'currentColor', 2, '3 5')}
  `),
  services: wrap(`
    ${stitch('M28 30h264v160H28z')}${holes([[28, 30], [292, 30], [28, 190], [292, 190]])}
    ${[1, 2, 3, 4, 5, 6].map((i) => stitch(`M28 ${30 + i * 22.8}h264`, 'currentColor', 1.8, '6 6')).join('')}
    ${stitch('M120 30v160M210 30v160', 'currentColor', 1.8, '6 6')}
    ${stitch('M36 84h76', 'var(--thread)', 3, '4 4')}
    ${stitch('M126 152h76', 'var(--thread)', 3, '4 4')}
  `),
  models: wrap(`
    ${stitch('M78 84c0-26 22-40 40-40s40 14 40 40-18 40-40 40-40-14-40-40Z')}
    ${stitch('M196 132c0-20 16-32 30-32s30 12 30 32-14 32-30 32-30-12-30-32Z', 'var(--thread)')}
    ${stitch('M40 164c0-16 14-26 26-26s26 10 26 26-12 26-26 26-26-10-26-26Z', 'var(--thread)')}
    ${stitch('M118 108 196 128M118 96 66 146')}
    ${holes([[118, 84], [226, 132], [66, 164]])}
    ${stitch('M252 46l16 16m0-16-16 16', 'currentColor', 2, '4 4')}
  `),
  system: wrap(`
    ${stitch('M104 60h112v100H104z')}${holes([[104, 60], [216, 60], [104, 160], [216, 160]])}
    ${stitch('M126 84h68v52h-68z', 'var(--thread)')}
    ${Array.from({ length: 8 }, (_, i) => stitch(`M${112 + i * 14} 60v-16M${112 + i * 14} 160v16`, 'currentColor', 2, '4 4')).join('')}
    ${Array.from({ length: 6 }, (_, i) => stitch(`M104 ${72 + i * 15}h-16M216 ${72 + i * 15}h16`, 'currentColor', 2, '4 4')).join('')}
    ${stitch('M8 190h304', 'var(--thread)', 2, '3 6')}
  `),
  ops: wrap(`
    ${stitch('M78 24v54')}${stitch('M78 78h26')}${holes([[78, 78]])}
    ${stitch('M52 106h216v84H52z')}${holes([[52, 106], [268, 106], [52, 190], [268, 190]])}
    ${Array.from({ length: 9 }, (_, i) => stitch(`M${72 + i * 23} 106v84`, 'currentColor', 1.8, '5 5')).join('')}
    ${stitch('M52 148h216', 'var(--thread)', 3, '6 4')}
    ${stitch('M18 206h284', 'currentColor', 2, '4 6')}
  `),
  record: wrap(`
    ${stitch('M30 186h264')}
    ${Array.from({ length: 22 }, (_, i) => {
      const h = 14 + Math.round(70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));
      return stitch(`M${38 + i * 11.6} 186v-${h}`, i % 5 === 0 ? 'var(--thread)' : 'currentColor', 3, '3 3');
    }).join('')}
    ${holes([[30, 186], [294, 186]])}
    ${stitch('M30 44h264', 'currentColor', 1.8, '7 6')}
  `),
  contact: wrap(`
    ${stitch('M40 150c28-70 70-70 96 0s68 70 96 0')}
    ${stitch('M40 168c28-70 70-70 96 0s68 70 96 0', 'var(--thread)', 2, '4 6')}
    ${stitch('M232 46v54')}${holes([[232, 100]])}
    ${stitch('M214 100h36', 'var(--thread)', 3, '3 3')}
  `),
  hero: wrap(`
    ${stitch('M22 60h276v120H22z')}${holes([[22, 60], [298, 60], [22, 180], [298, 180]])}
    ${stitch('M22 96h276M22 146h276', 'currentColor', 1.8, '6 7')}
    ${stitch('M96 60v120M224 60v120', 'currentColor', 1.8, '6 7')}
  `),
};

/** The running stitch down the page margin: one path, sewn further as the visitor scrolls. */
export const threadRail = `<svg class="thread-rail" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true">
  <path class="thread-rail__holes" d="M20 0v1000" stroke="currentColor" stroke-width="1" stroke-dasharray="2 46" opacity=".5"/>
  <path class="thread-rail__line" data-thread-line d="M20 0v1000" fill="none" stroke="var(--thread)" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 8"/>
</svg>`;
