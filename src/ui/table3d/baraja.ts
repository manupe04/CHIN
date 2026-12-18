/**
 * Which Baraja a card comes from, so the 3D table can show its own back (red, blue, violet).
 * The engine builds a Partida's cards Baraja after Baraja with ids counting up from 1 (`buildDeck` in
 * `engine/rules.ts`), so the id alone tells the Baraja. Every Baraja is the same full Spanish deck, so a
 * back shows nothing about the card's value.
 */
import type { Card } from '../../engine/types';

export const CARDS_PER_BARAJA = 50;

/** 0-based Baraja of `card` in a Partida of `decks` Barajas; anything out of range (Espejismo ids) is 0. */
export function barajaOf(card: Pick<Card, 'id'>, decks: number | undefined): number {
  const n = decks ?? 1;
  if (n <= 1 || card.id < 1) return 0;
  return Math.min(n - 1, Math.floor((card.id - 1) / CARDS_PER_BARAJA));
}
