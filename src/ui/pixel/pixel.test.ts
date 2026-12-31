import { describe, expect, it } from 'vitest';
import { BACK_COLOURS, CLEAR, PIP_SUITS } from './palette';
import { CARDS, GRIDS } from './deck';
import { SPRITES, spriteById } from './sprites';
import { gridToRects } from './render';
import { placedPixels } from './compose';
import { CARD_H, CARD_W, cardLayout, placementTransform, type Placement } from './layout';
import { COUNT_MAX, INDEX, INDEX_CLEAR } from './fields';
import type { Grid } from './types';
import type { Card } from '../../engine/types';

const INDEX_DIGITS = Array.from({ length: 10 }, (_, d) => GRIDS[`px-di-${d}`]);
const PIP_VALUES = [2, 3, 4, 5, 6, 7, 8, 9];
const FIGURE_RANKS = [10, 11, 12];
const rectangular = (grid: Grid) => grid.length > 0 && grid.every((row) => row.length === grid[0].length && row.length > 0);
const card = (v: number, s: Card['s']): Card => ({ id: 1, v, s });
const joker = card(0, 'comodin');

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

  it('every face and back covers the whole card', () => {
    const bases = SPRITES.filter((s) => s.group === 'cara' || s.id.startsWith('px-back-'));
    expect(bases).toHaveLength(PIP_SUITS.length + 1 + BACK_COLOURS.length);
    for (const s of bases) expect(`${s.grid[0].length}x${s.grid.length}`, s.id).toBe(`${CARD_W}x${CARD_H}`);
  });

  it('every drawing is placed on some card, and every placed drawing exists', () => {
    const placed = new Set(Object.values(CARDS).flatMap((ps) => ps.map((p) => p.id)));
    for (const id of placed) expect(GRIDS[id], id).toBeTruthy();
    for (const s of SPRITES.filter((s) => s.group !== 'cara' && s.group !== 'indice' && !s.id.startsWith('px-back-'))) expect(placed.has(s.id), s.id).toBe(true);
  });
});

describe('digits', () => {
  it('has the ten digits, all different, of the corner height and width', () => {
    expect(INDEX_DIGITS).toHaveLength(10);
    expect(new Set(INDEX_DIGITS.map((g) => g.join('/'))).size).toBe(10);
    for (const g of INDEX_DIGITS) {
      expect(rectangular(g)).toBe(true);
      expect(g.length).toBe(INDEX.h);
      expect(g[0].length).toBeLessThanOrEqual(INDEX.maxW);
      expect(new Set(g.join('').replaceAll(CLEAR, ''))).toEqual(new Set(['K']));
    }
  });

  it('10, 11 and 12 fit the width reserved for two digits', () => {
    for (const v of FIGURE_RANKS) {
      const index = cardLayout(card(v, 'oro')).parts.filter((p) => p.role === 'index' && !p.turn);
      expect(Math.max(...index.map((p) => p.x + p.w)) - INDEX.x, String(v)).toBeLessThanOrEqual(INDEX.maxPairW);
    }
  });
});

describe('gridToRects', () => {
  it('covers exactly the painted pixels, once each, with their key', () => {
    for (const s of SPRITES) {
      const painted = new Map<string, string>();
      s.grid.forEach((row, y) => [...row].forEach((k, x) => k !== CLEAR && painted.set(`${x},${y}`, k)));
      const covered = new Map<string, string>();
      // Asserted once per drawing: an assertion per pixel takes seconds.
      const twice: string[] = [];
      for (const r of gridToRects(s.grid))
        for (let y = r.y; y < r.y + r.h; y++)
          for (let x = r.x; x < r.x + r.w; x++) {
            if (covered.has(`${x},${y}`)) twice.push(`${x},${y}`);
            covered.set(`${x},${y}`, r.key);
          }
      expect(twice, s.id).toEqual([]);
      expect(covered, s.id).toEqual(painted);
    }
  });

  it('merges runs instead of emitting one rectangle per pixel', () => {
    expect(gridToRects(['KKKK', 'KKKK'])).toEqual([{ x: 0, y: 0, w: 4, h: 2, key: 'K' }]);
  });
});

describe('suit arrangements', () => {
  // Los tres garrotes del 3 de basto se cruzan, así que forman un solo dibujo.
  it.each(PIP_SUITS)('%s: each value from 2 to 9 shows that many drawings', (s) => {
    for (const v of PIP_VALUES) {
      const pips = cardLayout(card(v, s)).parts.filter((p) => p.role === 'pip');
      expect(pips, `${v} ${s}`).toHaveLength(s === 'basto' && v === 3 ? 1 : v);
    }
  });
});

describe('cardLayout', () => {
  const cards: Card[] = [joker];
  for (const s of PIP_SUITS) for (let v = 1; v <= 12; v++) cards.push(card(v, s));

  it('every drawing stays inside the frame line', () => {
    for (const c of cards)
      for (const p of cardLayout(c).parts)
        expect(p.x >= 4 && p.y >= 4 && p.x + p.w <= CARD_W - 4 && p.y + p.h <= CARD_H - 4, `${c.v} ${c.s} ${p.id}`).toBe(true);
  });

  it('numbered cards carry only the number in two corners, the second turned upside down', () => {
    for (const c of cards.filter((c) => c.v > 0)) {
      const index = cardLayout(c).parts.filter((p) => p.role === 'index');
      const digits = String(c.v).split('').map((d) => `px-di-${d}`);
      expect(index.filter((p) => !p.turn).map((p) => p.id), `${c.v} ${c.s}`).toEqual(digits);
      expect(index.filter((p) => p.turn === 180).map((p) => p.id), `${c.v} ${c.s}`).toEqual(digits);
      expect(index[0]).toMatchObject({ x: INDEX.x, y: INDEX.y });
    }
  });

  it('no drawing paints in the air kept around the corner numbers', () => {
    // Asserted once for all the cards: an assertion per pixel takes seconds.
    const inTheAir: string[] = [];
    for (const c of cards.filter((c) => c.v > 0)) {
      const clear = c.v >= 10 ? INDEX_CLEAR.two : INDEX_CLEAR.one;
      for (const p of cardLayout(c).parts.filter((p) => p.role !== 'index'))
        for (const { x, y } of placedPixels(p)) {
          const topLeft = x < clear.w && y < clear.h;
          const bottomRight = x >= CARD_W - clear.w && y >= CARD_H - clear.h;
          if (topLeft || bottomRight) inTheAir.push(`${c.v} ${c.s}: ${p.id} paints ${x},${y}`);
        }
    }
    expect(inTheAir).toEqual([]);
  });

  it('the ace is one large drawing, figures show their rank and suit, and the jester stands alone', () => {
    const ids = (c: Card) => cardLayout(c).parts.filter((p) => p.role !== 'index').map((p) => p.id);
    expect(ids(card(1, 'espada'))).toEqual(['px-espada-ace']);
    expect(ids(card(11, 'copa'))).toEqual(['px-fig-11-copa']);
    expect(cardLayout(joker)).toEqual({ base: 'px-frame-comodin', parts: [expect.objectContaining({ id: 'px-comodin', role: 'joker' })] });
  });

  it('the back shows the count centred on a flat patch, up to three digits, or an ornament', () => {
    const back = (count: number | null) => cardLayout(null, { back: true, count });
    expect(back(null).parts.map((p) => p.id)).toEqual(['px-ornament-rojo']);
    expect(back(150).parts.map((p) => p.id)).toEqual(['px-di-1', 'px-di-5', 'px-di-0']);
    expect(back(7).parts.map((p) => p.id)).toEqual(['px-di-7']);
    expect(cardLayout(null, { back: true, backColour: 'verde' }).base).toBe('px-back-verde');
    // El lugar de la cuenta es de un solo color, para que el número se lea.
    const x0 = Math.round((CARD_W - COUNT_MAX.w) / 2) - 1;
    const y0 = Math.round((CARD_H - COUNT_MAX.h) / 2) - 1;
    for (const c of BACK_COLOURS) {
      const patch = new Set<string>();
      for (let y = y0; y < y0 + COUNT_MAX.h + 2; y++) for (let x = x0; x < x0 + COUNT_MAX.w + 2; x++) patch.add(GRIDS[`px-back-${c}`][y][x]);
      expect(patch.size, c).toBe(1);
    }
  });
});

describe('placementTransform', () => {
  it('moves a drawing to its box and turns it upside down', () => {
    const p: Placement = { id: 'x', role: 'pip', x: 10, y: 20, w: 6, h: 14 };
    expect(placementTransform(p)).toBe('translate(10 20)');
    expect(placementTransform({ ...p, turn: 180 })).toBe('translate(16 34) rotate(180)');
  });
});
