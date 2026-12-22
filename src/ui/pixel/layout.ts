import type { Card } from '../../engine/types';
import { INDEX_DIGITS } from './digits';
import { SUITS } from './suits';
import { FIGURES } from './figures';
import { JESTER } from './comodin';
import { MEDALLION, ORNAMENT } from './back';
import { CARD_H, CARD_W, INDEX } from './fields';
import type { BackColour, PipSuit } from './palette';
import type { FigureRank, Grid, PipValue, Turn } from './types';

export { CARD_H, CARD_W };

/** El dorso que usa el juego. Cómo se elige el color de cada Baraja todavía no está decidido. */
export const GAME_BACK: BackColour = 'rojo';

export interface Placement {
  id: string;
  role: 'index' | 'pip' | 'ace' | 'figure' | 'joker' | 'count' | 'ornament';
  /** La caja que ocupa en la carta, ya girado. */
  x: number;
  y: number;
  w: number;
  h: number;
  turn?: Turn;
}

export interface CardLayout {
  /** Fondo de la carta: la cara del palo o el dorso. */
  base: string;
  parts: Placement[];
}

export interface LayoutOptions {
  back?: boolean;
  count?: number | null;
  backColour?: BackColour;
}

const size = (g: Grid, turn: Turn = 0) => (turn === 90 || turn === 270 ? { w: g.length, h: g[0].length } : { w: g[0].length, h: g.length });
const digitsOf = (n: number) => String(n).split('').map(Number);

/** El `transform` de SVG que lleva un dibujo a su caja, con el giro que le toca. */
export function placementTransform(p: Placement): string {
  if (p.turn === 90) return `translate(${p.x + p.w} ${p.y}) rotate(90)`;
  if (p.turn === 180) return `translate(${p.x + p.w} ${p.y + p.h}) rotate(180)`;
  if (p.turn === 270) return `translate(${p.x} ${p.y + p.h}) rotate(270)`;
  return `translate(${p.x} ${p.y})`;
}

/** Una fila de dígitos a partir de `x`. */
function digitRow(n: number, role: Placement['role'], x: number, y: number): Placement[] {
  return digitsOf(n).map((d) => {
    const p = { id: `px-di-${d}`, role, x, y, ...size(INDEX_DIGITS[d]) };
    x += p.w + INDEX.gap;
    return p;
  });
}

const rowWidth = (n: number) => digitsOf(n).reduce((sum, d) => sum + INDEX_DIGITS[d][0].length, 0) + INDEX.gap * (digitsOf(n).length - 1);

/** El número de arriba a la izquierda y su copia girada abajo a la derecha. */
function corners(n: number): Placement[] {
  const top = digitRow(n, 'index', INDEX.x, INDEX.y);
  const turned = top.map((p): Placement => ({ ...p, x: CARD_W - p.x - p.w, y: CARD_H - p.y - p.h, turn: 180 }));
  return [...top, ...turned];
}

/** Un dibujo centrado en la carta. */
const centred = (id: string, role: Placement['role'], g: Grid): Placement => {
  const s = size(g);
  return { id, role, x: Math.round((CARD_W - s.w) / 2), y: Math.round((CARD_H - s.h) / 2), ...s };
};

/** Dónde va cada dibujo de una carta. Lo usan la carta del juego, la galería y las pruebas. */
export function cardLayout(card: Card | null, opts: LayoutOptions = {}): CardLayout {
  if (!card || opts.back) {
    const base = `px-back-${opts.backColour ?? GAME_BACK}`;
    if (opts.count === null || opts.count === undefined) {
      const o = size(ORNAMENT);
      return { base, parts: [{ id: 'px-ornament', role: 'ornament', x: Math.round(MEDALLION.cx - o.w / 2), y: Math.round(MEDALLION.cy - o.h / 2), ...o }] };
    }
    const x = Math.round(MEDALLION.cx - rowWidth(opts.count) / 2);
    return { base, parts: digitRow(opts.count, 'count', x, Math.round(MEDALLION.cy - INDEX.h / 2)) };
  }

  const base = `px-frame-${card.s}`;
  // El comodín va solo: sin número ni nada en las esquinas.
  if (card.v === 0 || card.s === 'comodin') return { base, parts: [centred('px-comodin', 'joker', JESTER)] };

  const suit = card.s as PipSuit;
  const art = SUITS[suit];
  if (card.v === 1) return { base, parts: [centred(`px-${suit}-ace`, 'ace', art.ace), ...corners(1)] };
  if (card.v >= 10) {
    const rank = card.v as FigureRank;
    return { base, parts: [centred(`px-fig-${rank}-${suit}`, 'figure', FIGURES[rank][suit]), ...corners(rank)] };
  }
  const pips = art.arrangements[card.v as PipValue].map(
    (p): Placement => ({ id: `px-${suit}-pip-${p.pip}`, role: 'pip', x: p.x, y: p.y, ...size(art.pips[p.pip], p.turn), turn: p.turn }),
  );
  return { base, parts: [...pips, ...corners(card.v)] };
}
