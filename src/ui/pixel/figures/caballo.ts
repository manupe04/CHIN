import type { PipSuit } from '../palette';
import type { FigureArt, Grid } from '../types';
import { realzarLuz } from './sota';

/**
 * El caballo (11): un jinete al paso, de perfil hacia la derecha, que levanta el emblema de su palo.
 * La luz viene de arriba a la izquierda. El caballo lleva la mano delantera lejana en alto.
 *
 * La base se dibuja una sola vez con colores de función, y cada palo la viste con los suyos (ver DRESS):
 * rojo `eaAE` el paño principal (sombrero, jubón, gualdrapa), dorado `yYoO` los adornos y arreos,
 * azul `ibBI` la capa y el muslo, verde `lcCL` la pluma, gris `gGmM` el pelaje, violeta `vVu` la crin y la cola.
 * Cuero, piel, cascos y sombra no cambian.
 */
const BASE: Grid = [
  // Boina con ala y cinta. La cara va aparte, en FACE.
  '...................EEEEEE...............................',
  '.................EEeeeaaaEE.............................',
  '................EeeeaaaaaaaE............................',
  '................EeaaaaaaaaaAE...........................',
  '.................EaaaaaaaaAAE...........................',
  '.................OyYYYoYYYoYO...........................',
  '...............EEEeeaaaaaaaAAEEE........................',
  '...............LEEEEEEEEEEEEEEE.........................',
  // Pluma que cae hacia atrás. A la derecha asoman las orejas y el copete del caballo.
  '...............LcL......................................',
  '..............LlcL......................................',
  '.............LlcCL......................................',
  '............LlcCL.......................................',
  '...........LlccL..........................M.............',
  '...........LccCL..........................M.............',
  '..........LlcCL...........................MM...MM.......',
  '..........LcCL............................MgM..MM.......',
  '.........LlCL.............................uuuuuMmM......',
  '.........LCL............................uuvvuvuggM......',
  // Gola blanca, jubón con banda cruzada y capa corta. Enfrente, el cuello con la crin y la cabeza con su cabezada.
  '..........L........mhghghghm..........uuvvvvuvvugM......',
  '.................EEEmGGGGGmEE.......uuvvvuvVuuvvuGM.....',
  '.................EeeeeeeeYeeAE.....uvvvvvvuuGGuvuYY.....',
  '...............IIEYaaaaaaoaaAE.....uvvvvvVuGGYYuuGmM....',
  '.............IIibEoYaaaaaYaaAE....uvvvuvvuGGGYGGGGGM....',
  '...........IIiBbbEeoYaaaaoaaAE...uvvvvvuvuGGGYMMGGGM....',
  '...........IbbBbBEeaoYaaaYaaAE...uvvvvvuvuGGGGhKGGGGM...',
  '..........IibBbbBEeaaoYaaoaaAE..uvvvvvvvuuGGGGKKGGGGM...',
  '..........IbbBbbBBEaaaoYaYaAAE.uvvvvuVuuuuGGGGYGGGGGmM..',
  '.........IibbBbbBBEaaaaoYoaAAE.uvvvvvuGGGGGGGGGYGGGGmM..',
  '.........IbbBbbBbBEeaaaaoYaAE..uvvvvvuuGGGGGmGGYGGGGGM..',
  '........IibbBbbBbBEeaaaaaoYAE..uvvvvvvuGGGGGGmGYGGGGGM..',
  // Cinturón y faldón del jubón, mano de las riendas y riendas hasta el bocado.
  '........IbbBbbbBBBEYYYYYYyYYE.uvvvuvvvuGGGGGGGmGYGGGGYY.',
  '.......IYbbBbYbBBYEooooooooE..uvvvvuuuuGGGGGGmGmYYYYYoo.',
  '........IBBYYIYBBIEeAaaAaaaAE.uvttvuGGGGGGGGGmmYYoooomM.',
  '........IYYII.IYYIEeIIIIIaaAeEutsStvuGGGGGGGGmM.OyOGGmM.',
  '.........IIMMMMIIEYIibbbbIYYYENtSStvuGGGGGGGmmMoMOGGGmM.',
  '.........MMggggNWEEIbbbbbbIEEEEWttuooGGGGGGGmoo..MGGGKM.',
  // Grupa con la cola, silla, gualdrapa con borde y rombo, muslo y bota con espuela. Pretal y grupera con colgantes.
  '.....uuuMggggGGNNNNIbbbbbbbINNNNNNGGGooogGGooM...MmmmmM.',
  '....uvvMgggGgggOYYYIbbbbbbbbIYYYYYOGGGGGoooGmM....MmMMM.',
  '...uvvVMggGGgGGOYYEEIIbbbbbbbIIEYYOGGGGGGGgmmM.....MM...',
  '...uvuMgggGGGGGOyYEaaaIbbbbbNNNNEYOGGGGmGGGGmM..........',
  '..uvvuMggGGGGGGOoYEaaaaIbbbNwwwwNYOGGGGmGGGGM...........',
  '.uvvuMggGGGgGGGOYYEaaYaaIIbNWWWWNYOGGGGGmGGGmM..........',
  '.uvvuMgggGGGGGYOyYEaaaaaaaINnnnnNYOGGGGGmGGGmM..........',
  '.uvvvMgGYYYYYYoOoYEaaaaaaaaNwWWnNYOGGGGGmGGGmM..........',
  '.uvvvYYYooooooGOYYEaayaaaaaNwWWnNYOYYGGGGGGGmM..........',
  '.uuvvoooGGGGGGGOyYEayYoaaaaNwWWNEYYOoYYYYYYGmM..........',
  '.uuvvMgaGGaGGaGOoYEyYlYoaaaNwWWNEYYOGooooooYYY..........',
  '.uuvvMgAGGAGGAGOYYEaoYoaaaaNwWWNEYYOGGGGGGGooo..........',
  '.uuvvuMGGGGGGGGOyYEaaoaaaaaNwWWNAEYOGGaGGammaM..........',
  '.uuvvuMGGGGGGGGOoYEaaaaaaaaNwWWNAEYOGGAGGAmmAmM.........',
  '.uuvvuuMGGGGGGGOYYEaaaaaaaNwwWWNAEYOGGmmmmmMmmmM........',
  '.uuvvuuMmGGGGGmOyYEaaaaaaaNWwwWWNEYOGGmmmmmMmmmmMM......',
  'uvuvvuuMgGGGGmmOoYEaaaaayaNWwWwwWNYOGmmmmmMmmmmmmmM.....',
  '.uuvvuuMgmGGmmmOYYEaaaayYONWWWWWwWNOGmmmMMmmmmmmmmmM....',
  '.uuvvuuMgmGmmmmmOYYEaaaayaNWWWWWWWNOGmmM..MMmmmmmmmM....',
  '.uuvvuVMgGGGGmmmOYYEAAAAAANNNNNNNNNGGmmM....MMmmmmmM....',
  // Estribo, flecos de la gualdrapa y patas.
  '.uuvvuVMgGGGmmmM.OYyEEEEEEOYYYYYYYOGGmmM......MmmmmM....',
  '.uuvvuVMgGGmmmM..OYYYYYYYYYOOOOOOOgGGmM.......MmmmM.....',
  '..uvvuMggGGmmM....OOOOOOOOOOOOOOOOgGGmM.......MmmmM.....',
  '..uvvuMggGmmM.....YMYmYmY.Y.Y.Y.YMgGGmM.......MmmM......',
  '..uvvuMgGmmmM.....OGOmOMO.O.O.O.OMgGGmM......MGmmM......',
  '..uvvMggGmmM......MmmmmM..........MGGmM......MmmM.......',
  '..uvVMggGmM.......MmmmmM..........MGGmM.....MGmmM.......',
  '..uvVMgGGmM.......MmmmM...........MgGmM.....MmmmM.......',
  '..uVVuMGGmM.......MmmmM...........MgmmM.....MMMM........',
  '..uVVuMGGmM........MmmmM..........MgmmM....KnnnK........',
  '..uVu.MgGmM........MmmmM..........MgmM.....KNnnK........',
  '..uuu.MgGmM.........MmmM..........MgmM.....KKKK.........',
  '......MgGmM.........MmmmM.........MgmM..................',
  '......MgGmM.........MmmmM.........MgmM..................',
  '......MgmmM..........MmmM.........MmmM..................',
  // Cascos.
  '......MMMMM..........MMMMM........MMMMM.................',
  '.....KnnnnK.........KnnnnK.......KnnnnK.................',
  '.....KNnnnnK........KNnnnnK.....KNnnnnK.................',
  '.....KKKKKKK........KKKKKKK.....KKKKKKK.................',
  '........................................................',
  // Sombra en el piso.
  '.....ffffffffffffffffffffffffffffffffff.................',
  '...ffffffffffffffffffffffffffffffffffffff...............',
  '.......fffffffffffffffffffffffffffffffff................',
];

/** Un dibujo que se pone encima de la base, con su esquina de arriba a la izquierda. */
interface Stamp {
  x: number;
  y: number;
  art: Grid;
}

/** Pelo y cara del jinete. Se estampan después de vestir la base, para que mejillas y boca queden iguales en los cuatro palos. */
const FACE: Stamp = {
  x: 16,
  y: 8,
  art: [
    'NnWNssssssssSt.',
    'NwWnskkssskkst.',
    'NwWnsKKsssKKst.',
    'NwWnshKssshKsSt',
    'NwWnsssssSsssSt',
    'NnWnseessSsest.',
    'NnWWnsssEAEsSt.',
    '.NnWnSsssSssSt.',
    '.NNnnNSsssSSt..',
    '..NNNtSSSSSt...',
  ],
};

/** El brazo cercano con lo que sostiene, ya en los colores de cada palo. */
const HELD: Record<PipSuit, Stamp> = {
  // Una moneda en alto.
  oro: {
    x: 22,
    y: 0,
    art: [
      '.............OOOO....',
      '...........OOyyyyOO..',
      '..........OhyyYYYYyO.',
      '.........OyyYOOOOYYoO',
      '.........OyYOoyyoOYYO',
      '........OyyOoyYYyoOYoO',
      '........OyYOyYeaYyOYoO',
      '........OyYOyYaAYoOYoO',
      '........OyYOoyYYooOYok',
      '.........OYYOoooOOYoO',
      '.........OyYYOOOOYYoO',
      '..........OoYYYYYYoO.',
      '...........OOoooOOk..',
      '............tsOOst...',
      '............tsssSt...',
      '............OOyO.....',
      '............hhYoO....',
      '...........OGGhh.....',
      '..........OyYYGG.....',
      '...OOO...OyYYYO......',
      '.OOyaYOOOyYYYoO......',
      '.OYYaYYYYYYYoO.......',
      'OaYYYaYYYYYYO........',
      'OYaYYaYYYYYoO........',
      '.OaYYaYoOOOO.........',
      '.OOYYoOO.............',
      '...OOO...............',
    ],
  },
  // Una copa con tapa, apoyada en la palma.
  copa: {
    x: 22,
    y: 0,
    art: [
      '.............OyYO....',
      '.............IiBI....',
      '...........IIibbBII..',
      '..........IiibbbBBBI.',
      '.........OYyyYYYYoooO',
      '.........OoYaYYbYYaoO',
      '.........OOOOOOOOOOOO',
      '..........EaeeaaaAAE.',
      '..........EaaaaYoAAE.',
      '...........EaaaaAAE..',
      '...........EEaaAAEE..',
      '.............OyoO....',
      '.............tttt....',
      '............tsssSt...',
      '............tsssSt...',
      '............tSssSt...',
      '............tsSSSt...',
      '.............tttt....',
      '...........GhOYoO....',
      '...EEE...EEOOyYYoOO..',
      '.EEeYaEEEeaaaaGG.....',
      '.EaaYaaaaaaaaAE......',
      'EYaaaYaaaaaaAE.......',
      'EaYaaYaaaaaAE........',
      '.EYaaYaAEEEE.........',
      '.EEaaAEE.............',
      '...EEE...............',
    ],
  },
  // Una espada larga, derecha: la hoja mide más de cuatro veces la empuñadura.
  espada: {
    x: 22,
    y: 0,
    art: [
      '.............I.....',
      '............IiI....',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...........IibBI...',
      '...II......IibBI...',
      '.IIiYII....IibBI...',
      '.IbbYbI....IibBI...',
      'IYbbbYbI...IibBI...',
      'IbYbbYbI...IibBI...',
      '.IYbbYbI...IibBI...',
      '.IYbbbbbI..IibBI..O',
      '..IbbbbbIyYYYYYYYoO',
      '...IbbbbbhGIttt....',
      '....IbbbbhGtsSSt...',
      '....IbbbbhGtsSSt...',
      '.....IbbbhGBttt....',
      '......IbBhGIOYO....',
      '.......II..........',
    ],
  },
  // Un garrote verde con nudos.
  basto: {
    x: 22,
    y: 1,
    art: [
      '...............LLLLLL',
      '...............LccccL',
      '..............LlLcccCL',
      '..............LccLccCL',
      '..............LccLccCL',
      '.............LllccccCL',
      '.............LclccccCL',
      '.............LclccLcCL',
      '............LLcccccLCL',
      '...........LwLcccccLCL',
      '...........LWLcLcccCL',
      '............LLccLcCCL',
      '.............LccLcCLL',
      '.............LlcccCLwL',
      '............LllccLCLL',
      '............LclccCLL.',
      '............LccccCL..',
      '............LcLcCCL..',
      '...LL.......LccLCCL..',
      '.LLlYLL.....LccLCL...',
      '.LccYcL.....LlcCCL...',
      'LYcccYcL....NNNNNN...',
      'LcYccYcL....NwWnN....',
      '.LYccYcL....NwWnN....',
      '.LYcccccL...NwWnN....',
      '..LcccccL...tttL.....',
      '...LccccchGtsSSt.....',
      '....LcccchGtsSSt.....',
      '....LcccchGtsSSt.....',
      '.....LccchGCtttL.....',
      '......LcChGLLwWL.....',
      '.......LL...LwL......',
      '............LLL......',
    ],
  },
};

/** Cambio de llaves que viste la base: cada llave pasa a la que le toca, todas a la vez. */
type Dress = Record<string, string>;
const swap = (from: string, to: string): Dress => Object.fromEntries([...from].map((k, i) => [k, to[i]]));

const DRESS: Record<PipSuit, Dress> = {
  // Paño dorado con adornos rojos, sobre un zaino de crin negra.
  oro: { ...swap('eaAE', 'yYoO'), ...swap('yYoO', 'eaAE'), ...swap('gGmM', 'WnNK'), ...swap('vVu', 'MKK') },
  // Paño rojo con adornos dorados, sobre un caballo blanco.
  copa: { ...swap('gGmM', 'hgGm'), ...swap('vVu', 'GmM') },
  // Paño celeste y capa roja, sobre un alazán de crin clara.
  espada: { ...swap('eaAE', 'ibBI'), ...swap('ibBI', 'eaAE'), ...swap('gGmM', 'wWnN'), ...swap('vVu', 'ywn') },
  // Paño verde, capa roja y pluma azul, sobre un tordillo.
  basto: { ...swap('eaAE', 'lcCL'), ...swap('ibBI', 'eaAE'), ...swap('lcCL', 'ibBI'), ...swap('gGmM', 'GmMK'), ...swap('vVu', 'gGm') },
};

const at = (s: Stamp, x: number, y: number): string | undefined => {
  const key = s.art[y - s.y]?.[x - s.x];
  return key === undefined || key === '.' ? undefined : key;
};

/** La base vestida con los colores del palo, con la cara y el emblema encima. */
function figure(suit: PipSuit): Grid {
  const map = DRESS[suit];
  const held = HELD[suit];
  const vestida = BASE.map((row) => [...row].map((key) => map[key] ?? key).join(''));
  return realzarLuz(vestida).map((row, y) =>
    [...row].map((key, x) => at(held, x, y) ?? at(FACE, x, y) ?? key).join(''),
  );
}

export const CABALLO: FigureArt = { oro: figure('oro'), copa: figure('copa'), espada: figure('espada'), basto: figure('basto') };
