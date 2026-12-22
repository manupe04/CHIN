import type { Grid } from './types';

/**
 * Los diez dígitos del número de las esquinas y de la cuenta del mazo, en tinta (`K`).
 *
 * Todos miden 11 filas. Los trazos gruesos (astas y costados de las curvas) llevan 2 px y los finos
 * (uniones, diagonales, colas) 1 px. Cada dígito ocupa solo su ancho: el 1 mide 5 para que el 10 y
 * el 12 entren en 14 px.
 */
export const INDEX_DIGITS: Grid[] = [
  // 0: óvalo, más pesado en los costados
  [
    '..KKK..',
    '.KK.KK.',
    'KK...KK',
    'KK...KK',
    'KK...KK',
    'KK...KK',
    'KK...KK',
    'KK...KK',
    'KK...KK',
    '.KK.KK.',
    '..KKK..',
  ],
  // 1: bandera fina y pie plano
  [
    '..KK.',
    '.KKK.',
    'K.KK.',
    '..KK.',
    '..KK.',
    '..KK.',
    '..KK.',
    '..KK.',
    '..KK.',
    '..KK.',
    'KKKKK',
  ],
  // 2: hombro redondo, diagonal y base plana con la punta levantada
  [
    '..KKKK.',
    '.KK..KK',
    'K....KK',
    '.....KK',
    '.....KK',
    '....KK.',
    '...KK..',
    '..KK...',
    '.K....K',
    'KKKKKKK',
    'KKKKKKK',
  ],
  // 3: abierto a la izquierda, remate en bola abajo
  [
    '.KKKK..',
    'K...KK.',
    '.....KK',
    '.....KK',
    '....KK.',
    '..KKK..',
    '....KK.',
    '.....KK',
    'KK...KK',
    'KK..KK.',
    '.KKKK..',
  ],
  // 4: abierto, con la diagonal fina
  [
    '....KK.',
    '...KKK.',
    '..K.KK.',
    '..K.KK.',
    '.K..KK.',
    '.K..KK.',
    'K...KK.',
    'KKKKKKK',
    '....KK.',
    '....KK.',
    '....KK.',
  ],
  // 5: barra pesada, asta fina y remate en bola abajo
  [
    '.KKKKKK',
    '.KKKKKK',
    '.K.....',
    '.K.....',
    '.KKKK..',
    '.K..KK.',
    '.....KK',
    '.....KK',
    'KK...KK',
    'KK..KK.',
    '.KKKK..',
  ],
  // 6: cola fina que sube a la derecha
  [
    '.....K.',
    '...KK..',
    '..KK...',
    '.KK....',
    'KK.KK..',
    'KKK.KK.',
    'KK...KK',
    'KK...KK',
    'KK...KK',
    '.KK.KK.',
    '..KKK..',
  ],
  // 7: barra pesada y asta inclinada
  [
    'KKKKKKK',
    'KKKKKKK',
    'K....KK',
    '....KK.',
    '....KK.',
    '....KK.',
    '...KK..',
    '...KK..',
    '...KK..',
    '..KK...',
    '..KK...',
  ],
  // 8: dos óvalos, el de arriba más chico
  [
    '..KKK..',
    '.KK.KK.',
    '.KK.KK.',
    '.KK.KK.',
    '..KKK..',
    '.KK.KK.',
    'KK...KK',
    'KK...KK',
    'KK...KK',
    '.KK.KK.',
    '..KKK..',
  ],
  // 9: cola fina que barre hacia la izquierda
  [
    '..KKK..',
    '.KK.KK.',
    'KK...KK',
    'KK...KK',
    'KK...KK',
    '.KK.KKK',
    '..KK.KK',
    '....KK.',
    '...KK..',
    '..KK...',
    '.K.....',
  ],
];
