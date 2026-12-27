import { describe, expect, it } from 'vitest';
import { cardAt, homeTable } from './fan';

/** Where the line through two points crosses screen row `y`. */
const at = (x1: number, y1: number, x2: number, y2: number, y: number) => x1 + ((x2 - x1) * (y - y1)) / (y2 - y1);

describe('homeTable', () => {
  const table = homeTable(360, 116);

  it('lays every card with sides that run to the table vanishing point', () => {
    for (const c of table.cards) {
      const bottom = c.y + c.h;
      expect(at(c.x + c.bl, bottom, c.x + c.tl, c.y, table.vp.y)).toBeCloseTo(table.vp.x);
      expect(at(c.x + c.br, bottom, c.x + c.tr, c.y, table.vp.y)).toBeCloseTo(table.vp.x);
    }
  });

  it('narrows the table towards that same point', () => {
    const top = table.h - table.drop;
    expect(at(0, top, table.far, 0, table.vp.y)).toBeCloseTo(table.vp.x, -1);
  });

  it('deals five cards inside the table, or three where five do not fit', () => {
    expect(table.cards).toHaveLength(5);
    expect(homeTable(195, 122).cards).toHaveLength(3);
    for (const t of [table, homeTable(195, 122), homeTable(280, 80), homeTable(360, 130)])
      for (const c of t.cards) {
        expect(c.x).toBeGreaterThanOrEqual(0);
        expect(c.x + c.w).toBeLessThanOrEqual(t.w);
        expect(c.y).toBeGreaterThanOrEqual(0);
        expect(c.y + c.h).toBeLessThanOrEqual(t.h - t.drop);
      }
  });
});

describe('cardAt', () => {
  const { cards } = homeTable(360, 116);
  const mid = (i: number) => cards[i].y + cards[i].h / 2;

  it('finds the card on top where two overlap', () => {
    expect(cardAt(cards, cards[1].x + (cards[1].tl + cards[1].bl) / 2 + 1, mid(1))).toBe(1);
    expect(cardAt(cards, cards[0].x + cards[0].w / 3, mid(0))).toBe(0);
  });

  it('follows the slanted sides', () => {
    const first = cards[0];
    expect(cardAt(cards, first.x + 0.5, first.y + 1)).toBe(-1);
    expect(cardAt(cards, first.x + first.bl + 0.5, first.y + first.h - 1)).toBe(0);
  });

  it('is empty off the cards', () => {
    expect(cardAt(cards, 1, 1)).toBe(-1);
    expect(cardAt(cards, 180, 115)).toBe(-1);
  });
});
