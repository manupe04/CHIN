import { describe, expect, it } from 'vitest';
import { createGame } from '../../engine/game';
import { tableFrom } from '../../engine/setup';
import type { Card, GameState } from '../../engine/types';
import { CARDS_PER_BARAJA, barajaOf } from './baraja';

const opts = (decks: number) => ({ powerUps: false, refill: 'auto' as const, decks });
const allCards = (s: GameState): Card[] => [
  ...s.players.flatMap((p) => [...p.deck, ...p.hand.filter((c): c is Card => !!c), ...p.under.flat()]),
  ...s.piles.flat(),
];
const composition = (cards: Card[]) => cards.map((c) => `${c.s}${c.v}`).sort();

describe('Baraja of a card on the 3D table', () => {
  for (const decks of [1, 2, 3]) {
    it(`splits a dealt Partida of ${decks} Baraja(s) into ${decks} full Barajas of ${CARDS_PER_BARAJA} cards`, () => {
      const cards = allCards(createGame(1234 + decks, opts(decks)));
      const groups = new Map<number, Card[]>();
      for (const c of cards) {
        const b = barajaOf(c, decks);
        groups.set(b, [...(groups.get(b) ?? []), c]);
      }
      expect([...groups.keys()].sort()).toEqual([...Array(decks).keys()]);
      const one = composition([...groups.values()][0]);
      for (const g of groups.values()) {
        expect(g).toHaveLength(CARDS_PER_BARAJA);
        // every Baraja holds exactly one full Spanish deck: its back says nothing about the value
        expect(composition(g)).toEqual(one);
      }
    });
  }

  it('keeps every card on the first Baraja when the Partida has one', () => {
    const s = tableFrom(
      { players: [{ hand: Array(60).fill('3o'), deck: [] }, { hand: [], deck: [] }], piles: [[], []] },
      opts(1),
    );
    expect(new Set(allCards(s).map((c) => barajaOf(c, 1)))).toEqual(new Set([0]));
  });

  it('never points outside the Barajas of the Partida (Espejismo cards, odd ids)', () => {
    expect(barajaOf({ id: -1 }, 3)).toBe(0);
    expect(barajaOf({ id: 0 }, 2)).toBe(0);
    expect(barajaOf({ id: 151 }, 3)).toBe(2);
    expect(barajaOf({ id: 120 }, 2)).toBe(1);
    expect(barajaOf({ id: 75 }, undefined)).toBe(0);
  });
});
