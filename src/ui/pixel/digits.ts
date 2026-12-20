/**
 * Números en pixel art, sin tipografía. El índice de las esquinas es un dibujo de 5 x 7 hecho a mano;
 * el número grande se arma con barras gruesas para que los tres tamaños sean de la misma familia.
 * Todo en tinta (`K`).
 */

/** Los tres tamaños del número grande que se eligen en Personalización. */
export const NUM_SIZES = [0, 1, 2] as const;
export type NumSize = (typeof NUM_SIZES)[number];

/**
 * Juegos de dígitos grandes, del más chico al más grande. Las cartas numeradas usan el juego
 * `tamaño + 1`; las figuras, que llevan casco, boina o corona arriba, usan uno menos.
 */
export const DIGIT_SETS = [0, 1, 2, 3] as const;
export type DigitSet = (typeof DIGIT_SETS)[number];

/** El juego de dígitos que corresponde a un tamaño elegido, para una carta numerada o una figura. */
export const digitSetFor = (size: NumSize, figure: boolean): DigitSet => (figure ? size : size + 1) as DigitSet;

const rows = (s: string) => s.trim().split(/\s+/).map((r) => r.replaceAll('#', 'K'));

/** Índice de las esquinas y cuenta del mazo. El 1 lleva base y el 7 no; el 6 y el 9 cierran distinto. */
export const INDEX_DIGITS: string[][] = [
  `.###. #...# #...# #...# #...# #...# .###.`,
  `.#. ##. .#. .#. .#. .#. ###`,
  `.###. #...# ....# ...#. ..#.. .#... #####`,
  `####. ....# ....# .###. ....# ....# ####.`,
  `...#. ..##. .#.#. #..#. ##### ...#. ...#.`,
  `##### #.... ####. ....# ....# #...# .###.`,
  `..##. .#... #.... ####. #...# #...# .###.`,
  `##### ....# ...#. ..#.. .#... .#... .#...`,
  `.###. #...# #...# .###. #...# #...# .###.`,
  `.###. #...# #...# .#### ....# ...#. .##..`,
].map(rows);

interface Metrics {
  /** Ancho y alto de la caja. */
  w: number;
  h: number;
  /** Grosor de los trazos verticales y de las barras. */
  stem: number;
  bar: number;
  /** Tamaño del escalón que redondea las esquinas. */
  round: number;
}

const METRICS: Record<DigitSet, Metrics> = {
  0: { w: 12, h: 21, stem: 4, bar: 3, round: 3 },
  1: { w: 14, h: 24, stem: 4, bar: 4, round: 3 },
  2: { w: 16, h: 27, stem: 5, bar: 4, round: 3 },
  3: { w: 18, h: 30, stem: 5, bar: 5, round: 4 },
};

function bigDigit(d: number, { w, h, stem, bar, round }: Metrics): string[] {
  // Barra del medio un poco por encima del centro: la pancita de abajo queda más grande, como en la letra impresa.
  const px = Array.from({ length: h }, () => Array<boolean>(w).fill(false));
  const fill = (x: number, y: number, fw: number, fh: number) => {
    for (let j = Math.max(0, y); j < Math.min(h, y + fh); j++)
      for (let i = Math.max(0, x); i < Math.min(w, x + fw); i++) px[j][i] = true;
  };
  /** Borra un escalón de `r` píxeles desde una esquina, hacia adentro. */
  const cut = (x: number, y: number, dx: 1 | -1, dy: 1 | -1, r = round) => {
    for (let j = 0; j < r; j++) for (let i = 0; i < r - j; i++) if (px[y + j * dy]?.[x + i * dx] !== undefined) px[y + j * dy][x + i * dx] = false;
  };
  /** Un trazo diagonal: en cada fila, un tramo de `thick` píxeles que avanza de `x0` a `x1`. */
  const slant = (y0: number, y1: number, x0: number, x1: number, thick: number) => {
    for (let y = y0; y <= y1; y++) fill(Math.round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)), y, thick, 1);
  };
  /** Mella en el borde, a la altura de la barra del medio: separa las dos pancitas del 3 y del 8. */
  const waist = (x: number) => {
    for (let y = mid; y < mid + bar; y++) px[y][x] = false;
  };

  const mid = Math.floor((h - bar) / 2) - 1;
  const R = w - stem;
  const top = () => fill(0, 0, w, bar);
  const bottom = () => fill(0, h - bar, w, bar);
  const middle = (x = 0) => fill(x, mid, w - x, bar);
  const leftUp = () => fill(0, 0, stem, mid + bar);
  const leftDown = () => fill(0, mid, stem, h - mid);
  const rightUp = () => fill(R, 0, stem, mid + bar);
  const rightDown = () => fill(R, mid, stem, h - mid);
  const tl = () => cut(0, 0, 1, 1);
  const tr = (r = round) => cut(w - 1, 0, -1, 1, r);
  const bl = () => cut(0, h - 1, 1, -1);
  const br = () => cut(w - 1, h - 1, -1, -1);

  switch (d) {
    case 0:
      top(), bottom(), leftUp(), leftDown(), rightUp(), rightDown();
      tl(), tr(), bl(), br();
      break;
    case 1: {
      const x = Math.round((w - stem) / 2);
      const flag = Math.round(stem * 0.8);
      const foot = Math.round(stem * 0.6);
      fill(x, 0, stem, h);
      fill(x - flag, Math.round(bar * 0.6), flag, bar);
      fill(x - foot, h - bar, stem + 2 * foot, bar);
      cut(x - flag, Math.round(bar * 0.6), 1, 1, 2);
      break;
    }
    case 2:
      top(), rightUp(), bottom();
      fill(0, bar, stem, Math.round(bar * 0.75));
      slant(mid, h - bar - 1, R, 0, stem + 1);
      tl(), tr();
      break;
    case 3:
      top(), rightUp(), rightDown(), middle(Math.round(w * 0.3)), bottom();
      tr(), br(), waist(w - 1);
      break;
    case 4: {
      const y = Math.round(h * 0.58);
      const x = w - stem - Math.round(stem * 0.5);
      fill(0, 0, stem, y + bar), fill(0, y, w, bar), fill(x, 0, stem, h);
      break;
    }
    case 5:
      top(), leftUp(), middle(), rightDown(), bottom();
      cut(w - 1, mid, -1, 1), br();
      break;
    case 6:
      top(), leftUp(), leftDown(), middle(), rightDown(), bottom();
      tl(), tr(round - 1), bl(), br(), cut(w - 1, mid, -1, 1);
      break;
    case 7:
      top();
      slant(bar, h - 1, R, Math.round(w * 0.18), stem + 1);
      break;
    case 8:
      top(), middle(), bottom(), leftUp(), leftDown(), rightUp(), rightDown();
      tl(), tr(), bl(), br(), waist(0), waist(w - 1);
      break;
    case 9:
      top(), leftUp(), middle(), rightUp(), rightDown(), bottom();
      tl(), tr(), br(), cut(0, h - 1, 1, -1, round - 1), cut(0, mid + bar - 1, 1, -1);
      break;
  }
  return trim(px.map((r) => r.map((on) => (on ? 'K' : '.')).join('')));
}

/** Quita las columnas vacías de los costados: el 1 queda angosto y el número se centra por lo que se ve. */
function trim(grid: string[]): string[] {
  const used = (x: number) => grid.some((r) => r[x] !== '.');
  let a = 0;
  let b = grid[0].length;
  while (a < b && !used(a)) a++;
  while (b > a && !used(b - 1)) b--;
  return grid.map((r) => r.slice(a, b));
}

/** Los diez dígitos grandes de cada juego. */
export const BIG_DIGITS = Object.fromEntries(
  DIGIT_SETS.map((n) => [n, Array.from({ length: 10 }, (_, d) => bigDigit(d, METRICS[n]))]),
) as Record<DigitSet, string[][]>;

/** Aire entre dos dígitos del número grande. */
export const BIG_GAP = 2;
