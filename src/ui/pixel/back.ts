import { CARD_H, CARD_W, cardBlank } from './frame';
import type { Grid } from './types';

/** Provisorio: campo liso con el centro libre. Se reemplaza por el dorso real. */
function backGrid(): string[] {
  const g = cardBlank('F');
  for (let y = 4; y < CARD_H - 4; y++) for (let x = 4; x < CARD_W - 4; x++) g[y][x] = 'R';
  return g.map((row) => row.join(''));
}

/** El dorso entero, de 72 x 100. Llaves del color: r brillo, R base, q sombra. */
export const BACK_GRID: Grid = backGrid();

/** Centro del lugar libre donde va la cuenta del mazo. */
export const MEDALLION = { cx: CARD_W / 2, cy: CARD_H / 2 };

/** Adorno que ocupa ese lugar cuando no hay cuenta que mostrar. */
export const ORNAMENT: Grid = ['..K..', '.KYK.', 'KYyYK', '.KYK.', '..K..'];
