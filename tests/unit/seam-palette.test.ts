import { describe, expect, it } from 'vitest';
import { contrast } from '@/lib/color';
import { seamContrastPairs, seamPalette } from '@/styles/palettes';

describe('seam palette', () => {
  it('uses 6-digit hex colours only', () => {
    for (const [name, value] of Object.entries(seamPalette)) expect(value, name).toMatch(/^#[0-9a-f]{6}$/);
  });
  for (const [fg, bg, min] of seamContrastPairs) {
    it(`${fg} on ${bg} is at least ${min}:1`, () => {
      expect(contrast(seamPalette[fg], seamPalette[bg])).toBeGreaterThanOrEqual(min);
    });
  }
});
