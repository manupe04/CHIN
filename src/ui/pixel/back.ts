import { CARD_H, CARD_W, cardBlank } from './frame';

/**
 * El dorso: margen hueso, campo de color con red de rombos, guarda dorada y un medallón vacío
 * en el centro, donde va la cuenta del mazo. Llaves del color: r brillo, R base, q sombra.
 * Los tres colores salen del mismo dibujo cambiando la paleta (ver `paletteFor({ back })`).
 */

/** Centro y radio exterior del medallón. */
export const MEDALLION = { cx: CARD_W / 2, cy: Math.floor(CARD_H / 2) + 0.5, r: 12.5 };

function backGrid(): string[] {
  const g = cardBlank('F');
  const field = 3;
  for (let y = field; y < CARD_H - field; y++)
    for (let x = field; x < CARD_W - field; x++) {
      const ring = Math.min(x - field, y - field, CARD_W - 1 - field - x, CARD_H - 1 - field - y);
      let k = 'R';
      if (ring === 0) k = 'q';
      else if (ring === 2) k = (x + y) % 4 === 0 ? 'y' : 'Y';
      else if (ring === 3) k = 'q';
      else if (ring > 4) {
        // Red de rombos: dos familias de diagonales cada 6 píxeles, con un punto claro en cada cruce.
        const u = (x + y) % 6;
        const v = (x - y + 600) % 6;
        if (u === 0 && v === 0) k = 'r';
        else if (u === 0 || v === 0) k = 'q';
        else if (u === 3 && v === 3) k = 'r';
      }
      g[y][x] = k;
    }
  // El medallón: contorno, aro dorado y el centro hueso, liso.
  const { cx, cy, r } = MEDALLION;
  for (let y = 0; y < CARD_H; y++)
    for (let x = 0; x < CARD_W; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d > r + 1) continue;
      if (d > r) g[y][x] = 'q';
      else if (d > r - 1) g[y][x] = 'K';
      else if (d > r - 2.2) g[y][x] = y + 0.5 < cy ? 'y' : 'Y';
      else if (d > r - 3) g[y][x] = 'K';
      else g[y][x] = 'F';
    }
  return g.map((row) => row.join(''));
}

export const BACK_GRID = backGrid();

/** Adorno del medallón cuando no hay cuenta que mostrar. */
export const ORNAMENT = ['...K...', '..KYK..', '.KYyYK.', 'KYyhyoK', '.KYyoK.', '..KoK..', '...K...'];
