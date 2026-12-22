import type { PipSuit } from './palette';

/** La carta mide 72 x 100 píxeles: la misma proporción de siempre, 18:25. */
export const CARD_W = 72;
export const CARD_H = 100;

/** Cuántos píxeles se recorta cada fila de arriba en la esquina: escalones, no curvas. */
const CORNER = [4, 2, 1, 1];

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

const PAUSE_W = 3;
const PAUSE_STEP = 7;

/** La cara de la carta: hueso, contorno y el filete con las pausas del palo. */
export function frameGrid(suit: PipSuit | 'comodin'): string[] {
  const g = cardBlank('F');
  const a = FRAME_INSET;
  const x1 = CARD_W - 1 - a;
  const y1 = CARD_H - 1 - a;
  for (let x = a + 2; x < x1 - 1; x++) g[a][x] = g[y1][x] = 'f';
  for (let y = a + 2; y < y1 - 1; y++) g[y][a] = g[y][x1] = 'f';
  const n = PAUSES[suit];
  const span = n * PAUSE_W + (n - 1) * (PAUSE_STEP - PAUSE_W);
  const start = Math.round((CARD_W - span) / 2);
  for (let i = 0; i < n; i++)
    for (let d = 0; d < PAUSE_W; d++) g[a][start + i * PAUSE_STEP + d] = g[y1][start + i * PAUSE_STEP + d] = 'F';
  return g.map((r) => r.join(''));
}
