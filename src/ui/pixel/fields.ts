/** La carta mide 72 x 100 píxeles: la misma proporción de siempre, 18:25. */
export const CARD_W = 72;
export const CARD_H = 100;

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

/** Lugar libre que el dorso deja en el centro para la cuenta del mazo (hasta tres cifras). */
export const COUNT_MAX = { w: INDEX.maxW * 3 + INDEX.gap * 2, h: INDEX.h };
