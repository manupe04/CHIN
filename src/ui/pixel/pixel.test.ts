import { describe, expect, it } from 'vitest';
import { BACK_COLOURS, CLEAR, PIP_SUITS, paletteFor } from './palette';
import { BIG_DIGITS, DIGIT_SETS, INDEX_DIGITS, NUM_SIZES } from './digits';
import { SUIT_ART, SUIT_SMALL } from './suits';
import { HEADPIECES } from './headpieces';
import { JESTER, STAR_SMALL } from './comodin';
import { SPRITES, spriteById } from './sprites';
import { gridToRects } from './render';
import { CARD_H, CARD_W, cardLayout, type Placement } from './layout';
import type { Card } from '../../engine/types';

const rectangular = (grid: readonly string[]) => grid.length > 0 && grid.every((row) => row.length === grid[0].length && row.length > 0);

describe('sprites', () => {
  it('every grid is rectangular and has at least one painted pixel', () => {
    for (const s of SPRITES) {
      expect(rectangular(s.grid), s.id).toBe(true);
      expect(s.grid.join('').replaceAll(CLEAR, '').length, s.id).toBeGreaterThan(0);
    }
  });

  it('every pixel uses a key from its palette', () => {
    for (const s of SPRITES) {
      const keys = new Set(s.grid.join(''));
      keys.delete(CLEAR);
      for (const k of keys) expect(s.palette[k], `${s.id}: "${k}"`).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('ids are unique', () => {
    const ids = SPRITES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has the four suits, the three headpieces, the jester and the three backs', () => {
    for (const s of PIP_SUITS) {
      expect(spriteById(`px-${s}`)).toBeTruthy();
      expect(spriteById(`px-${s}-sm`)).toBeTruthy();
      for (const v of [10, 11, 12]) expect(spriteById(`px-head-${v}-${s}`)).toBeTruthy();
    }
    expect(Object.keys(HEADPIECES).sort()).toEqual(['10', '11', '12']);
    expect(spriteById('px-comodin')).toBeTruthy();
    expect(spriteById('px-star-sm')).toBeTruthy();
    expect(BACK_COLOURS).toEqual(['rojo', 'verde', 'violeta']);
    for (const c of BACK_COLOURS) expect(spriteById(`px-back-${c}`)).toBeTruthy();
    for (const g of [JESTER, STAR_SMALL, ...Object.values(SUIT_ART), ...Object.values(SUIT_SMALL)]) expect(rectangular(g)).toBe(true);
  });

  it('suits share one silhouette size and read as different shapes', () => {
    const masks = PIP_SUITS.map((s) => SUIT_ART[s].map((row) => row.replace(/[^.]/g, '#')).join('/'));
    expect(new Set(masks).size).toBe(4);
    const sizes = PIP_SUITS.map((s) => `${SUIT_ART[s][0].length}x${SUIT_ART[s].length}`);
    expect(new Set(sizes).size).toBe(1);
  });

  it('a headpiece keeps its silhouette across suits and only the accent changes', () => {
    for (const v of [10, 11, 12]) {
      const paths = PIP_SUITS.map((s) => spriteById(`px-head-${v}-${s}`)!);
      expect(new Set(paths.map((p) => p.grid.join('/'))).size).toBe(1);
      expect(new Set(paths.map((p) => JSON.stringify(p.palette))).size).toBe(4);
    }
  });

  it('the three back colourways differ only by palette', () => {
    const backs = BACK_COLOURS.map((c) => spriteById(`px-back-${c}`)!);
    expect(new Set(backs.map((b) => b.grid.join('/'))).size).toBe(1);
    expect(new Set(backs.map((b) => paletteFor({ back: BACK_COLOURS[backs.indexOf(b)] }).R)).size).toBe(3);
  });
});

describe('digits', () => {
  const sets: [string, string[][]][] = [['index', INDEX_DIGITS], ...DIGIT_SETS.map((n): [string, string[][]] => [`big ${n}`, BIG_DIGITS[n]])];

  it.each(sets)('%s has the ten digits, all different and rectangular', (_, set) => {
    expect(set).toHaveLength(10);
    for (const g of set) expect(rectangular(g)).toBe(true);
    expect(new Set(set.map((g) => g.join('/'))).size).toBe(10);
    expect(new Set(set.map((g) => g.length)).size).toBe(1);
  });

  it('the big sets grow in steps', () => {
    const heights = DIGIT_SETS.map((n) => BIG_DIGITS[n][0].length);
    for (let i = 1; i < heights.length; i++) expect(heights[i - 1]).toBeLessThan(heights[i]);
  });
});

describe('gridToRects', () => {
  it('covers exactly the painted pixels, once each, with their key', () => {
    for (const s of SPRITES) {
      const painted = new Map<string, string>();
      s.grid.forEach((row, y) => [...row].forEach((k, x) => k !== CLEAR && painted.set(`${x},${y}`, k)));
      const covered = new Map<string, string>();
      for (const r of gridToRects(s.grid))
        for (let y = r.y; y < r.y + r.h; y++)
          for (let x = r.x; x < r.x + r.w; x++) {
            expect(covered.has(`${x},${y}`), `${s.id} ${x},${y} twice`).toBe(false);
            covered.set(`${x},${y}`, r.key);
          }
      expect(covered, s.id).toEqual(painted);
    }
  });

  it('merges runs instead of emitting one rectangle per pixel', () => {
    expect(gridToRects(['KKKK', 'KKKK'])).toEqual([{ x: 0, y: 0, w: 4, h: 2, key: 'K' }]);
  });
});

describe('cardLayout', () => {
  const cards: Card[] = [{ id: 0, v: 0, s: 'comodin' }];
  for (const s of PIP_SUITS) for (let v = 1; v <= 12; v++) cards.push({ id: cards.length, v, s });

  const box = (p: Placement) => ({ x0: p.x, y0: p.y, x1: p.x + p.w, y1: p.y + p.h });
  const overlap = (a: Placement, b: Placement) => {
    const A = box(a);
    const B = box(b);
    // Un píxel de aire como mínimo entre dos elementos.
    return A.x0 <= B.x1 && B.x0 <= A.x1 && A.y0 <= B.y1 && B.y0 <= A.y1;
  };

  it.each(NUM_SIZES)('number size %i: every card element fits inside the face, on whole pixels, without touching another', (n) => {
    for (const card of cards) {
      const { parts } = cardLayout(card, { numSize: n });
      for (const p of parts) {
        expect(Number.isInteger(p.x) && Number.isInteger(p.y), `${card.v} ${card.s} ${p.id}`).toBe(true);
        expect(p.x >= 3 && p.y >= 3 && p.x + p.w <= CARD_W - 3 && p.y + p.h <= CARD_H - 3, `${card.v} ${card.s} ${p.id}`).toBe(true);
      }
      for (let i = 0; i < parts.length; i++)
        for (let j = i + 1; j < parts.length; j++)
          expect(overlap(parts[i], parts[j]), `${card.v} ${card.s}: ${parts[i].id} / ${parts[j].id}`).toBe(false);
    }
  });

  it('the big number grows with the chosen size', () => {
    const tall = (n: number) => cardLayout({ id: 1, v: 7, s: 'oro' }, { numSize: n }).parts.find((p) => p.role === 'number')!.h;
    expect(tall(0)).toBeLessThan(tall(1));
    expect(tall(1)).toBeLessThan(tall(2));
  });

  it('numbered cards carry the big suit and figures carry their headpiece', () => {
    const roles = (v: number) => cardLayout({ id: 1, v, s: 'copa' }, { numSize: 0 }).parts.map((p) => p.id);
    expect(roles(4)).toContain('px-copa');
    expect(roles(11)).toContain('px-head-11-copa');
    expect(roles(11)).toContain('px-copa');
    expect(cardLayout({ id: 0, v: 0, s: 'comodin' }, { numSize: 0 }).parts.map((p) => p.id)).toContain('px-comodin');
  });

  it('the back shows the count in the medallion, up to three digits, or an ornament', () => {
    const ids = (count: number | null) => cardLayout(null, { numSize: 0, back: true, count }).parts.map((p) => p.id);
    expect(ids(null)).toContain('px-ornament');
    expect(ids(150).filter((id) => id.startsWith('px-di-'))).toEqual(['px-di-1', 'px-di-5', 'px-di-0']);
    expect(ids(7)).toContain('px-di-7');
  });
});
