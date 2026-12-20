/**
 * Paleta de las cartas en pixel art. Cada dibujo es una grilla de caracteres y cada carácter es una
 * llave de esta paleta. Todos los dibujos comparten estos colores para que la baraja se vea de una sola mano.
 */

/** El píxel vacío: no se pinta. */
export const CLEAR = '.';

export type Palette = Record<string, string>;

export const PIP_SUITS = ['oro', 'copa', 'espada', 'basto'] as const;
export type PipSuit = (typeof PIP_SUITS)[number];

export const BACK_COLOURS = ['rojo', 'verde', 'violeta'] as const;
export type BackColour = (typeof BACK_COLOURS)[number];

/** Colores fijos. Cada familia va del tono más claro al más oscuro. */
export const PALETTE: Palette = {
  // Tinta: números y contornos fuertes. Tinta suave: contornos interiores.
  K: '#2a1c16',
  k: '#5a3a2a',
  // Cara de la carta (hueso), su sombra para el filete y el brillo casi blanco.
  F: '#f3e9d0',
  f: '#d6c193',
  h: '#fffaf0',
  // Oro.
  y: '#fff1a8',
  Y: '#f6c83a',
  o: '#d8901c',
  O: '#8f5514',
  // Rojo.
  e: '#ff9d8a',
  a: '#e23b34',
  A: '#a81f2e',
  E: '#63121f',
  // Azul.
  i: '#dff3ff',
  b: '#7cc6f2',
  B: '#3a86c8',
  I: '#1f4c80',
  // Verde.
  l: '#c8ee8a',
  c: '#5fbb4b',
  C: '#2e8038',
  L: '#164a24',
  // Madera y cuero.
  w: '#d9a066',
  W: '#a5673a',
  n: '#6e3f22',
  N: '#40220f',
  // Piel.
  s: '#ffd9b3',
  S: '#eaa97c',
  t: '#b8714e',
  // Acero y grises: hojas, barbas, caballo.
  g: '#f4f4f0',
  G: '#c2c4c8',
  m: '#8a8d96',
  M: '#565a66',
  // Violeta.
  v: '#b58be0',
  V: '#7648b0',
  u: '#45276e',
};

/** Rampa de cada dorso: brillo, base y sombra (llaves r, R y q). */
export const BACK_RAMPS: Record<BackColour, [string, string, string]> = {
  rojo: ['#c2414c', '#8e2232', '#5c1220'],
  verde: ['#3f9a5c', '#22663d', '#133f26'],
  violeta: ['#8a5bc0', '#5c3590', '#391e5e'],
};

/** La paleta de un dibujo: la fija, más las llaves r, R y q cuando es un dorso. */
export function paletteFor({ back }: { back?: BackColour } = {}): Palette {
  if (!back) return PALETTE;
  const [r, R, q] = BACK_RAMPS[back];
  return { ...PALETTE, r, R, q };
}
