import { describe, expect, it } from 'vitest';
import { step } from './game';
import { visibleTops } from './rules';
import { tableFrom } from './setup';
import { TIMING } from './types';

const table = (piles: string[][], rng = 7) => {
  const state = tableFrom(
    {
      players: [
        { hand: ['8c', '4o', '4e', '4b'], deck: ['5o'] },
        { hand: ['2o', '2c', '2e', '2b'], deck: ['3o'], powers: ['espejismo'] },
      ],
      piles,
    },
    { powerUps: true, refill: 'auto' },
  );
  state.rng = rng;
  return state;
};
const cast = (state: ReturnType<typeof table>) => step(state, { t: 100, type: 'power', p: 1, index: 0 });
const values = (tops: ReturnType<typeof visibleTops>) => tops.map((c) => c?.v);

describe('Espejismo', () => {
  const PILES = [['7c', '6c', '7o'], ['11e']];

  it('is over on time', () => {
    const state = table(PILES);
    cast(state);
    const [a, b] = values(visibleTops(state, 0));
    expect(a).toBe(b);
    step(state, { t: 100 + TIMING.mirage, type: 'tick' });
    expect(values(visibleTops(state, 0))).toEqual([7, 11]);
  });

  it('shows the real cards as soon as a card lands on either Montón', () => {
    const state = table(PILES);
    cast(state);
    step(state, { t: 300, type: 'play', p: 0, slot: 0, pile: 0 });
    expect(values(visibleTops(state, 0))).toEqual([8, 11]);
  });

  it('never fakes the value of a Comodín, so using it always shows something', () => {
    for (let rng = 1; rng <= 20; rng++) {
      const state = table([['7c', '6c', 'J'], ['11e']], rng);
      cast(state);
      expect(values(visibleTops(state, 0)), `rng ${rng}`).toEqual([11, 11]);
    }
  });

  it('is not spent on two Comodines', () => {
    const state = table([['7c', 'J'], ['11e', 'J']]);
    expect(cast(state)[0]).toMatchObject({ type: 'reject', reason: 'no-effect' });
    expect(state.players[1].powers[0].used).toBe(false);
  });
});
