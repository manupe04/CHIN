/**
 * Paleta de las cartas en pixel art. Cada dibujo es una grilla de caracteres y cada carácter es una
 * llave de esta paleta. Los palos y los dorsos se recolorean cambiando solo sus llaves propias.
 */

/** El píxel vacío: no se pinta. */
export const CLEAR = '.';

export type Palette = Record<string, string>;

export const PIP_SUITS = ['oro', 'copa', 'espada', 'basto'] as const;
export type PipSuit = (typeof PIP_SUITS)[number];

export const BACK_COLOURS = ['rojo', 'verde', 'violeta'] as const;
export type BackColour = (typeof BACK_COLOURS)[number];

/** Colores fijos, iguales en todas las cartas. */
export const BASE: Palette = {
  // Tinta: contorno y números.
  K: '#2a1c16',
  // Cara de la carta, color hueso, y su sombra para el filete.
  F: '#f3e9d0',
  f: '#d6c193',
  // Brillo casi blanco.
  h: '#fffaf0',
  // Oro viejo: corona, cascabeles y adornos del dorso.
  y: '#ffeaa0',
  Y: '#e3a038',
  o: '#9e5c1a',
  // Acero del casco.
  s: '#f2f1ec',
  S: '#b6b5ae',
  t: '#77766f',
  // Paño de la boina.
  v: '#7d7fa0',
  V: '#4d4f6e',
  u: '#30314a',
  // Colores del comodín: rojo, azul y verde con su sombra.
  a: '#e0403c',
  A: '#9c2030',
  b: '#62b6e8',
  B: '#3374ad',
  c: '#5cb64c',
  C: '#2c7a36',
};

/** Rampa de cada palo: brillo, base, sombra y sombra profunda (llaves 1 a 4). */
export const SUIT_RAMPS: Record<PipSuit, [string, string, string, string]> = {
  oro: ['#fff3a6', '#f5c935', '#d08f17', '#8a5410'],
  copa: ['#ff9e8f', '#e03a3a', '#a81f31', '#651223'],
  espada: ['#e8f7ff', '#8dd0f2', '#4a93c8', '#24527e'],
  basto: ['#c4ee8e', '#5fbb4b', '#2e8038', '#164a24'],
};

/** Rampa de cada dorso: brillo, base y sombra (llaves r, R y q). */
export const BACK_RAMPS: Record<BackColour, [string, string, string]> = {
  rojo: ['#c2414c', '#8e2232', '#5c1220'],
  verde: ['#3f9a5c', '#22663d', '#133f26'],
  violeta: ['#8a5bc0', '#5c3590', '#391e5e'],
};

/** La paleta completa de un dibujo: la base más las llaves del palo o del dorso que correspondan. */
export function paletteFor({ suit, back }: { suit?: PipSuit; back?: BackColour } = {}): Palette {
  const p: Palette = { ...BASE };
  if (suit) SUIT_RAMPS[suit].forEach((hex, i) => (p[String(i + 1)] = hex));
  if (back) [p.r, p.R, p.q] = BACK_RAMPS[back];
  return p;
}
