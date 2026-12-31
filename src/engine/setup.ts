import { TIMING, type Card, type GameState, type Options, type PlayerState, type PowerId, type Suit } from './types';

/**
 * Una mesa escrita a mano, con la notación de los escenarios (`scenarios/README.md`):
 * valor más inicial del palo (`7o`, `7c`, `7e`, `7b`), `J` para el comodín y `null` para un hueco.
 */
export interface PlayerSetup {
  hand: (string | null)[];
  under?: string[][];
  /** El tope del mazo es el último. */
  deck: string[];
  powers?: PowerId[];
  /** Con el Escudo del Mozo recién puesto en `t = 0`. */
  shield?: boolean;
}
export interface TableSetup {
  players: PlayerSetup[];
  /** Los dos montones; el tope es el último. */
  piles: string[][];
}

const SUITS: Record<string, Suit> = { o: 'oro', c: 'copa', e: 'espada', b: 'basto' };

/** Arma la mesa ya en juego en `t = 0`, lista para recibir comandos. */
export function tableFrom(setup: TableSetup, options: Options): GameState {
  let nextId = 1;
  const parse = (code: string | null): Card | null => {
    if (code === null) return null;
    if (code === 'J') return { id: nextId++, v: 0, s: 'comodin' };
    return { id: nextId++, v: parseInt(code, 10), s: SUITS[code.at(-1)!] };
  };
  const player = (p: PlayerSetup): PlayerState => ({
    hand: p.hand.map(parse),
    under: p.hand.map((_, i) => (p.under?.[i] ?? []).map((c) => parse(c)!)),
    deck: p.deck.map((c) => parse(c)!),
    powers: (p.powers ?? []).map((id) => ({ id, used: false })),
    shieldUntil: p.shield ? TIMING.shield : 0,
    lockedUntil: 0,
    fogUntil: 0,
    eyeUntil: 0,
    mirage: null,
  });
  return {
    rng: 7,
    t: 0,
    phase: 'playing',
    options,
    players: [player(setup.players[0]), player(setup.players[1])],
    piles: [setup.piles[0].map((c) => parse(c)!), setup.piles[1].map((c) => parse(c)!)],
    turned: [[], []],
    lapped: [false, false],
    phaseUntil: 0,
    stallUntil: 0,
    pendingChin: null,
    lastPlayer: null,
    winner: null,
  };
}
