import { CARD_H, CARD_W } from './frame';

export { CARD_H, CARD_W };

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * El número de las esquinas: arriba a la izquierda y, girado media vuelta, abajo a la derecha.
 * Todos los dígitos miden `h` de alto y hasta `maxW` de ancho; un número de dos cifras, hasta `maxPairW`.
 */
export const INDEX = { x: 5, y: 5, h: 11, gap: 1, maxW: 7, maxPairW: 14 };

/**
 * Aire alrededor del número: ningún dibujo pinta dentro de esta caja de la esquina de arriba a la
 * izquierda ni de su espejo abajo a la derecha. Las figuras llevan número de dos cifras y reservan más.
 */
export const INDEX_CLEAR = { one: { w: 16, h: 19 }, two: { w: 22, h: 19 } };

/** Donde van los dibujos del 2 al 9: agrupados hacia el centro, para que la carta respire. */
export const PIP_FIELD: Box = { x: 13, y: 15, w: 46, h: 70 };

/** Tamaño máximo del as, de una figura y del comodín. La carta los centra. */
export const ACE_MAX = { w: 54, h: 84 };
export const FIGURE_MAX = { w: 56, h: 84 };
export const JESTER_MAX = { w: 54, h: 80 };

/** Lugar libre que el dorso deja en el centro para la cuenta del mazo (hasta tres cifras). */
export const COUNT_MAX = { w: INDEX.maxW * 3 + INDEX.gap * 2, h: INDEX.h };
