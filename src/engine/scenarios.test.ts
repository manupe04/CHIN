import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createGame, step } from './game';
import { cardCount } from './rules';
import type { Card, Command, GameEvent, GameState, PlayerState, PowerId, Suit } from './types';

const SUITS: Record<string, Suit> = { o: 'oro', c: 'copa', e: 'espada', b: 'basto' };
let nextId = 1;

function parse(code: string | null): Card | null {
  if (code === null) return null;
  if (code === 'J') return { id: nextId++, v: 0, s: 'comodin' };
  return { id: nextId++, v: parseInt(code, 10), s: SUITS[code.at(-1)!] };
}
const show = (c: Card | null | undefined) => (!c ? null : c.v === 0 ? 'J' : `${c.v}${c.s[0]}`);

interface PlayerSetup {
  hand: (string | null)[];
  under?: string[][];
  deck: string[];
  powers?: PowerId[];
  shield?: boolean;
}
interface Scenario {
  name: string;
  options: GameState['options'];
  setup: { players: PlayerSetup[]; piles: string[][] };
  commands: Command[];
  expect: Record<string, unknown>;
}

function build(sc: Scenario): GameState {
  nextId = 1;
  const player = (p: PlayerSetup): PlayerState => ({
    hand: p.hand.map(parse),
    under: p.hand.map((_, i) => (p.under?.[i] ?? []).map((c) => parse(c)!)),
    deck: p.deck.map((c) => parse(c)!),
    powers: (p.powers ?? []).map((id) => ({ id, used: false })),
    shield: !!p.shield,
    lockedUntil: 0,
    fogUntil: 0,
    eyeUntil: 0,
    mirage: null,
  });
  return {
    rng: 7,
    t: 0,
    phase: 'playing',
    options: sc.options,
    players: [player(sc.setup.players[0]), player(sc.setup.players[1])],
    piles: [sc.setup.piles[0].map((c) => parse(c)!), sc.setup.piles[1].map((c) => parse(c)!)],
    phaseUntil: 0,
    stallUntil: 0,
    pendingChin: null,
    winner: null,
  };
}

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
          phase: state.phase,
          winner: state.winner,
          shields: state.players.map((p) => p.shield),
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
      const g = createGame(seed, { powerUps: true, refill });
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
        for (const e of step(g, cmd)) {
          if (e.type === 'chin' && e.shielded) pending = g.piles[0].length + g.piles[1].length;
          if (e.type === 'flip' && e.reason === 'chin') {
            removed += pending;
            pending = 0;
          }
        }
        const total = cardCount(g.players[0]) + cardCount(g.players[1]) + g.piles[0].length + g.piles[1].length;
        expect(total + removed).toBe(50);
      }
      expect(g.phase).toBe('over');
    }
  });
});
