import type { Card } from '../../engine/types';
import { CARDS, GRIDS } from './deck';
import { CARD_H, CARD_W, INDEX } from './fields';
import type { BackColour } from './palette';

export { CARD_H, CARD_W };

/** El dorso que usa el juego. Cómo se elige el color de cada Baraja todavía no está decidido. */
export const GAME_BACK: BackColour = 'rojo';

export interface Placement {
  id: string;
  role: 'index' | 'pip' | 'ace' | 'figure' | 'joker' | 'count' | 'ornament';
  /** La caja que ocupa en la carta. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** El número de abajo a la derecha va dado vuelta. */
  turn?: 180;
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

const size = (id: string) => ({ w: GRIDS[id][0].length, h: GRIDS[id].length });
const digitsOf = (n: number) => String(n).split('').map((d) => `px-di-${d}`);

/** El `transform` de SVG que lleva un dibujo a su caja, con el giro que le toca. */
export function placementTransform(p: Placement): string {
  if (p.turn === 180) return `translate(${p.x + p.w} ${p.y + p.h}) rotate(180)`;
  return `translate(${p.x} ${p.y})`;
}

/** Una fila de dígitos a partir de `x`. */
function digitRow(n: number, role: Placement['role'], x: number, y: number): Placement[] {
  return digitsOf(n).map((id) => {
    const p = { id, role, x, y, ...size(id) };
    x += p.w + INDEX.gap;
    return p;
  });
}

const rowWidth = (n: number) => digitsOf(n).reduce((sum, id) => sum + size(id).w + INDEX.gap, -INDEX.gap);

/** El número de arriba a la izquierda y su copia girada abajo a la derecha. */
function corners(n: number): Placement[] {
  const top = digitRow(n, 'index', INDEX.x, INDEX.y);
  const turned = top.map((p): Placement => ({ ...p, x: CARD_W - p.x - p.w, y: CARD_H - p.y - p.h, turn: 180 }));
  return [...top, ...turned];
}

/** Los dibujos de una carta, donde los dejó Pixelorama. */
const drawings = (key: string, role: Placement['role']): Placement[] => CARDS[key].map((p) => ({ ...p, role, ...size(p.id) }));

/** Dónde va cada dibujo de una carta. Lo usan la carta del juego, la galería y las pruebas. */
export function cardLayout(card: Card | null, opts: LayoutOptions = {}): CardLayout {
  if (!card || opts.back) {
    const colour = opts.backColour ?? GAME_BACK;
    const base = `px-back-${colour}`;
    if (opts.count === null || opts.count === undefined) return { base, parts: drawings(`back-${colour}`, 'ornament') };
    const x = Math.round((CARD_W - rowWidth(opts.count)) / 2);
    return { base, parts: digitRow(opts.count, 'count', x, Math.round((CARD_H - INDEX.h) / 2)) };
  }

  const base = `px-frame-${card.s}`;
  // El comodín va solo: sin número ni nada en las esquinas.
  if (card.v === 0 || card.s === 'comodin') return { base, parts: drawings('comodin', 'joker') };
  const role = card.v === 1 ? 'ace' : card.v >= 10 ? 'figure' : 'pip';
  return { base, parts: [...drawings(`${card.s}-${card.v}`, role), ...corners(card.v)] };
}
