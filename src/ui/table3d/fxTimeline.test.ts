import { describe, expect, it } from 'vitest';
import { ALL_POWERS, POWER_KINDS, type PowerId } from '../../engine/types';
import { FX_FRAMES, arcPoint, fxAim, motes, pieceMotion, sample, sparks } from './fxTimeline';

const DEG = Math.PI / 180;
const frames = Array.from({ length: FX_FRAMES * 4 + 1 }, (_, i) => i / 4);

describe('power up FX timeline', () => {
  it('passes exactly through its keys and holds the end values outside them', () => {
    const keys = [
      [3, 1],
      [10, 5],
      [20, -2],
    ] as const;
    for (const [f, v] of keys) expect(sample(keys, f)).toBeCloseTo(v, 9);
    expect(sample(keys, -4)).toBe(1);
    expect(sample(keys, 0)).toBe(1);
    expect(sample(keys, 99)).toBe(-2);
  });

  it('leaves every piece at rest at the first and the last frame', () => {
    for (const kind of POWER_KINDS) {
      for (const f of [0, FX_FRAMES]) {
        const m = pieceMotion(kind, f);
        expect(m.lift).toBeCloseTo(0, 9);
        expect(m.scale).toBeCloseTo(1, 9);
        expect(m.tiltX).toBeCloseTo(0, 9);
        for (const turn of [m.spin, m.flip]) {
          const laps = turn / (2 * Math.PI);
          expect(laps).toBeCloseTo(Math.round(laps), 9);
        }
      }
    }
  });

  it('spins the Ataque piece a full 720 degrees', () => {
    expect(pieceMotion('ataque', FX_FRAMES).spin).toBeCloseTo(720 * DEG, 9);
    expect(Math.max(...frames.map((f) => pieceMotion('ataque', f).spin))).toBeCloseTo(720 * DEG, 9);
  });

  it('never spins the Defensa piece, which tilts up to 68 degrees and swells to 1.25', () => {
    const m = frames.map((f) => pieceMotion('defensa', f));
    expect(m.every((x) => x.spin === 0 && x.flip === 0)).toBe(true);
    expect(Math.max(...m.map((x) => x.tiltX))).toBeCloseTo(68 * DEG, 9);
    expect(Math.max(...m.map((x) => x.scale))).toBeCloseTo(1.25, 9);
  });

  it('flips the Ventaja piece once, 360 degrees', () => {
    const m = frames.map((f) => pieceMotion('ventaja', f));
    expect(Math.max(...m.map((x) => x.flip))).toBeCloseTo(360 * DEG, 9);
    expect(m.every((x) => x.spin === 0)).toBe(true);
  });

  it('aims each power up where it takes effect, for both players', () => {
    const want: Record<PowerId, (who: 0 | 1) => ReturnType<typeof fxAim>> = {
      escudo: (who) => ({ to: 'self', who, style: 'none', blocked: false }),
      ojo: (who) => ({ to: 'piles', who, style: 'glint', blocked: false }),
      servicio: (who) => ({ to: 'deck', who, style: 'glint', blocked: false }),
      cerrojo: (who) => ({ to: 'hand', who: who === 0 ? 1 : 0, style: 'attack', blocked: false }),
      niebla: (who) => ({ to: 'hand', who: who === 0 ? 1 : 0, style: 'attack', blocked: false }),
      barajar: (who) => ({ to: 'hand', who: who === 0 ? 1 : 0, style: 'attack', blocked: false }),
      estocada: (who) => ({ to: 'piles', who, style: 'attack', blocked: false }),
      espejismo: (who) => ({ to: 'piles', who, style: 'subtle', blocked: false }),
    };
    for (const power of ALL_POWERS) {
      for (const who of [0, 1] as const) expect(fxAim(power, who, false)).toEqual(want[power](who));
    }
    for (const who of [0, 1] as const) {
      expect(fxAim('estocada', who, true)).toEqual({ to: 'hand', who: who === 0 ? 1 : 0, style: 'attack', blocked: true });
    }
  });

  it('draws a projectile arc that starts and ends on its endpoints and peaks in between', () => {
    const a = { x: -5, y: 1, z: 3 };
    const b = { x: 0, y: 0.2, z: -3 };
    const p = { x: 0, y: 0, z: 0 };
    expect(arcPoint(p, a, b, 0, 1.5)).toEqual(a);
    expect(arcPoint({ x: 0, y: 0, z: 0 }, a, b, 1, 1.5)).toEqual(b);
    const ys = Array.from({ length: 21 }, (_, i) => arcPoint(p, a, b, i / 20, 1.5).y);
    const top = ys.indexOf(Math.max(...ys));
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThan(20);
    expect(ys[top]).toBeGreaterThan(a.y);
  });

  it('gives the same particles every time, inside their ranges', () => {
    const s = sparks();
    expect(sparks()).toEqual(s);
    expect(s).toHaveLength(16);
    s.forEach((p, i) => {
      expect(Math.abs(p.angle - (2 * Math.PI * i) / 16)).toBeLessThanOrEqual(0.15);
      expect(p.rise).toBeGreaterThanOrEqual(0.1);
      expect(p.rise).toBeLessThanOrEqual(0.6);
      expect(p.dist).toBeGreaterThanOrEqual(1.4);
      expect(p.dist).toBeLessThanOrEqual(2.4);
    });
    const m = motes();
    expect(motes()).toEqual(m);
    expect(m).toHaveLength(26);
    for (const p of m) {
      expect(p.radius).toBeGreaterThanOrEqual(0.45);
      expect(p.radius).toBeLessThanOrEqual(0.75);
      expect(p.height).toBeGreaterThanOrEqual(1.6);
      expect(p.height).toBeLessThanOrEqual(2.8);
      expect(Number.isInteger(p.delay) && p.delay >= 0 && p.delay <= 6).toBe(true);
    }
  });
});
