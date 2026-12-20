import type { Card } from '../../engine/types';
import { BIG_DIGITS, BIG_GAP, INDEX_DIGITS, NUM_SIZES, digitSetFor, type NumSize } from './digits';
import { SUIT_ART, SUIT_SMALL } from './suits';
import { HEADPIECES } from './headpieces';
import { JESTER, STAR_SMALL } from './comodin';
import { MEDALLION, ORNAMENT } from './back';
import { CARD_H, CARD_W } from './frame';
import type { BackColour } from './palette';

export { CARD_H, CARD_W };

/** El dorso que usa el juego. Cómo se elige el color de cada Baraja todavía no está decidido. */
export const GAME_BACK: BackColour = 'rojo';

export interface Placement {
  id: string;
  role: 'index' | 'number' | 'suit' | 'head' | 'joker' | 'count' | 'ornament';
  x: number;
  y: number;
  w: number;
  h: number;
  /** Girada 180° sobre su propio centro: el índice de abajo a la derecha. */
  flip?: boolean;
}

export interface CardLayout {
  /** Fondo de la carta: la cara del palo o el dorso. */
  base: string;
  parts: Placement[];
}

export interface LayoutOptions {
  numSize: NumSize | number;
  back?: boolean;
  count?: number | null;
  backColour?: BackColour;
}

const size = (g: readonly string[]) => ({ w: g[0].length, h: g.length });
const digitsOf = (n: number) => String(n).split('').map(Number);

/** Pone una fila de dígitos centrada en `cx`, con `gap` de aire entre ellos. */
function digitRow(n: number, set: string[][], prefix: string, role: Placement['role'], cx: number, y: number, gap: number): Placement[] {
  const ds = digitsOf(n);
  const width = ds.reduce((sum, d) => sum + set[d][0].length, 0) + gap * (ds.length - 1);
  let x = Math.round(cx - width / 2);
  return ds.map((d) => {
    const p = { id: `${prefix}${d}`, role, x, y, ...size(set[d]) };
    x += p.w + gap;
    return p;
  });
}

/** Columna del índice: el centro sobre el que se apilan el número chico y el palo chico. */
const INDEX_CX = 8.5;
const INDEX_Y = 5;

/** Índice de arriba a la izquierda y su copia girada abajo a la derecha. */
function corners(top: Placement[]): Placement[] {
  const turned = top.map((p) => ({ ...p, x: CARD_W - p.x - p.w, y: CARD_H - p.y - p.h, flip: true }));
  return [...top, ...turned];
}

/** Dónde va cada dibujo de una carta. Lo usan la carta del juego, la galería y las pruebas. */
export function cardLayout(card: Card | null, opts: LayoutOptions): CardLayout {
  const numSize = (NUM_SIZES.includes(opts.numSize as NumSize) ? opts.numSize : 0) as NumSize;
  const cx = CARD_W / 2;

  if (!card || opts.back) {
    const base = `px-back-${opts.backColour ?? GAME_BACK}`;
    const cy = MEDALLION.cy;
    if (opts.count === null || opts.count === undefined) {
      const o = size(ORNAMENT);
      return { base, parts: [{ id: 'px-ornament', role: 'ornament', x: Math.round(cx - o.w / 2), y: Math.round(cy - o.h / 2), ...o }] };
    }
    const h = INDEX_DIGITS[0].length;
    return { base, parts: digitRow(opts.count, INDEX_DIGITS, 'px-di-', 'count', cx, Math.round(cy - h / 2), 1) };
  }

  const base = `px-frame-${card.s}`;

  if (card.v === 0 || card.s === 'comodin') {
    const star = size(STAR_SMALL);
    const j = size(JESTER);
    return {
      base,
      parts: [
        { id: 'px-comodin', role: 'joker', x: Math.round(cx - j.w / 2), y: Math.round((CARD_H - j.h) / 2), ...j },
        ...corners([{ id: 'px-star-sm', role: 'index', x: Math.round(INDEX_CX - star.w / 2), y: INDEX_Y, ...star }]),
      ],
    };
  }

  const suit = card.s;
  const small = size(SUIT_SMALL[suit]);
  const indexDigits = digitRow(card.v, INDEX_DIGITS, 'px-di-', 'index', INDEX_CX, INDEX_Y, 1);
  const index: Placement[] = [
    ...indexDigits,
    { id: `px-${suit}-sm`, role: 'index', x: Math.round(INDEX_CX - small.w / 2), y: INDEX_Y + INDEX_DIGITS[0].length + 1, ...small },
  ];

  // Columna central: figura (si hay), número y palo, apilados y centrados en la carta.
  const head = card.v >= 10 ? HEADPIECES[card.v as 10 | 11 | 12] : null;
  const set = digitSetFor(numSize, head !== null);
  const big = BIG_DIGITS[set];
  const pip = size(SUIT_ART[suit]);
  const numH = big[0].length;
  const gapHead = 2;
  const gapPip = 3;
  const total = (head ? head.length + gapHead : 0) + numH + gapPip + pip.h;
  let y = Math.round((CARD_H - total) / 2);
  // Si el número es ancho y llega a la columna del índice, la pila baja hasta que el número pase por debajo.
  const indexRight = Math.max(...index.map((p) => p.x + p.w));
  const indexBottom = Math.max(...index.map((p) => p.y + p.h));
  const numLeft = digitRow(card.v, big, '', 'number', cx, 0, BIG_GAP)[0].x;
  const numTop = () => y + (head ? head.length + gapHead : 0);
  if (numLeft <= indexRight + 1) while (numTop() <= indexBottom + 1) y++;

  const centre: Placement[] = [];
  if (head) {
    const hs = size(head);
    centre.push({ id: `px-head-${card.v}-${suit}`, role: 'head', x: Math.round(cx - hs.w / 2), y, ...hs });
    y += hs.h + gapHead;
  }
  centre.push(...digitRow(card.v, big, `px-d${set}-`, 'number', cx, y, BIG_GAP));
  y += numH + gapPip;
  centre.push({ id: `px-${suit}`, role: 'suit', x: Math.round(cx - pip.w / 2), y, ...pip });

  return { base, parts: [...corners(index), ...centre] };
}
