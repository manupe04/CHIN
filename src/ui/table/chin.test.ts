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

describe('the lit Chin button', () => {
  it("does not give a match away: without the Ojo del Timbero it stays at rest", () => {
    expect(chinLit(table(MATCH), 0)).toBe(false);
  });

  it('lights up under the Ojo del Timbero while the Montones match', () => {
    const state = table(MATCH);
    step(state, { t: 10, type: 'power', p: 0, index: 0 });
    expect(chinLit(state, 10)).toBe(true);
    expect(chinLit(state, 10 + TIMING.eye)).toBe(false);
  });

  it('stays at rest under the Ojo while they do not match', () => {
    const state = table([
      ['2o', '7e'],
      ['10c', '8b'],
    ]);
    step(state, { t: 10, type: 'power', p: 0, index: 0 });
    expect(chinLit(state, 10)).toBe(false);
  });
});

describe('who called and where the Montones go', () => {
  const scene = (p: 0 | 1, ok: boolean, shielded = false) =>
    chinScene({ p, ok, taker: ok ? (p === 0 ? 1 : 0) : p, shielded });

  it('sends the Montones across the table after a good Chin', () => {
    expect(scene(0, true)).toEqual({ ok: true, caller: 'near', to: 'far' });
    expect(scene(1, true)).toEqual({ ok: true, caller: 'far', to: 'near' });
  });

  it('sends them back to whoever called it wrong', () => {
    expect(scene(0, false)).toEqual({ ok: false, caller: 'near', to: 'near' });
    expect(scene(1, false)).toEqual({ ok: false, caller: 'far', to: 'far' });
  });

  it('sends them to nobody when the Escudo del Mozo stops it', () => {
    expect(scene(0, true, true)).toEqual({ ok: true, caller: 'near', to: null });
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
