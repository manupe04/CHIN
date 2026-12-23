import { describe, expect, it } from 'vitest';
import { ALL_POWERS } from '../../engine/types';
import { chinGuard, FX_TRAVEL_MS, powerFx, struckPile, type FxInput } from './powerFx';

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

describe('chinGuard', () => {
  it('flashes the Escudo on whoever it saved from the Montones', () => {
    expect(chinGuard({ shielded: true, taker: 0 })).toMatchObject({ kind: 'guard', who: 1, at: { zone: 'hand', side: 'near' } });
    expect(chinGuard({ shielded: true, taker: 1 })).toMatchObject({ at: { zone: 'hand', side: 'far' } });
  });

  it('does nothing when no Escudo stopped the Chin, and ends inside the Chin pause', () => {
    expect(chinGuard({ shielded: false, taker: 1 })).toBeNull();
    const fx = chinGuard({ shielded: true, taker: 1 })!;
    expect(fx.delay + fx.ms).toBeLessThanOrEqual(1500);
  });
});
