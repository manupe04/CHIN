/**
 * Lo que va arriba del número en las figuras: casco (10), boina con pluma (11) y corona (12).
 * La silueta es la misma en los cuatro palos; las llaves 1 a 4 toman el color del palo
 * (banda del casco, pluma de la boina, piedras de la corona).
 */

/** Sombra de la mitad derecha: cada llave pasa a su tono más oscuro. */
const SHADE: Record<string, string> = { s: 'S', S: 't', '1': '2', '2': '3', '3': '4' };

/** Arma una fila simétrica desde su mitad izquierda; la derecha queda en sombra. */
const mirror = (half: string[]) => half.map((row) => row + [...row].reverse().map((k) => SHADE[k] ?? k).join(''));

export const HEADPIECES: Record<10 | 11 | 12, string[]> = {
  // Casco de dos paneles con remaches y banda del color del palo.
  10: mirror([
    '.......KKKKK',
    '.....KKsssst',
    '....KssssSSt',
    '...KsKsSSSSt',
    '..KssSSSSSSt',
    '.KsKsSSSSSSt',
    '.KssSSSSSSSt',
    'KKKKKKKKKKKK',
    'K11111111222',
    'K22K2222K222',
    'K33333333333',
    'KKKKKKKKKKKK',
  ]),
  // Boina de paño, ladeada, con una pluma larga del color del palo.
  11: [
    '..................KKK...',
    '................KK122K..',
    '..............KK1222K...',
    '............KK12223K....',
    '..........KK12223KK.....',
    '........KK12233K........',
    '...KKKKK1223KKKKKKK.....',
    '..KvvvvK123KvvvvvVVK....',
    '.KvvvvvvKKVVVVVVVVVuK...',
    'KvvVVVVVVVVVVVVVVVuuuK..',
    '.KKuuuuuuuuuuuuuuuuKK...',
    '...KKKKKKKKKKKKKKKK.....',
  ],
  // Corona de tres puntas con piedras del color del palo en la banda.
  12: [
    '.KK........KK........KK.',
    'KyYK......KyYK......KyYK',
    'KYoK......KYoK......KYoK',
    '.KK........KK........KK.',
    '.KYK......KYYK......KYK.',
    '.KYYK....KYYYYK....KYYK.',
    '.KYYYK..KYYYYYYK..KYYYK.',
    '.KyYYYKKYYYYYYYYKKYYYoK.',
    'KKKKKKKKKKKKKKKKKKKKKKKK',
    'KyY12YYYYY1221YYYYY12YoK',
    'KYo23ooooo2332ooooo23ooK',
    'KKKKKKKKKKKKKKKKKKKKKKKK',
  ],
};
