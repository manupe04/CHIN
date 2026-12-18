/**
 * Turns a game snapshot into "which card sits where" for the 3D table, and compares two of those
 * so the scene knows which cards appeared, moved or left. Pure functions: no renderer involved.
 */
import { visibleTops } from '../../engine/rules';
import type { Card, GameState } from '../../engine/types';
import { PILE_SHOWN } from './layout';

export type Zone =
  | { kind: 'hand'; who: 0 | 1; slot: number; depth: number }
  /** `index` counts from the bottom of the whole Montón, so a card keeps it while others land on top. */
  | { kind: 'pile'; pile: 0 | 1; index: number };

export interface Place {
  card: Card;
  zone: Zone;
  /** False when the card must be drawn showing its back (Niebla). */
  faceUp: boolean;
  /** The Espejismo card that only the viewer sees. */
  fake: boolean;
}

/** Stable text key for a zone: a card whose key changes has moved. */
export const zoneKey = (z: Zone) => (z.kind === 'hand' ? `h${z.who}.${z.slot}.${z.depth}` : `p${z.pile}.${z.index}`);

/**
 * Every card visible on the table for player 0 at time `now`. Hand cards list the Apilar stack
 * first (depth counts down to 0 for the visible card). Montones show their last cards and, during
 * an Espejismo against player 0, the fake top card on top of the real one (index = pile length).
 */
export function places(view: GameState, now: number): Place[] {
  const out: Place[] = [];
  view.players.forEach((pl, w) => {
    const who = w as 0 | 1;
    const faceUp = !(now < pl.fogUntil);
    pl.hand.forEach((card, slot) => {
      if (!card) return;
      const stack = [...pl.under[slot], card];
      stack.forEach((c, k) =>
        out.push({ card: c, zone: { kind: 'hand', who, slot, depth: stack.length - 1 - k }, faceUp, fake: false }),
      );
    });
  });
  const tops = visibleTops(view, 0);
  view.piles.forEach((pile, p) => {
    const shown = pile.slice(-PILE_SHOWN);
    const top = tops[p];
    const fake = top && top.id < 0 ? top : null;
    const all = fake ? [...shown, fake] : shown;
    const first = pile.length - shown.length;
    all.forEach((c, k) =>
      out.push({ card: c, zone: { kind: 'pile', pile: p as 0 | 1, index: first + k }, faceUp: true, fake: c === fake }),
    );
  });
  return out;
}

/** Whose Mazo holds a card, if any: where a card that leaves the table flies to, or comes from. */
export function deckOf(view: GameState, id: number): 0 | 1 | null {
  if (view.players[0].deck.some((c) => c.id === id)) return 0;
  if (view.players[1].deck.some((c) => c.id === id)) return 1;
  return null;
}

export interface Diff {
  /** Cards new on the table. */
  enter: Place[];
  /** Cards still on the table whose zone changed. */
  move: Place[];
  /** Cards still on the table with the same zone (face may have flipped). */
  stay: Place[];
  /** Ids no longer on the table. */
  leave: number[];
}

/** Compares the previous zone of each card with the new places. */
export function diff(prev: ReadonlyMap<number, string>, next: Place[]): Diff {
  const d: Diff = { enter: [], move: [], stay: [], leave: [] };
  const seen = new Set<number>();
  for (const p of next) {
    seen.add(p.card.id);
    const before = prev.get(p.card.id);
    if (before === undefined) d.enter.push(p);
    else if (before !== zoneKey(p.zone)) d.move.push(p);
    else d.stay.push(p);
  }
  for (const id of prev.keys()) if (!seen.has(id)) d.leave.push(id);
  return d;
}
