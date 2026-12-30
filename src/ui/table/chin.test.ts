import { describe, expect, it } from 'vitest';
import { step } from '../../engine/game';
import { tableFrom } from '../../engine/setup';
import { TIMING } from '../../engine/types';
import { CHIN_BEATS, chinLit, chinScene } from './chin';

const DECK = ['1o', '2o', '3o', '4o', '5o', '6o'];
const table = (piles: string[][]) =>
  tableFrom(
    {
      players: [
        { hand: ['8o', '1c', '11e', '4b'], deck: DECK, powers: ['ojo'] },
        { hand: ['8c', '1b', '11o', '4e'], deck: DECK },
      ],
      piles,
    },
    { powerUps: true, refill: 'auto' },
  );
const MATCH = [
  ['2o', '7e'],
  ['10c', '7b'],
];

const fooled = (piles: string[][]) => {
  const state = table(piles);
  state.players[0].mirage = { pile: 0, until: 5000 };
  return state;
};
const NO_MATCH = [
  ['2o', '7e'],
  ['10c', '8b'],
];

describe('the lit Chin button', () => {
  it('lights up whenever the two Montones show the same value', () => {
    expect(chinLit(table(MATCH), 0)).toBe(true);
  });

  it('stays at rest while they do not match', () => {
    expect(chinLit(table(NO_MATCH), 0)).toBe(false);
  });

  it('stays at rest while there are too few cards on the Montones to call', () => {
    expect(chinLit(table([['7e'], ['10c', '7b']]), 0)).toBe(false);
  });

  it('stays at rest with two jokers on top', () => {
    expect(chinLit(table([['2o', 'J'], ['10c', 'J']]), 0)).toBe(false);
  });

  it('falls for an Espejismo, like the person looking at the Montones', () => {
    expect(chinLit(fooled(NO_MATCH), 0)).toBe(true);
  });

  it('is not fooled under the Ojo del Timbero, which only answers to a real match', () => {
    const lie = fooled(NO_MATCH);
    lie.players[0].eyeUntil = 5000;
    expect(chinLit(lie, 10)).toBe(false);
    const real = table(MATCH);
    real.players[0].eyeUntil = 5000;
    expect(chinLit(real, 10)).toBe(true);
  });

  it('stays at rest once the Chin has been called', () => {
    const state = table(MATCH);
    step(state, { t: 10, type: 'chin', p: 0 });
    expect(chinLit(state, 10)).toBe(false);
  });
});

describe('who called and where the Montones go', () => {
  const scene = (p: 0 | 1, ok: boolean, shielded = false) =>
    chinScene({ p, ok, taker: ok ? (p === 0 ? 1 : 0) : p, shielded });

  it('sends the Montones across the table after a good Chin', () => {
    expect(scene(0, true)).toEqual({ ok: true, caller: 'near', to: 'far', light: 'good' });
    expect(scene(1, true)).toEqual({ ok: true, caller: 'far', to: 'near', light: 'bad' });
  });

  it('sends them back to whoever called it wrong', () => {
    expect(scene(0, false)).toEqual({ ok: false, caller: 'near', to: 'near', light: 'bad' });
    expect(scene(1, false)).toEqual({ ok: false, caller: 'far', to: 'far', light: 'good' });
  });

  it('sends them to nobody when the Escudo del Mozo stops it', () => {
    expect(scene(0, true, true)).toEqual({ ok: true, caller: 'near', to: null, light: 'saved' });
    expect(scene(1, true, true)).toEqual({ ok: true, caller: 'far', to: null, light: 'saved' });
  });
});

describe('the beats of the cinematic', () => {
  it('lasts between 1400 and 1600 ms, the pause of the engine', () => {
    expect(CHIN_BEATS.total).toBe(TIMING.chinPause);
    expect(CHIN_BEATS.total).toBeGreaterThanOrEqual(1400);
    expect(CHIN_BEATS.total).toBeLessThanOrEqual(1600);
  });

  it('clinks, shouts, says who and only then sweeps the Montones, all inside the pause', () => {
    const { clink, shout, words, sweep, sweepMs, total } = CHIN_BEATS;
    expect(clink).toBeLessThanOrEqual(shout);
    expect(shout).toBeLessThan(words);
    expect(words).toBeLessThan(sweep);
    expect(sweep + sweepMs).toBeLessThanOrEqual(total);
  });

  it('spills the glass of a wrong Chin fast: the words land with the wine, and it is over before the Montones leave', () => {
    const { spillHit, spill, spillFrames, words, sweep, total } = CHIN_BEATS;
    // A whole number of frames, and the hit falls on one of them.
    expect(spill % spillFrames).toBe(0);
    expect(spillHit % (spill / spillFrames)).toBe(0);
    expect(spillHit).toBeLessThan(words);
    expect(words).toBeLessThan(spill);
    expect(spill).toBeLessThan(sweep);
    expect(sweep).toBeLessThan(total);
  });

  it('keeps the rule: the Montones change hands when the pause ends, not before', () => {
    const state = table(MATCH);
    step(state, { t: 0, type: 'chin', p: 0 });
    step(state, { t: TIMING.chinPause - 1, type: 'tick' });
    expect(state.players[1].deck.length).toBe(DECK.length);
    step(state, { t: TIMING.chinPause, type: 'tick' });
    // Four cards taken, and one turned back up to open a Montón.
    expect(state.players[1].deck.length).toBe(DECK.length + 4 - 1);
    expect(state.phase).toBe('playing');
  });
});
