import { describe, expect, it } from 'vitest';
import { tableFrom } from '../../engine/setup';
import type { GameState } from '../../engine/types';
import { deckOf, diff, places, zoneKey, type Place } from './places';
import { PILE_SHOWN } from './layout';

const opts = { powerUps: true, refill: 'auto' as const };
function table(): GameState {
  return tableFrom(
    {
      players: [
        { hand: ['3o', null, '5c', '9e'], under: [['3c'], [], [], []], deck: ['1o', '2o'] },
        { hand: ['4b', '6b', '7b', '8b'], deck: ['10o'] },
      ],
      piles: [['2c', '3e'], ['6o', '7o']],
    },
    opts,
  );
}
const byId = (ps: Place[]) => new Map(ps.map((p) => [p.card.id, p]));

describe('places of the 3D table', () => {
  it('lists every hand card with its Apilar stack under it and skips empty slots', () => {
    const v = table();
    const ps = places(v, 0);
    const mine = ps.filter((p) => p.zone.kind === 'hand' && p.zone.who === 0);
    expect(mine.map((p) => [p.card.v, p.zone])).toEqual([
      [3, { kind: 'hand', who: 0, slot: 0, depth: 1 }],
      [3, { kind: 'hand', who: 0, slot: 0, depth: 0 }],
      [5, { kind: 'hand', who: 0, slot: 2, depth: 0 }],
      [9, { kind: 'hand', who: 0, slot: 3, depth: 0 }],
    ]);
    expect(ps.filter((p) => p.zone.kind === 'hand' && p.zone.who === 1)).toHaveLength(4);
  });

  it('never lists Mazo cards', () => {
    const v = table();
    const ids = new Set(places(v, 0).map((p) => p.card.id));
    for (const pl of v.players) for (const c of pl.deck) expect(ids.has(c.id)).toBe(false);
  });

  it('shows a fogged hand as backs only while the Niebla lasts', () => {
    const v = table();
    v.players[1].fogUntil = 3000;
    const foe = (now: number) => places(v, now).filter((p) => p.zone.kind === 'hand' && p.zone.who === 1);
    expect(foe(1000).every((p) => !p.faceUp)).toBe(true);
    expect(foe(3000).every((p) => p.faceUp)).toBe(true);
    expect(places(v, 1000).filter((p) => p.zone.kind === 'hand' && p.zone.who === 0).every((p) => p.faceUp)).toBe(true);
  });

  it('draws only the last cards of a long Montón, each at its index from the bottom', () => {
    const v = table();
    for (let i = 0; i < 10; i++) v.piles[0].push({ id: 100 + i, v: 1, s: 'oro' });
    const pile = places(v, 0).filter((p) => p.zone.kind === 'pile' && p.zone.pile === 0);
    expect(pile).toHaveLength(PILE_SHOWN);
    expect(pile.at(-1)!.card.id).toBe(109);
    expect(pile.at(-1)!.zone).toEqual({ kind: 'pile', pile: 0, index: 11 });
    expect(pile[0].zone).toEqual({ kind: 'pile', pile: 0, index: 12 - PILE_SHOWN });
  });

  it('puts the Espejismo fake card on top of the real one, only for the fooled viewer', () => {
    const v = table();
    v.players[0].mirage = { until: 2000, pile: 1 };
    const pile1 = places(v, 0).filter((p) => p.zone.kind === 'pile' && p.zone.pile === 1);
    const top = pile1.at(-1)!;
    expect(top.fake).toBe(true);
    expect(top.card.id).toBeLessThan(0);
    expect(top.card.v).toBe(3);
    expect(top.zone).toEqual({ kind: 'pile', pile: 1, index: 2 });
    expect(pile1.at(-2)!.card.v).toBe(7);
    // Player 1 being fooled does not change what player 0 sees.
    const w = table();
    w.players[1].mirage = { until: 2000, pile: 1 };
    expect(places(w, 0).some((p) => p.fake)).toBe(false);
  });

  it('finds which Mazo holds a card', () => {
    const v = table();
    expect(deckOf(v, v.players[0].deck[0].id)).toBe(0);
    expect(deckOf(v, v.players[1].deck[0].id)).toBe(1);
    expect(deckOf(v, v.piles[0][0].id)).toBe(null);
  });
});

describe('diff between snapshots', () => {
  it('reports cards that enter, move, stay and leave', () => {
    const v = table();
    const before = places(v, 0);
    const prev = new Map(before.map((p) => [p.card.id, zoneKey(p.zone)]));
    // Play my 5c onto Montón 0, draw from the Mazo into the gap, and drop a pile card.
    const five = v.players[0].hand[2]!;
    v.piles[0].push(five);
    v.players[0].hand[2] = null;
    const drawn = v.players[0].deck.pop()!;
    v.players[0].hand[1] = drawn;
    const gone = v.piles[1].shift()!;
    const d = diff(prev, places(v, 0));
    expect(d.enter.map((p) => p.card.id)).toEqual([drawn.id]);
    // Cards already on Montón 0 keep their place; the shifted Montón 1 card moves down one index.
    expect(d.move.map((p) => p.card.id).sort()).toEqual([five.id, v.piles[1][0].id].sort());
    expect(d.leave).toEqual([gone.id]);
    expect(byId(d.stay).has(v.players[0].hand[3]!.id)).toBe(true);
  });

  it('an unchanged snapshot only has cards that stay', () => {
    const v = table();
    const ps = places(v, 0);
    const d = diff(new Map(ps.map((p) => [p.card.id, zoneKey(p.zone)])), ps);
    expect(d.enter).toEqual([]);
    expect(d.move).toEqual([]);
    expect(d.leave).toEqual([]);
    expect(d.stay).toHaveLength(ps.length);
  });
});
