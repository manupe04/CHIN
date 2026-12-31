import { MAX_DECKS, type Card, type GameState, type PlayerIndex, type PlayerState } from './types';

/** Generador determinista (mulberry32). Devuelve el número y el nuevo estado. */
export function nextRandom(seed: number): [number, number] {
  const s = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(s ^ (s >>> 15), 1 | s);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return [((x ^ (x >>> 14)) >>> 0) / 4294967296, s];
}

export function random(state: { rng: number }): number {
  const [r, s] = nextRandom(state.rng);
  state.rng = s;
  return r;
}

export function shuffle<T>(state: { rng: number }, items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random(state) * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** Cantidad de barajas válida: un entero de 1 a `MAX_DECKS`; cualquier otra cosa es 1. */
export function deckCount(decks: unknown): number {
  return typeof decks === 'number' && Number.isInteger(decks) && decks >= 1 && decks <= MAX_DECKS ? decks : 1;
}

/** Las cartas de `decks` barajas, una tras otra, con ids únicos y positivos. */
export function buildDeck(decks = 1): Card[] {
  const cards: Card[] = [];
  let id = 1;
  for (let d = 0; d < decks; d++) {
    for (const s of ['oro', 'copa', 'espada', 'basto'] as const) {
      for (let v = 1; v <= 12; v++) cards.push({ id: id++, v, s });
    }
    cards.push({ id: id++, v: 0, s: 'comodin' }, { id: id++, v: 0, s: 'comodin' });
  }
  return cards;
}

export const isJoker = (c: Card) => c.v === 0;

const wrap = (v: number) => ((((v - 1) % 12) + 12) % 12) + 1;

/**
 * Valores que acepta un montón. `null` significa que acepta cualquier carta numerada
 * (montón vacío, o comodines sin carta numerada debajo).
 */
export function neededValues(pile: Card[]): number[] | null {
  let jokers = 0;
  let i = pile.length - 1;
  while (i >= 0 && isJoker(pile[i])) {
    jokers++;
    i--;
  }
  if (i < 0) return null;
  const base = pile[i].v;
  const step = jokers + 1;
  const a = wrap(base - step);
  const b = wrap(base + step);
  return a === b ? [a] : [a, b];
}

export function canPlay(card: Card, pile: Card[]): boolean {
  const top = pile[pile.length - 1];
  if (isJoker(card)) return !!top && !isJoker(top);
  const needed = neededValues(pile);
  return needed === null || needed.includes(card.v);
}

/** Todas las cartas de un montón: las que están boca arriba y las que quedan por salir si se dio vuelta. */
export const pileSize = (state: GameState, i: 0 | 1) => state.piles[i].length + state.turned[i].length;

/** Cartas que debe haber entre los dos montones para que un Chin valga. */
export const CHIN_MIN_CARDS = 4;

/** Con los montones recién abiertos todavía no se puede cantar Chin. */
export const chinOpen = (state: GameState) =>
  pileSize(state, 0) + pileSize(state, 1) >= CHIN_MIN_CARDS;

/** Un montón se puede dar vuelta si tiene cartas debajo de la de arriba, una sola vez hasta que alguien tire. */
export const canTurn = (state: GameState, i: 0 | 1) =>
  !state.turned[i].length && state.piles[i].length > 1 && !state.lapped[i];

/** Cuántos montones se van a dar vuelta si el bloqueo termina ahora: los que se quedan sin carta de un mazo. */
export function turningPiles(state: GameState): number {
  const [a, b] = state.players.map((pl) => pl.deck.length);
  const short = a + b > 1 ? [] : a ? [1 as const] : b ? [0 as const] : [0 as const, 1 as const];
  return short.filter((i) => canTurn(state, i)).length;
}

export function isChin(state: GameState): boolean {
  const a = state.piles[0].at(-1);
  const b = state.piles[1].at(-1);
  return chinOpen(state) && !!a && !!b && !isJoker(a) && !isJoker(b) && a.v === b.v;
}

/** Dos posiciones de la mano se pueden apilar si muestran el mismo valor (los comodines no). */
export function canStack(pl: PlayerState, from: number, to: number): boolean {
  const a = pl.hand[from];
  const b = pl.hand[to];
  return from !== to && !!a && !!b && !isJoker(a) && a.v === b.v;
}

export const other = (p: PlayerIndex): PlayerIndex => (p === 0 ? 1 : 0);

export const handCount = (pl: PlayerState) =>
  pl.hand.filter(Boolean).length + pl.under.reduce((n, u) => n + u.length, 0);
export const cardCount = (pl: PlayerState) => handCount(pl) + pl.deck.length;

export function hasPlay(state: GameState, p: PlayerIndex): boolean {
  return state.players[p].hand.some(
    (c) => c && (canPlay(c, state.piles[0]) || canPlay(c, state.piles[1])),
  );
}

export function canDraw(state: GameState, p: PlayerIndex): boolean {
  const pl = state.players[p];
  return state.options.refill === 'manual' && pl.deck.length > 0 && pl.hand.includes(null);
}

/**
 * Montones que un Espejismo puede falsear: los que tienen enfrente un valor para copiar, si todavía no
 * coinciden y ya se puede cantar Chin.
 */
export function mirageTargets(state: GameState): (0 | 1)[] {
  if (isChin(state) || !chinOpen(state)) return [];
  return ([0, 1] as const).filter((i) => {
    const src = state.piles[other(i)].at(-1);
    return !!state.piles[i].length && !!src && !isJoker(src);
  });
}

/**
 * Carta que ve `viewer` arriba de cada montón. Solo difiere de la real mientras sufre un
 * Espejismo: uno de los montones aparenta tener el valor del otro.
 */
export function visibleTops(state: GameState, viewer: PlayerIndex): (Card | undefined)[] {
  const tops = [state.piles[0].at(-1), state.piles[1].at(-1)];
  const m = state.players[viewer].mirage;
  if (!m || state.t >= m.until || state.phase !== 'playing') return tops;
  if (!mirageTargets(state).includes(m.pile)) return tops;
  const src = tops[other(m.pile)]!;
  const suits = ['oro', 'copa', 'espada', 'basto'] as const;
  const s = suits[(suits.indexOf(src.s as (typeof suits)[number]) + 1 + m.pile) % 4];
  tops[m.pile] = { id: -1 - m.pile, v: src.v, s };
  return tops;
}
