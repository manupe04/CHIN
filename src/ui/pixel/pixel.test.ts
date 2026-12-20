import { describe, expect, it } from 'vitest';
import { BACK_COLOURS, CLEAR, PIP_SUITS, paletteFor } from './palette';
import { INDEX_DIGITS } from './digits';
import { SUITS } from './suits';
import { FIGURES } from './figures';
import { JESTER } from './comodin';
import { BACK_GRID } from './back';
import { SPRITES, spriteById } from './sprites';
import { gridToRects } from './render';
import { placedPixels } from './compose';
import { CARD_H, CARD_W, cardLayout, placementTransform, type Placement } from './layout';
import { ACE_MAX, COUNT_MAX, FIGURE_MAX, INDEX, INDEX_CLEAR, JESTER_MAX, PIP_FIELD } from './fields';
import { FIGURE_RANKS, PIP_VALUES, type Grid } from './types';
import type { Card } from '../../engine/types';

const rectangular = (grid: Grid) => grid.length > 0 && grid.every((row) => row.length === grid[0].length && row.length > 0);
const fits = (grid: Grid, max: { w: number; h: number }) => grid[0].length <= max.w && grid.length <= max.h;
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

  it('the ace, the figures and the jester fit their maximum size', () => {
    for (const s of PIP_SUITS) {
      expect(fits(SUITS[s].ace, ACE_MAX), `ace ${s}`).toBe(true);
      for (const v of FIGURE_RANKS) expect(fits(FIGURES[v][s], FIGURE_MAX), `${v} ${s}`).toBe(true);
    }
    expect(fits(JESTER, JESTER_MAX)).toBe(true);
  });

  it('the three back colourways are one drawing of the whole card, differing only by palette', () => {
    expect(`${BACK_GRID[0].length}x${BACK_GRID.length}`).toBe(`${CARD_W}x${CARD_H}`);
    const backs = BACK_COLOURS.map((c) => spriteById(`px-back-${c}`)!);
    expect(new Set(backs.map((b) => b.grid.join('/'))).size).toBe(1);
    expect(new Set(BACK_COLOURS.map((c) => paletteFor({ back: c }).R)).size).toBe(3);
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

describe('suit arrangements', () => {
  it.each(PIP_SUITS)('%s: each value from 2 to 9 shows that many drawings, inside the pip field, on whole pixels', (s) => {
    for (const v of PIP_VALUES) {
      const pips = cardLayout(card(v, s)).parts.filter((p) => p.role === 'pip');
      expect(pips, `${v} ${s}`).toHaveLength(v);
      expect(new Set(pips.map((p) => `${p.x},${p.y},${p.id},${p.turn ?? 0}`)).size, `${v} ${s}`).toBe(v);
      for (const p of pips) {
        expect(spriteById(p.id), `${v} ${s} ${p.id}`).toBeTruthy();
        expect(Number.isInteger(p.x) && Number.isInteger(p.y), `${v} ${s}`).toBe(true);
        expect(
          p.x >= PIP_FIELD.x && p.y >= PIP_FIELD.y && p.x + p.w <= PIP_FIELD.x + PIP_FIELD.w && p.y + p.h <= PIP_FIELD.y + PIP_FIELD.h,
          `${v} ${s} ${p.id} at ${p.x},${p.y} (${p.w}x${p.h})`,
        ).toBe(true);
      }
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
    for (const c of cards.filter((c) => c.v > 0)) {
      const clear = c.v >= 10 ? INDEX_CLEAR.two : INDEX_CLEAR.one;
      for (const p of cardLayout(c).parts.filter((p) => p.role !== 'index'))
        for (const { x, y } of placedPixels(p)) {
          const topLeft = x < clear.w && y < clear.h;
          const bottomRight = x >= CARD_W - clear.w && y >= CARD_H - clear.h;
          expect(topLeft || bottomRight, `${c.v} ${c.s}: ${p.id} paints ${x},${y}`).toBe(false);
        }
    }
  });

  it('the ace is one large drawing, figures show their rank and suit, and the jester stands alone', () => {
    const ids = (c: Card) => cardLayout(c).parts.filter((p) => p.role !== 'index').map((p) => p.id);
    expect(ids(card(1, 'espada'))).toEqual(['px-espada-ace']);
    expect(ids(card(11, 'copa'))).toEqual(['px-fig-11-copa']);
    expect(cardLayout(joker)).toEqual({ base: 'px-frame-comodin', parts: [expect.objectContaining({ id: 'px-comodin', role: 'joker' })] });
  });

  it('the back shows the count centred on a flat patch, up to three digits, or an ornament', () => {
    const back = (count: number | null) => cardLayout(null, { back: true, count });
    expect(back(null).parts.map((p) => p.id)).toEqual(['px-ornament']);
    expect(back(150).parts.map((p) => p.id)).toEqual(['px-di-1', 'px-di-5', 'px-di-0']);
    expect(back(7).parts.map((p) => p.id)).toEqual(['px-di-7']);
    expect(cardLayout(null, { back: true, backColour: 'verde' }).base).toBe('px-back-verde');
    // El lugar de la cuenta es de un solo color, para que el número se lea.
    const x0 = Math.round((CARD_W - COUNT_MAX.w) / 2) - 1;
    const y0 = Math.round((CARD_H - COUNT_MAX.h) / 2) - 1;
    const patch = new Set<string>();
    for (let y = y0; y < y0 + COUNT_MAX.h + 2; y++) for (let x = x0; x < x0 + COUNT_MAX.w + 2; x++) patch.add(BACK_GRID[y][x]);
    expect(patch.size).toBe(1);
  });
});

describe('placementTransform', () => {
  it('moves a drawing to its box and turns it in quarter steps', () => {
    const p: Placement = { id: 'x', role: 'pip', x: 10, y: 20, w: 6, h: 14 };
    expect(placementTransform(p)).toBe('translate(10 20)');
    expect(placementTransform({ ...p, turn: 90 })).toBe('translate(16 20) rotate(90)');
    expect(placementTransform({ ...p, turn: 180 })).toBe('translate(16 34) rotate(180)');
    expect(placementTransform({ ...p, turn: 270 })).toBe('translate(10 34) rotate(270)');
  });
});
