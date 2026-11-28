import { describe, expect, it } from 'vitest';
import { projectById, projects } from '@/content';
import { HOMES } from '../../motion/template';

describe('Descent: where each project card lives', () => {
  const placed = Object.values(HOMES).flat();
  it('places every project exactly once', () => {
    expect([...placed].sort()).toEqual(projects.map((p) => p.id).sort());
  });
  for (const [layer, ids] of Object.entries(HOMES)) {
    for (const id of ids) {
      it(`${id} sits on a layer its own content lists (${layer})`, () => {
        expect(projectById(id).layers).toContain(layer);
      });
    }
  }
});
