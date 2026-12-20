import type { PipSuit } from './palette';

/** La carta mide 54 x 75 píxeles: la misma proporción de siempre, 18:25. */
export const CARD_W = 54;
export const CARD_H = 75;

/** Cuántos píxeles se recorta cada fila de arriba en la esquina: escalones, no curvas. */
const CORNER = [3, 1, 1];

/** Si el píxel cae fuera de la carta por las esquinas escalonadas. */
export function outside(x: number, y: number): boolean {
  const dx = Math.min(x, CARD_W - 1 - x);
  const dy = Math.min(y, CARD_H - 1 - y);
  return dy < CORNER.length && dx < CORNER[dy];
}

/** Silueta de la carta: contorno de tinta y adentro la llave `fill`. */
export function cardBlank(fill: string): string[][] {
  return Array.from({ length: CARD_H }, (_, y) =>
    Array.from({ length: CARD_W }, (_, x) => {
      if (outside(x, y)) return '.';
      const edge = x === 0 || y === 0 || x === CARD_W - 1 || y === CARD_H - 1;
      const nearCorner = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([a, b]) => outside(x + a, y + b));
      return edge || nearCorner ? 'K' : fill;
    }),
  );
}

/**
 * Las pausas de la baraja española: cortes en el filete de arriba y de abajo que dicen el palo
 * aunque no se vea el dibujo. Oros ninguno, copas uno, espadas dos, bastos tres.
 */
export const PAUSES: Record<PipSuit | 'comodin', number> = { oro: 0, copa: 1, espada: 2, basto: 3, comodin: 0 };

/** Inset del filete respecto del borde. */
export const FRAME_INSET = 2;

/** La cara de la carta: hueso, contorno y el filete con las pausas del palo. */
export function frameGrid(suit: PipSuit | 'comodin'): string[] {
  const g = cardBlank('F');
  const a = FRAME_INSET;
  const x1 = CARD_W - 1 - a;
  const y1 = CARD_H - 1 - a;
  for (let x = a + 1; x < x1; x++) g[a][x] = g[y1][x] = 'f';
  for (let y = a + 1; y < y1; y++) g[y][a] = g[y][x1] = 'f';
  // Cortes de 2 píxeles, separados por 3, centrados en el filete.
  const n = PAUSES[suit];
  const span = n * 2 + (n - 1) * 3;
  const start = Math.round((CARD_W - span) / 2);
  for (let i = 0; i < n; i++)
    for (const x of [start + i * 5, start + i * 5 + 1]) g[a][x] = g[y1][x] = 'F';
  return g.map((r) => r.join(''));
}
