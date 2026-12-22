import { CARD_H, CARD_W, cardBlank, outside } from './frame';
import type { Grid } from './types';

/**
 * El dorso. Del borde al centro: canto de color (la línea clara de la rampa pegada a la tinta,
 * con su sombra debajo) y el campo expandido hasta él: arcos concéntricos alrededor de la roseta
 * y red de rombos con esquineras que llenan el resto. La roseta rodea el cartucho hueso donde va
 * la cuenta del mazo. Llaves del color: r brillo, R base, q sombra. Los tres dorsos son este
 * dibujo con otra rampa. Todo sale de distancias al centro y a los bordes, así el dorso se ve
 * igual dado vuelta.
 */

/** Centro del lugar libre donde va la cuenta del mazo. */
export const MEDALLION = { cx: CARD_W / 2, cy: CARD_H / 2 };

/** Donde empieza el campo, contando desde el borde: antes van la tinta y el canto. */
const FIELD = 3;

/** Medio ancho, medio alto y radio de las esquinas del cartucho liso. */
const PATCH = { hx: 15, hy: 9, round: 6 };

/** Pétalos de la roseta: cuántos, a qué distancia del cartucho va su centro y su radio. */
const PETALS = { count: 20, at: 6.2, r: 3.6 };

/** Rombo dorado que remata la roseta arriba y abajo: distancia al centro, radio y dónde van sus perlas. */
const FINIAL = { at: 23, r: 4, pearl: 8 };

/** Distancia al borde del cartucho: negativa adentro, positiva afuera. */
function patchDistance(dx: number, dy: number): number {
  const qx = Math.abs(dx) - (PATCH.hx - PATCH.round);
  const qy = Math.abs(dy) - (PATCH.hy - PATCH.round);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - PATCH.round;
}

/** Centros de los pétalos, repartidos parejos sobre el contorno que rodea al cartucho. */
function petalCentres(): Array<[number, number]> {
  const sx = PATCH.hx - PATCH.round;
  const sy = PATCH.hy - PATCH.round;
  const radius = PATCH.round + PETALS.at;
  const arc = (Math.PI / 2) * radius;
  // Un cuarto del contorno, desde arriba al medio hasta la derecha al medio.
  const along = (t: number): [number, number] => {
    if (t < sx) return [t, -sy - radius];
    if (t < sx + arc) {
      const a = (t - sx) / radius;
      return [sx + Math.sin(a) * radius, -sy - Math.cos(a) * radius];
    }
    return [sx + radius, -sy + (t - sx - arc)];
  };
  const step = (4 * (sx + arc + sy)) / PETALS.count;
  const out: Array<[number, number]> = [];
  for (let i = 0; i < PETALS.count / 4; i++) {
    const [cx, cy] = along((i + 0.5) * step);
    out.push([cx, cy], [-cx, cy], [cx, -cy], [-cx, -cy]);
  }
  return out;
}

function backGrid(): string[] {
  const g = cardBlank('F');
  const petals = petalCentres();
  const x1 = CARD_W - 1 - FIELD;
  const y1 = CARD_H - 1 - FIELD;

  for (let y = 1; y < CARD_H - 1; y++)
    for (let x = 1; x < CARD_W - 1; x++) {
      // La silueta escalonada y su tinta se respetan: el canto arranca adentro de ellas.
      if (outside(x, y) || g[y][x] === 'K') continue;
      const inset = Math.min(x, y, CARD_W - 1 - x, CARD_H - 1 - y);
      if (inset < FIELD) {
        g[y][x] = cantoKey(inset);
        continue;
      }
      const dx = x + 0.5 - MEDALLION.cx;
      const dy = y + 0.5 - MEDALLION.cy;
      const d = patchDistance(dx, dy);
      const corner = cornerKey(Math.min(x - FIELD, x1 - x), Math.min(y - FIELD, y1 - y));
      g[y][x] = medallionKey(d, dx, dy, petals) ?? corner ?? fieldKey(dx, dy, x, y);
    }
  return g.map((row) => row.join(''));
}

/** El canto: la línea clara de la rampa pegada a la tinta y, debajo, su sombra. */
function cantoKey(inset: number): string {
  return inset === 1 ? 'r' : 'q';
}

/** El cartucho, su aro dorado, la corona de pétalos y los remates. Nada si el píxel cae más afuera. */
function medallionKey(d: number, dx: number, dy: number, petals: Array<[number, number]>): string | null {
  if (d < -1) return 'F';
  if (d < 0) return 'f';
  if (d < 1) return 'K';
  if (d < 2) return 'y';
  if (d < 3) return 'Y';
  if (d < 4) return 'K';
  let near = Infinity;
  for (const [px, py] of petals) {
    // El punto hueso va en un cuadrado de 2 x 2, por eso su centro se redondea.
    if (Math.max(Math.abs(dx - Math.round(px)), Math.abs(dy - Math.round(py))) < 1) return 'F';
    near = Math.min(near, Math.hypot(dx - px, dy - py));
  }
  if (near < PETALS.r - 1 || d < PETALS.at) return 'r';
  if (near < PETALS.r) return 'K';
  const up = Math.abs(Math.abs(dy) - FINIAL.at);
  // Una perla hueso a cada lado del rombo.
  if (Math.max(Math.abs(Math.abs(dx) - FINIAL.pearl), up) < 1) return 'F';
  return diamondKey(Math.abs(dx) + up, FINIAL.r);
}

/** Un rombo dorado con contorno de tinta. `m` es la distancia en escalera a su centro. */
function diamondKey(m: number, r: number): string | null {
  if (m > r) return null;
  if (m > r - 1) return 'K';
  if (m > r - 2) return 'Y';
  return m > r - 3 ? 'y' : 'h';
}

/** Esquineras: un botón dorado sobre un cuarto de disco oscuro, con un arco claro alrededor. */
function cornerKey(cx: number, cy: number): string | null {
  const stud = Math.max(Math.abs(cx - 2.5), Math.abs(cy - 2.5));
  if (stud < 1) return 'Y';
  if (stud < 2) return 'K';
  const arc = Math.hypot(cx, cy);
  if (arc < 6.5) return 'q';
  if (arc < 7.5) return 'r';
  if (arc < 8.5) return 'q';
  return null;
}

/** El campo: arcos concéntricos alrededor de la roseta y, más afuera, la red de rombos, que ya no encuentra guarda y corre hasta el canto. */
function fieldKey(dx: number, dy: number, x: number, y: number): string {
  const ring = Math.hypot(dx, dy);
  if (ring < 26) return 'R';
  if (ring < 27) return 'r';
  if (ring < 30) return 'q';
  if (ring < 31) return 'Y';
  if (ring < 32) return 'q';
  if (ring < 34) return 'r';
  if (ring < 35) return 'q';
  if (ring < 36.5) return 'R';
  // El corrimiento de 2 hace que la red quede igual con la carta dada vuelta.
  const u = (x + y + 2) % 6;
  const v = (x - y + 602) % 6;
  if (u === 0 && v === 0) return 'r';
  if (u === 0 || v === 0) return 'q';
  return 'R';
}

/** El dorso entero, de 72 x 100. */
export const BACK_GRID: Grid = backGrid();

/** Adorno que ocupa el cartucho cuando no hay cuenta: tres rombos dorados en fila. Mide 22 x 10. */
export const ORNAMENT: Grid = Array.from({ length: 10 }, (_, y) =>
  Array.from({ length: 22 }, (_, x) => {
    const ax = Math.abs(x + 0.5 - 11);
    const ay = Math.abs(y + 0.5 - 5);
    return diamondKey(ax + ay, 5) ?? diamondKey(Math.abs(ax - 8) + ay, 3) ?? '.';
  }).join(''),
);
