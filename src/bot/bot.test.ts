import { describe, expect, it } from 'vitest';
import { createGame, step } from '../engine/game';
import { cardCount } from '../engine/rules';
import { Bot, RIVALS } from './bot';

function seeded(seed: number) {
  let r = seed;
  return () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
}

describe('rivales', () => {
  it.each(RIVALS.map((r) => [r.name, r] as const))('%s termina una partida contra otro rival', (_n, profile) => {
    for (const refill of ['auto', 'manual'] as const) {
      const g = createGame(5, { powerUps: true, refill });
      const bots = [new Bot(profile, 0, seeded(1)), new Bot(RIVALS[1], 1, seeded(2))];
      let t = 0;
      for (; t < 3_600_000 && g.phase !== 'over'; t += 16) {
        step(g, { t, type: 'tick' });
        for (const b of bots) for (const cmd of b.update(g)) step(g, cmd);
      }
      expect(g.phase).toBe('over');
      expect(cardCount(g.players[g.winner!])).toBe(0);
    }
  });

  it('dos rivales terminan una partida de 3 barajas', () => {
    const g = createGame(5, { powerUps: true, refill: 'auto', decks: 3 });
    expect(g.players.map(cardCount)).toEqual([75, 75]);
    const bots = [new Bot(RIVALS[2], 0, seeded(1)), new Bot(RIVALS[1], 1, seeded(2))];
    for (let t = 0; t < 3_600_000 && g.phase !== 'over'; t += 16) {
      step(g, { t, type: 'tick' });
      for (const b of bots) for (const cmd of b.update(g)) step(g, cmd);
    }
    expect(g.phase).toBe('over');
    expect(cardCount(g.players[g.winner!])).toBe(0);
  });

  it('Alistair le gana a Valentin la mayoría de las veces', () => {
    let wins = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const g = createGame(seed, { powerUps: false, refill: 'auto' });
      const bots = [new Bot(RIVALS[2], 0, seeded(seed)), new Bot(RIVALS[0], 1, seeded(seed + 100))];
      for (let t = 0; t < 3_600_000 && g.phase !== 'over'; t += 16) {
        step(g, { t, type: 'tick' });
        for (const b of bots) for (const cmd of b.update(g)) step(g, cmd);
      }
      if (g.winner === 0) wins++;
    }
    expect(wins).toBeGreaterThan(14);
  });
});
