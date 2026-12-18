import { describe, expect, it } from 'vitest';
import { cameraFor, scatter, slotX } from './layout';

describe('3D table layout', () => {
  it('centres a row of slots on 0', () => {
    expect([0, 1, 2, 3].map((i) => slotX(i, 4, 1.3))).toEqual([-1.95, -0.65, 0.65, 1.95].map((x) => expect.closeTo(x, 9)));
    expect(slotX(0, 1, 1.3)).toBe(0);
  });

  it('scatters a card on a Montón the same way every time, within a small range', () => {
    for (const id of [1, 7, 42, -1, -2]) {
      const a = scatter(id);
      expect(scatter(id)).toEqual(a);
      expect(Math.abs(a.dx)).toBeLessThanOrEqual(0.07);
      expect(Math.abs(a.dz)).toBeLessThanOrEqual(0.07);
      expect(Math.abs(a.rot)).toBeLessThanOrEqual(0.25);
    }
  });

  it('pulls the camera back on narrow screens and keeps it on wide ones', () => {
    const wide = cameraFor(16 / 9);
    expect(wide.pos).toEqual({ x: 0, y: 9.5, z: 8.5 });
    const phone = cameraFor(9 / 16);
    expect(phone.pos.y).toBeGreaterThan(wide.pos.y);
    expect(phone.pos.z / phone.pos.y).toBeCloseTo(8.5 / 9.5);
  });
});
