/**
 * Paleta de las cartas en pixel art. Cada dibujo es una grilla de caracteres y cada carácter es una
 * llave de esta paleta. Todos los dibujos comparten estos colores para que la baraja se vea de una sola mano.
 */

/** El píxel vacío: no se pinta. */
export const CLEAR = '.';

export type Palette = Record<string, string>;

export const PIP_SUITS = ['oro', 'copa', 'espada', 'basto'] as const;
export type PipSuit = (typeof PIP_SUITS)[number];

export const BACK_COLOURS = ['rojo', 'verde', 'violeta', 'mostaza', 'turquesa', 'terracota', 'azul', 'celeste'] as const;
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
  // Sombra de contacto en el piso.
  z: '#b8a06f',
  // Dorsos: brillo, base y sombra del rojo, del verde, del violeta, del mostaza, del turquesa, del terracota, del azul y del celeste.
  r: '#c2414c',
  R: '#8e2232',
  q: '#5c1220',
  d: '#3f9a5c',
  D: '#22663d',
  j: '#133f26',
  p: '#8a5bc0',
  P: '#5c3590',
  x: '#391e5e',
  1: '#d9a63e',
  2: '#a06a14',
  3: '#5e3a0a',
  4: '#3fb0ac',
  5: '#1a7476',
  6: '#0c4148',
  7: '#e08a52',
  8: '#b0501f',
  9: '#682a10',
  H: '#5c9ad8',
  J: '#2a5c9c',
  Q: '#152f5c',
  T: '#a9dcf2',
  U: '#5a9fc4',
  X: '#2b5f80',
};
