import { describe, expect, it } from 'vitest';
import { createGame, step } from '../engine/game';
import { cardCount } from '../engine/rules';
import { tableFrom, type PlayerSetup } from '../engine/setup';
import { TIMING, type Command, type PowerId } from '../engine/types';
import { Bot, RIVALS, type RivalProfile } from './bot';
import { ALL_RIVALS, BUENOS_AIRES, type Style } from './rivals';

function seeded(seed: number) {
  let r = seed;
  return () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
}

/** A table for the bot, sitting at 1, that has nothing to do unless `me` or `piles` say so. */
const tableFor = (me: PlayerSetup, piles: string[][], foe: Partial<PlayerSetup> = {}) =>
  tableFrom({ players: [{ hand: ['2o', '3c', '2e', '3b'], deck: ['4o'], ...foe }, me] , piles }, { powerUps: true, refill: 'auto' });
/** Runs the bot from `from` to `to` and returns what it did, already applied to the table. */
function watch(g: ReturnType<typeof tableFor>, bot: Bot, from: number, to: number): Command[] {
  const done: Command[] = [];
  for (let t = from; t < to && g.phase === 'playing'; t += 16) {
    step(g, { t, type: 'tick' });
    for (const cmd of bot.update(g)) {
      step(g, cmd);
      done.push(cmd);
    }
  }
  return done;
}
const ROXY = RIVALS[1];
const half = () => 0.5;

describe('the bot and the power ups', () => {
  const PILES = [['7c', '6c', '7o'], ['11e']];

  it('does not cover its own Espejismo', () => {
    const g = tableFor({ hand: ['8c', '1o', '3e', '4b'], deck: ['5o'] }, PILES);
    g.players[0].mirage = { pile: 0, until: TIMING.mirage };
    const bot = new Bot(ROXY, 1, half);
    expect(watch(g, bot, 0, TIMING.mirage)).toEqual([]);
    expect(watch(g, bot, TIMING.mirage, 6000)[0]).toMatchObject({ type: 'play', slot: 0 });
  });

  it('is slowed by the Humo del Salón even with a play already planned', () => {
    const when = (fogAt: number | null) => {
      const g = tableFor({ hand: ['8c', '1o', '3e', '4b'], deck: ['5o'] }, PILES);
      const bot = new Bot(ROXY, 1, half);
      const early = watch(g, bot, 0, 1200);
      expect(early).toEqual([]);
      if (fogAt !== null) g.players[1].fogUntil = fogAt + TIMING.fog;
      return watch(g, bot, 1200, 9000)[0].t;
    };
    expect(when(1200)).toBeGreaterThan(when(null) + 1000);
  });

  it('plays the card it chose after a Barajar moves it', () => {
    const g = tableFor({ hand: ['8c', '1o', '3e', '4b'], deck: ['5o'] }, PILES);
    const bot = new Bot(ROXY, 1, half);
    watch(g, bot, 0, 1200);
    g.players[1].hand.reverse();
    expect(watch(g, bot, 1200, 6000)[0]).toMatchObject({ type: 'play', slot: 3 });
  });

  it('is no longer fooled by an Espejismo once it has the Ojo del Timbero', () => {
    const g = tableFor({ hand: ['1c', '2o', '3e', '4b'], deck: ['5o'] }, PILES, { hand: ['8o', '3c', '2e', '3b'] });
    g.players[1].mirage = { pile: 0, until: 9000 };
    const bot = new Bot({ ...ROXY, mirageFall: 1 }, 1, half);
    watch(g, bot, 0, 300);
    g.players[1].eyeUntil = 9000;
    expect(watch(g, bot, 300, 4000)).toEqual([]);
  });

  it('keeps the Humo del Salón for when the person can play', () => {
    const g = tableFor({ hand: ['1c', '2o', '3e', '4b'], deck: ['5o'], powers: ['niebla'] }, PILES);
    step(g, { t: 0, type: 'tick' });
    expect(g.stallUntil).toBeGreaterThan(0);
    const bot = new Bot(ROXY, 1, () => 0);
    bot.update(g);
    // Its power ups are ready at 6000: a Bloqueo is still on by then.
    g.t = 6000;
    expect(bot.update(g).filter((c) => c.type === 'power')).toEqual([]);
    g.stallUntil = 0;
    g.t = 8000;
    expect(bot.update(g).filter((c) => c.type === 'power')).toHaveLength(1);
  });
});

describe('rivales', () => {
  it.each(ALL_RIVALS.map((r) => [r.name, r] as const))('%s termina una partida contra otro rival', (_n, profile) => {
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

  /** How many of `n` Partidas `a` wins against `b`. */
  function wins(a: RivalProfile, b: RivalProfile, n: number, powerUps = true) {
    let won = 0;
    for (let seed = 1; seed <= n; seed++) {
      const g = createGame(seed * 7919, { powerUps, refill: 'auto' });
      const bots = [new Bot(a, 0, seeded(seed * 31)), new Bot(b, 1, seeded(seed * 57 + 100))];
      for (let t = 0; t < 3_600_000 && g.phase !== 'over'; t += 16) {
        step(g, { t, type: 'tick' });
        for (const bot of bots) for (const cmd of bot.update(g)) step(g, cmd);
      }
      if (g.winner === 0) won++;
    }
    return won;
  }

  it('there is one Rival for each level, from easiest to hardest', () => {
    expect(RIVALS.map((r) => r.stars)).toEqual([1, 2, 3.5, 4, 5]);
  });

  it.each(RIVALS.slice(1).map((r, i) => [r.name, r, RIVALS[i]] as const))('%s beats the level below most of the time', (_n, high, low) => {
    expect(wins(high, low, 60)).toBeGreaterThan(33);
  });

  it('Buenos Aires has seven Rivales in the Tabla, getting harder, and a Campeón above all of them', () => {
    const { table, champion } = BUENOS_AIRES;
    expect(new Set(table.map((r) => r.id)).size).toBe(7);
    const stars = table.map((r) => r.stars);
    expect(stars).toEqual([...stars].sort((a, b) => a - b));
    expect(champion.stars).toBeGreaterThan(Math.max(...stars));
    expect(table).not.toContain(champion);
  });
});

describe('estilos', () => {
  const plain = { ...RIVALS[1], styles: [] as Style[], mind: 0 as const };
  const as = (...styles: Style[]): RivalProfile => ({ ...plain, styles });

  /** What the Rival does first on a still table. */
  function first(profile: RivalProfile, hand: string[], piles: string[][], seed: number, foe = ['5b', '5o', '5c', '5e']): Command {
    const g = tableFrom({ players: [{ hand: foe, deck: ['1o'] }, { hand, deck: ['1c', '1e'] }], piles }, { powerUps: false, refill: 'auto' });
    const bot = new Bot(profile, 1, seeded(seed));
    for (let t = 0; t < 20_000; t += 16) {
      g.t = t;
      const [cmd] = bot.update(g);
      if (cmd) return cmd;
    }
    throw new Error('it did nothing');
  }
  const seeds = Array.from({ length: 20 }, (_, i) => i * 101 + 3);

  it('an apilador stacks first; without the style it does not always', () => {
    const go = (p: RivalProfile) => seeds.filter((s) => first(p, ['7o', '7c', '3b', '9e'], [['8c'], ['4e']], s).type === 'stack').length;
    expect(go(as('apilador'))).toBe(seeds.length);
    expect(go(as())).toBeLessThan(seeds.length);
  });

  it('a cazador leaves both Montones alike when it can', () => {
    const go = (p: RivalProfile) =>
      seeds.filter((s) => {
        const c = first(p, ['7o', '9c', '1b', '12e'], [['8c'], ['9e']], s);
        return c.type === 'play' && c.slot === 1 && c.pile === 0;
      }).length;
    expect(go(as('cazador'))).toBe(seeds.length);
    expect(go(as())).toBeLessThan(seeds.length);
  });

  it('a Rival that thinks keeps the card that opens another Jugada', () => {
    // 7 on the 8 lets the 6 follow; 9 on the 8 leads nowhere.
    const go = (mind: 0 | 1) =>
      seeds.filter((s) => {
        const c = first({ ...plain, mind }, ['7o', '9c', '6b', '3e'], [['8c'], ['1e']], s);
        return c.type === 'play' && c.slot === 0;
      }).length;
    expect(go(1)).toBe(seeds.length);
    expect(go(0)).toBeLessThan(seeds.length);
  });

  it('the hardest one also closes the way of the other Jugador', () => {
    // Both cards open nothing for it, but the 9 would let the other play three tens.
    const foe = ['10o', '10c', '10e', '2b'];
    const go = (mind: 1 | 2) =>
      seeds.filter((s) => {
        const c = first({ ...plain, mind }, ['7o', '9c', '3b', '4e'], [['8c'], ['6e', '5o', '12b']], s, foe);
        return c.type === 'play' && c.slot === 0;
      }).length;
    expect(go(2)).toBe(seeds.length);
    expect(go(1)).toBeLessThan(seeds.length);
  });

  it('an apurado sometimes sings a Chin mal cantado; the others never do without an Espejismo', () => {
    const bad = (p: RivalProfile) => {
      let n = 0;
      for (let seed = 25; seed <= 36; seed++) {
        const g = createGame(seed, { powerUps: false, refill: 'auto' });
        const bots = [new Bot(plain, 0, seeded(seed)), new Bot(p, 1, seeded(seed + 50))];
        for (let t = 0; t < 3_600_000 && g.phase !== 'over'; t += 16)
          for (const cmd of [{ t, type: 'tick' } as Command, ...bots.flatMap((b) => b.update(g))])
            for (const e of step(g, cmd)) if (e.type === 'chin' && e.p === 1 && !e.ok) n++;
      }
      return n;
    };
    expect(bad(as('apurado'))).toBeGreaterThan(0);
    expect(bad(as())).toBe(0);
  });

  it('a gastador uses a power up early and a guardador waits for the end', () => {
    const at = (p: RivalProfile) => {
      const powers: PowerId[] = ['barajar', 'niebla', 'ojo'];
      const deck = Array.from({ length: 30 }, () => '1o');
      const g = tableFrom(
        { players: [{ hand: ['5b', '5o', '5c', '5e'], deck }, { hand: ['3b', '3o', '3c', '3e'], deck, powers }], piles: [['8c'], ['10e']] },
        { powerUps: true, refill: 'auto' },
      );
      const bot = new Bot(p, 1, seeded(9));
      for (let t = 0; t < 70_000; t += 16) {
        g.t = t;
        if (bot.update(g).some((c) => c.type === 'power')) return t;
      }
      return Infinity;
    };
    expect(at(as('gastador'))).toBeLessThan(11_000);
    expect(at(as())).toBeLessThan(Infinity);
    expect(at(as('guardador'))).toBe(Infinity);
  });

  it('keeps the Escudo until the Montones are worth it', () => {
    const uses = (piles: string[][]) => {
      const deck = Array.from({ length: 30 }, () => '1o');
      const g = tableFrom(
        { players: [{ hand: ['5b', '5o', '5c', '5e'], deck }, { hand: ['3b', '3o', '3c', '3e'], deck, powers: ['escudo'] }], piles },
        { powerUps: true, refill: 'auto' },
      );
      const bot = new Bot(as('gastador'), 1, seeded(9));
      for (let t = 0; t < 30_000; t += 16) {
        g.t = t;
        if (bot.update(g).some((c) => c.type === 'power')) return true;
      }
      return false;
    };
    expect(uses([['8c'], ['10e']])).toBe(false);
    expect(uses([['8c', '8o', '8e'], ['10e', '10c', '10o']])).toBe(true);
  });

  it('a nervioso slows down when losing', () => {
    const time = (p: RivalProfile) => {
      const deck = Array.from({ length: 20 }, () => '1o');
      const g = tableFrom({ players: [{ hand: ['5b', null, null, null], deck: [] }, { hand: ['7b', '3o', '3c', '3e'], deck }], piles: [['8c'], ['12e']] }, { powerUps: false, refill: 'auto' });
      const bot = new Bot(p, 1, seeded(9));
      for (let t = 0; ; t += 16) {
        g.t = t;
        if (bot.update(g).some((c) => c.type === 'play')) return t;
      }
    };
    expect(time(as('nervioso'))).toBeGreaterThan(time(as()) * 1.2);
  });
});
