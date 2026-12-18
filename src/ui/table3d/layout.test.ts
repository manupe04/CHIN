import { describe, expect, it } from 'vitest';
import { ANCHORS } from './anchors';
import { CHIN_HALF, CHIN_POS, DECKS, FELT_Y, MY_HAND, PILE_X, PILE_Z, PLAY_SHARE, cameraFor, handFan, powerPos, scatter, slotX } from './layout';

describe('3D table layout', () => {
  it('centres a row of slots', () => {
    expect([0, 1, 2, 3].map((i) => slotX(i, 4, 1.3))).toEqual([-1.95, -0.65, 0.65, 1.95].map((x) => expect.closeTo(x, 9)));
    expect(slotX(0, 1, 1.3)).toBe(0);
    expect(slotX(0, 2, 1, 5)).toBe(4.5);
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

  it('frames the game like the Blender camera on a 16:9 screen and keeps that height when wider', () => {
    const wide = cameraFor(16 / 9);
    const [x, y, z] = ANCHORS.camera.pos;
    expect(wide.pos.x).toBeCloseTo(x);
    expect(wide.pos.y).toBeCloseTo(y);
    expect(wide.pos.z).toBeCloseTo(z);
    const tanH = Math.tan(ANCHORS.camera.hfov / 2);
    expect(Math.tan((wide.fov * Math.PI) / 360) * (16 / 9)).toBeCloseTo(tanH);
    expect(cameraFor(21 / 9)).toEqual(wide);
  });

  it('keeps the playable width of the table in view on narrow screens', () => {
    const wide = cameraFor(16 / 9);
    const tanH = Math.tan(ANCHORS.camera.hfov / 2);
    for (const aspect of [4 / 3, 1, 9 / 16, 9 / 20]) {
      const c = cameraFor(aspect);
      const dist = (v: typeof c) => Math.hypot(v.pos.x - v.look.x, v.pos.y - v.look.y, v.pos.z - v.look.z);
      // the half-width visible at the look point keeps the playable share of the 16:9 framing
      const halfW = Math.tan((c.fov * Math.PI) / 360) * aspect * dist(c);
      expect(halfW).toBeGreaterThanOrEqual(PLAY_SHARE * tanH * dist(wide) - 1e-9);
      expect(c.fov).toBeLessThanOrEqual(72.01);
      expect(c.look).toEqual(wide.look);
    }
    expect(cameraFor(9 / 16).pos.y).toBeGreaterThan(wide.pos.y);
  });

  it('puts every anchor the table needs on the felt, where the art has it', () => {
    expect(FELT_Y).toBeGreaterThan(0);
    expect(PILE_X[0]).toBeLessThan(0);
    expect(PILE_X[1]).toBeGreaterThan(0);
    expect(DECKS).toHaveLength(2);
    expect(MY_HAND.fan).toHaveLength(4);
    expect(MY_HAND.y).toBeGreaterThan(FELT_Y);
    expect(MY_HAND.tilt).toBeGreaterThan(0);
    expect(MY_HAND.tilt).toBeLessThan(Math.PI / 2);
    expect(ANCHORS.myPowers.length).toBeGreaterThanOrEqual(2);
    expect(ANCHORS.foePowers.length).toBeGreaterThanOrEqual(2);
    expect(MY_HAND.z).toBeGreaterThan(PILE_Z);
  });

  it('keeps the Montones clear of the CHIN button', () => {
    for (const x of PILE_X) {
      const inner = Math.abs(x - CHIN_POS.x) - 0.5 - 0.07;
      expect(inner).toBeGreaterThan(CHIN_HALF.w - 0.1);
    }
  });

  it('spaces power up pieces as in the art and keeps the spacing for extra ones', () => {
    const mine = [0, 1, 2, 3].map((i) => powerPos(0, i));
    expect(mine[0].x).toBeCloseTo(ANCHORS.myPowers[0].pos[0]);
    expect(mine[3].x - mine[2].x).toBeCloseTo(mine[2].x - mine[1].x);
    expect(mine.every((p) => p.y === FELT_Y)).toBe(true);
    const foe = powerPos(1, 0);
    expect(foe.z).toBeLessThan(0);
  });

  it('fans the four cards of my rack and keeps fewer cards straight', () => {
    expect([0, 1, 2, 3].map((i) => handFan(i, 4))).toEqual([...MY_HAND.fan]);
    expect(handFan(0, 3)).toBe(0);
  });
});
