import { describe, expect, it } from 'vitest';
import { ALL_POWERS } from '../../engine/types';
import { clip, hitStart } from '../powerStrip';
import { CHIN_BEATS } from './chin';
import { chinGuard, FX_TRAVEL_MS, fxClip, fxScale, fxTop, powerFx, struckPile, type FxInput, ringFrame } from './powerFx';

const use = (power: FxInput['power'], who: 0 | 1, over: Partial<FxInput> = {}): FxInput => ({
  power,
  who,
  blocked: false,
  piles: [3, 3],
  mirage: null,
  ...over,
});

describe('struckPile', () => {
  it('is the taller Montón, and the left one when they are level (the engine rule)', () => {
    expect(struckPile([2, 5])).toBe(1);
    expect(struckPile([5, 2])).toBe(0);
    expect(struckPile([4, 4])).toBe(0);
  });
});

describe('powerFx', () => {
  it('strikes the taller Montón with the Estocada, whoever throws it', () => {
    for (const who of [0, 1] as const) {
      expect(powerFx(use('estocada', who, { piles: [2, 6] }))).toMatchObject({ kind: 'estocada', who, at: { zone: 'pile', pile: 1 } });
    }
  });

  it('shows the Escudo in front of the victim when it blocks', () => {
    expect(powerFx(use('estocada', 0, { blocked: true }))).toMatchObject({ kind: 'guard', at: { zone: 'hand', side: 'far' } });
    expect(powerFx(use('estocada', 1, { blocked: true }))).toMatchObject({ kind: 'guard', at: { zone: 'hand', side: 'near' } });
  });

  it('lands Cerrojo, Niebla and Barajar on the Mano of the other side', () => {
    for (const power of ['cerrojo', 'niebla', 'barajar'] as const) {
      expect(powerFx(use(power, 0))).toMatchObject({ kind: power, at: { zone: 'hand', side: 'far' } });
      expect(powerFx(use(power, 1))).toMatchObject({ kind: power, at: { zone: 'hand', side: 'near' } });
    }
  });

  it('keeps the Escudo on its owner, the Ojo between the Montones and the Campanazo on its owner’s Mazo', () => {
    expect(powerFx(use('escudo', 1))).toMatchObject({ at: { zone: 'hand', side: 'far' } });
    expect(powerFx(use('ojo', 0))).toMatchObject({ at: { zone: 'centre' } });
    expect(powerFx(use('servicio', 0))).toMatchObject({ at: { zone: 'deck', side: 'near' } });
    expect(powerFx(use('servicio', 1))).toMatchObject({ at: { zone: 'deck', side: 'far' } });
  });

  it('shows the person’s Espejismo on the Montón that fools the Rival', () => {
    expect(powerFx(use('espejismo', 0, { mirage: 1 }))).toMatchObject({ at: { zone: 'pile', pile: 1 } });
    expect(powerFx(use('espejismo', 0, { mirage: 0 }))).toMatchObject({ at: { zone: 'pile', pile: 0 } });
  });

  it('never gives away the Rival’s Espejismo', () => {
    expect(powerFx(use('espejismo', 1, { mirage: 0 }))).toBeNull();
  });

  it('keeps every effect between 400 and 900 ms, with time left after the icon arrives', () => {
    for (const power of ALL_POWERS) {
      for (const blocked of [false, true]) {
        const fx = powerFx(use(power, 0, { blocked, mirage: 0 }))!;
        expect(fx.ms, fx.kind).toBeGreaterThanOrEqual(400);
        expect(fx.ms, fx.kind).toBeLessThanOrEqual(900);
        expect(fx.ms - FX_TRAVEL_MS, fx.kind).toBeGreaterThanOrEqual(400);
      }
    }
  });
});

describe('what an effect plays', () => {
  it('lasts the trip and what its strip lasts in Pixelorama', () => {
    for (const power of ALL_POWERS) {
      const fx = powerFx(use(power, 0, { mirage: 0 }))!;
      expect(fx.trip, power).toBe(FX_TRAVEL_MS);
      expect(fx.ms, power).toBe(FX_TRAVEL_MS + clip(`${power}-fx`, 'use').total);
    }
  });

  it('plays the block of the Escudo when it stops something', () => {
    expect(fxClip('guard')).toEqual(clip('escudo-fx', 'block'));
    expect(powerFx(use('estocada', 0, { blocked: true }))!.ms).toBe(FX_TRAVEL_MS + clip('escudo-fx', 'block').total);
  });

  it('turns only the Estocada, and only when the Rival uses it', () => {
    for (const power of ALL_POWERS) {
      expect(powerFx(use(power, 0, { mirage: 0 }))!.turn, power).toBe(false);
      if (power !== 'espejismo') expect(powerFx(use(power, 1))!.turn, power).toBe(power === 'estocada');
    }
    expect(powerFx(use('estocada', 1, { blocked: true }))!.turn).toBe(false);
  });

  it('makes the Montón jump when the sword touches it, and nothing else', () => {
    expect(powerFx(use('estocada', 0))!.strike).toBe(FX_TRAVEL_MS + hitStart(clip('estocada-fx', 'use')));
    expect(powerFx(use('estocada', 0, { blocked: true }))!.strike).toBeNull();
    expect(powerFx(use('cerrojo', 0))!.strike).toBeNull();
  });
});

describe('fxScale', () => {
  const one = { w: 64, h: 64 };
  /** What the table measures at 844 x 390 and at 1180 x 750. */
  it('is about a card for a square effect, on a Montón or over a whole Mano', () => {
    expect(fxScale(one, { w: 110, h: 112 })).toBe(2);
    expect(fxScale(one, { w: 394, h: 112 })).toBe(2);
    expect(fxScale(one, { w: 204, h: 220 })).toBe(4);
    expect(fxScale(one, { w: 543, h: 158 })).toBe(3);
  });

  it('is smaller over the Chin button, which has to show around it', () => {
    expect(fxScale(one, { w: 384, h: 112 }, 'centre')).toBe(2);
    expect(fxScale(one, { w: 612, h: 220 }, 'centre')).toBe(3);
  });

  /** Manos measured at 844 x 390, 1180 x 750 and 1536 x 729, near and far. */
  it('covers the four cards of the Mano with a wide one, under twice their height', () => {
    const mano = { w: 160, h: 64 };
    for (const [w, h, k] of [[394, 112, 3], [284, 81, 2], [754, 220, 5], [543, 158, 4], [762, 222, 5], [549, 160, 4]]) {
      expect(fxScale(mano, { w, h })).toBe(k);
      expect(k * mano.w).toBeGreaterThanOrEqual(w);
      expect(k * mano.h).toBeLessThan(2 * h);
    }
  });

  it('is always a whole number, never under one', () => {
    for (let w = 20; w < 260; w += 7) {
      const k = fxScale(one, { w, h: w * 1.2 });
      expect(Number.isInteger(k) && k >= 1, String(w)).toBe(true);
    }
  });
});

describe('fxTop', () => {
  it('centres an effect on what it hits', () => {
    expect(fxTop({ y: 300, limit: null }, 128)).toBe(236);
  });

  it('keeps one over a Mano off the row of the Montones, on either side', () => {
    expect(fxTop({ y: 325, limit: { side: 'near', y: 242 } }, 192)).toBe(242);
    expect(fxTop({ y: 114, limit: { side: 'far', y: 235 } }, 256)).toBe(-21);
    expect(fxTop({ y: 61, limit: { side: 'far', y: 130 } }, 128)).toBe(-3);
  });
});

describe('chinGuard', () => {
  it('flashes the Escudo where the glasses were, clear of the plates and of ¡CHIN!', () => {
    expect(chinGuard({ shielded: true, taker: 0 })).toMatchObject({ kind: 'guard', who: 1, at: { zone: 'toast' } });
    expect(chinGuard({ shielded: true, taker: 1 })).toMatchObject({ who: 0, at: { zone: 'toast' } });
  });

  it('plays the whole block, sooner if that is what it takes to fit', () => {
    const { total } = clip('escudo-fx', 'block');
    const fx = chinGuard({ shielded: true, taker: 0 })!;
    expect(fx).toMatchObject({ trip: 0, ms: total, delay: Math.min(CHIN_BEATS.sweep, 1500 - total) });
  });

  it('does nothing when no Escudo stopped the Chin, and ends inside the Chin pause', () => {
    expect(chinGuard({ shielded: false, taker: 1 })).toBeNull();
    const fx = chinGuard({ shielded: true, taker: 1 })!;
    expect(fx.delay + fx.ms).toBeLessThanOrEqual(1500);
  });
});

describe('the ring of a power up that is acting', () => {
  const ring = { first: 1, last: 21 };

  it('empties with the time left, and is only empty when it is over', () => {
    expect([1, 0.5, 0.01, 0].map((left) => ringFrame(ring, left))).toEqual([1, 11, 20, 21]);
    expect([1.2, -0.1].map((left) => ringFrame(ring, left))).toEqual([1, 21]);
  });

  it('is drawn emptying for the three kinds', () => {
    for (const kind of ['ataque', 'defensa', 'ventaja'] as const) {
      const { first, last } = clip('status', kind);
      expect(last - first, kind).toBeGreaterThan(9);
    }
  });
});
