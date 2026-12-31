import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createGame, step } from './game';
import { cardCount, deckCount } from './rules';
import { tableFrom, type TableSetup } from './setup';
import type { Card, Command, GameEvent, GameState, PowerId } from './types';

const show = (c: Card | null | undefined) => (!c ? null : c.v === 0 ? 'J' : `${c.v}${c.s[0]}`);

interface Scenario {
  name: string;
  options: GameState['options'];
  setup: TableSetup;
  commands: Command[];
  expect: Record<string, unknown>;
}

const build = (sc: Scenario): GameState => tableFrom(sc.setup, sc.options);

const dir = join(process.cwd(), 'scenarios');
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  describe(file, () => {
    const scenarios: Scenario[] = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    for (const sc of scenarios) {
      it(sc.name, () => {
        const state = build(sc);
        const events: GameEvent[] = [];
        const wantsStall = ((sc.expect.events as string[]) ?? []).includes('stall');
        for (const cmd of sc.commands) events.push(...step(state, cmd));
        const actual: Record<string, unknown> = {
          events: events
            .map((e) => (e.type === 'reject' ? `reject:${e.reason}` : e.type))
            .filter((e) => e !== 'stall' || wantsStall),
          tops: state.piles.map((p) => show(p.at(-1))),
          hands: state.players.map((p) => p.hand.map(show)),
          stacks: state.players.map((p) => p.hand.map((c, i) => (c ? 1 : 0) + p.under[i].length)),
          deckSizes: state.players.map((p) => p.deck.length),
          pileSizes: state.piles.map((p) => p.length),
          turnedSizes: state.turned.map((p) => p.length),
          phase: state.phase,
          winner: state.winner,
          shields: state.players.map((p) => state.t < p.shieldUntil),
          mirages: state.players.map((p) => !!p.mirage),
          powersLeft: state.players.map((p) => p.powers.filter((x) => !x.used).map((x) => x.id)),
        };
        for (const key of Object.keys(sc.expect)) {
          expect(actual[key], key).toEqual(sc.expect[key]);
        }
      });
    }
  });
}

describe('partidas completas', () => {
  it('reparte 25 cartas por jugador y 3 power ups distintos', () => {
    const g = createGame(42, { powerUps: true, refill: 'auto' });
    expect(g.players.map(cardCount)).toEqual([25, 25]);
    for (const p of g.players) expect(new Set(p.powers.map((x) => x.id)).size).toBe(3);
    expect(g.players.flatMap((p) => p.powers).some((x) => x.id === 'servicio')).toBe(false);
  });

  describe('power ups elegidos', () => {
    const mine = (chosen: PowerId[], refill: 'auto' | 'manual' = 'auto', seed = 42) =>
      createGame(seed, { powerUps: true, refill }, chosen).players[0].powers.map((x) => x.id);

    it('sin elegir ninguno reparte lo mismo que siempre', () => {
      expect(createGame(42, { powerUps: true, refill: 'auto' }, [])).toEqual(createGame(42, { powerUps: true, refill: 'auto' }));
    });
    it('da los tres elegidos, y al Rival los suyos al azar', () => {
      const chosen: PowerId[] = ['barajar', 'escudo', 'ojo'];
      expect(mine(chosen)).toEqual(chosen);
      const rivals = [1, 2, 3, 4, 5].map((seed) => createGame(seed, { powerUps: true, refill: 'auto' }, chosen).players[1].powers.map((x) => x.id).join());
      expect(new Set(rivals).size).toBeGreaterThan(1);
    });
    it('completa al azar los que faltan, sin repetir', () => {
      for (let seed = 1; seed < 30; seed++) {
        const got = mine(['escudo'], 'auto', seed);
        expect(got[0]).toBe('escudo');
        expect(new Set(got).size).toBe(3);
      }
    });
    it('el Servicio solo se da con Reposición manual', () => {
      expect(mine(['servicio', 'ojo'])).not.toContain('servicio');
      expect(mine(['servicio', 'ojo'])).toHaveLength(3);
      expect(mine(['servicio', 'ojo'], 'manual').slice(0, 2)).toEqual(['servicio', 'ojo']);
    });
    it('una Partida clásica no los tiene', () => {
      expect(createGame(1, { powerUps: false, refill: 'auto' }, ['ojo']).players[0].powers).toEqual([]);
    });
  });

  it.each([1, 2, 3])('con %i barajas reparte 50 cartas por baraja, por mitades y sin ids repetidos', (decks) => {
    const g = createGame(42, { powerUps: true, refill: 'auto', decks });
    const cards = g.players.flatMap((p) => [...p.hand, ...p.deck]);
    expect(cards.length).toBe(50 * decks);
    expect(g.players.map(cardCount)).toEqual([25 * decks, 25 * decks]);
    expect(g.players.map((p) => p.deck.length)).toEqual([25 * decks - 4, 25 * decks - 4]);
    expect(new Set(cards.map((c) => c!.id)).size).toBe(50 * decks);
    expect(cards.every((c) => c!.id > 0)).toBe(true);
    expect(cards.filter((c) => c!.v === 0).length).toBe(2 * decks);
    for (let v = 1; v <= 12; v++) expect(cards.filter((c) => c!.v === v).length).toBe(4 * decks);
  });

  it('una cantidad de barajas ausente o inválida es 1, y reparte igual que una baraja', () => {
    const one = createGame(42, { powerUps: true, refill: 'auto', decks: 1 });
    expect(JSON.stringify(createGame(42, { powerUps: true, refill: 'auto' }))).toBe(JSON.stringify(one));
    for (const decks of [0, 4, -1, 1.5, NaN, '2', null] as number[]) {
      expect(deckCount(decks), String(decks)).toBe(1);
      expect(JSON.stringify(createGame(42, { powerUps: true, refill: 'auto', decks }))).toBe(JSON.stringify(one));
    }
    expect([1, 2, 3].map(deckCount)).toEqual([1, 2, 3]);
  });

  it('la misma semilla y los mismos comandos dan la misma partida', () => {
    const run = () => {
      const g = createGame(99, { powerUps: true, refill: 'manual' });
      step(g, { t: 3000, type: 'tick' });
      step(g, { t: 3100, type: 'power', p: 0, index: 0 });
      step(g, { t: 9000, type: 'tick' });
      return JSON.stringify(g);
    };
    expect(run()).toBe(run());
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8])('jugando al azar (semilla %i) nunca se pierden cartas y hay ganador', (seed) => {
    for (const refill of ['auto', 'manual'] as const) {
      const decks = refill === 'auto' ? 1 : 1 + (seed % 3);
      const g = createGame(seed, { powerUps: true, refill, decks });
      let r = seed * 7919;
      const rnd = (n: number) => ((r = (r * 1103515245 + 12345) & 0x7fffffff) >> 8) % n;
      let removed = 0;
      let pending = 0;
      for (let t = 0; t < 4_000_000 && g.phase !== 'over'; t += 150) {
        const p = rnd(2) as 0 | 1;
        const kind = rnd(40);
        const cmd: Command =
          kind === 0
            ? { t, type: 'chin', p }
            : kind === 1
              ? { t, type: 'power', p, index: rnd(3) }
              : kind < 8
                ? { t, type: 'draw', p }
                : kind < 14
                  ? { t, type: 'stack', p, from: rnd(4), to: rnd(4) }
                : { t, type: 'play', p, slot: rnd(4), pile: rnd(2) as 0 | 1 };
        const centre = () => [...g.piles, ...g.turned].reduce((n, pile) => n + pile.length, 0);
        for (const e of step(g, cmd)) {
          if (e.type === 'chin' && e.shielded) pending = centre();
          if (e.type === 'flip' && e.reason === 'chin') {
            removed += pending;
            pending = 0;
          }
        }
        const total = cardCount(g.players[0]) + cardCount(g.players[1]) + centre();
        expect(total + removed).toBe(50 * decks);
      }
      expect(g.phase).toBe('over');
    }
  });
});
