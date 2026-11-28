import { describe, expect, it } from 'vitest';
import { contrast } from '@/lib/color';
import { descentContrastPairs, descentPalette } from '@/styles/palettes';

describe('descent palette', () => {
  it('uses 6-digit hex colours only', () => {
    for (const [name, value] of Object.entries(descentPalette)) expect(value, name).toMatch(/^#[0-9a-f]{6}$/);
  });
  for (const [fg, bg, min] of descentContrastPairs) {
    it(`${fg} on ${bg} is at least ${min}:1`, () => {
      expect(contrast(descentPalette[fg], descentPalette[bg])).toBeGreaterThanOrEqual(min);
    });
  }
});
