import type { PipSuit } from '../palette';
import type { FigureArt, Grid } from '../types';
import { realzarLuz } from './sota';

/**
 * El rey: de pie y de frente, con corona, barba blanca, esclavina de armiño, túnica hasta el piso y capa.
 * Apoya el cetro con una mano y con la otra levanta el palo. La luz viene de arriba a la izquierda.
 *
 * El cuerpo se dibuja una sola vez, con la túnica en rojo, la capa en azul y los adornos en verde.
 * Cada palo cambia esos tres colores por los suyos y suma lo que el rey tiene en la mano.
 */
const CUERPO: Grid = [
  // Corona de cinco puntas con perlas, un rubí al frente y un zafiro a cada lado.
  '.....................h..............................',
  '....................OyO.............................',
  '.............h......OYO......h......................',
  '............OyO....OyYoO....OyO.....................',
  '............OYO.h..OYYoO..h.OYO.....................',
  '............OYoOyO.OYYoO.OyOYoO.....................',
  '............OYYoYoOyYYYoOYoYYoO.....................',
  '............OyYYYYYYYYYYYYYYYoO.....................',
  '............OYbYYoYYaAaYYoYYboO.....................',
  '............OYYoooooooooooooooO.....................',
  '.............OOOOOOOOOOOOOOOOO......................',
  // Cara: cejas canas, ojos como los del comodín, bigote y barba blanca hasta el pecho. A la izquierda, la cabeza del cetro.
  '.............MGGsssssssssssGmM......................',
  '............MGGGsmmmsssmmmSGmmM.....................',
  '............MGGmssKKsssKKsSmGmM.....................',
  '.....O......MGGmsshKssshKsSmGmM.....................',
  '....OyO.....MGGmssKKsssKKsSmGmM.....................',
  '...OyYoO....MGGmsssssSsssssmGmM.....................',
  '..OyYaYoO...MgGgseessStseegGmmM.....................',
  '...OYYoO....MgGgghhgStSghhgGGmM.....................',
  '....OYO.....MgGGhggmEaEmgggGGmM.....................',
  '...OyYoO....MgGgGGGGgggGGGGgGmM.....................',
  '..OyYYYoO...MgGgggggggggggggGmM.....................',
  '...OOOOO.....MgGggggGggggggGmM......................',
  '....OYo......MggGgggGgggGggGmM......................',
  // Esclavina de armiño cerrada con un broche. La barba cae por encima.
  '....OYo.....mmMgGgggGgggGgGmMmm.....................',
  '....OYo...mmhgMggGgggGggGgGmMGGmm...................',
  '....OYo.mmhgKggMgGgggGggGGmMKggGKmm.................',
  '....OYomhhggKggMggGggGgGgGmMKgggKGGm................',
  '....OYohhgggggggMgGggGgGGmMggggggGGGm...............',
  '....OYohggKgggKggMgGgGgGmMKgggKgggKGGm..............',
  '....OYogggKgggKgggMgGGGmMgKgggKgggKGGGm.............',
  '....OYoggggggggggggMMMMMgggggggggggGGGm.............',
  '...mOYogKgggKgggKgggOOOgKgggKgggKgggKGGm............',
  '...mOYogKgggKgggKggOyYoOKgggKgggKgggKGGm............',
  '...mOYoggggggggggggOYbBOggggggggggggGGGm............',
  '....OYoggggggggggggOYBoOgggggggggggGGmmE............',
  '...EOYommmmmmmmmmmmmOOOmmmmmmmmmmmmmmAAE............',
  // Pecho y mangas: la izquierda baja hasta la mano del cetro, la derecha se dobla y levanta el puño que lleva el palo.
  '...EOYoAAAAAEAAAAAAOlcCOAAAAAAEEAAAAAAAAE...........',
  '...EOYoeaaAAEeaaAaaOyYoOaaAaAAAEeaaaaaAAAE..........',
  '...EOYoeaaAAEeaaAaaOYoOOaaAaAAAEeeaaaaaAAOOO........',
  '...EOYoeaaAAEeaaAaaOlcCOaaAaAAAEeeaaAaaaOyYOtsst....',
  '..EeOYoeaAaAEeaaaAaOlcCOaaAaAAAEeeaaAaaaOYltsssSt...',
  '..EeOYoeaAaAEeaaaAaOlcCOaaAaAAAEeaaaAaaaOYctSSSSt...',
  '..EeOYoeaAaAEeaaaAaOlcCOaaAaAAAEeaaaAaaAOYcLtttt....',
  '..EeOYoeaAaAEeaaaAaOyYoOaaAaaAAEeaaaAAaAOYCL........',
  '..EeOYoeaAaAEaaaaAaOYoOOaaAaaAAEbEeaaaAAOoOO........',
  '..EeOYoeaAaAEaaaaAOOOOOOOaAaaAAEbEeaaaAAAOO.........',
  // Cinturón con tachas y hebilla.
  '..EeOYoeaAAELLLLLLOyYYYoOLLLLLLLbbEeaaaAAAE.........',
  '..LlOYocCCCLlyccycOYibBoOcyccyccbbEeaaaAAAE.........',
  '..OyOYoyYYoOcoccocOYbBIoOcoCCoCCbbEeaaAAAE..........',
  '..IOOYoOOOOLLLLLLLOYoooOOLLLLLLLbbbEeaAAAE..........',
  // Túnica en pliegues, con la banda bordada al medio y la capa que cae por detrás a los dos lados.
  '..ItsssStbEAAAAAAAAOOOOOAAAAAAAEbbbEEaAAE...........',
  '..tsssSStbEeaAAaaaAOlcCOaaaAaaAAEbbbbEEE............',
  '..tSSSSStbEeaaAeaaAOlcCOeaaAeaAAEbbbbBBI............',
  '..tsssSStbEeaaAeaaAOlcCOeaaAeaAAEbbbbBBI............',
  '..ItttttbbEeaaAeaaAOlcCOeaaAeaAAEbbbbBBI............',
  '.IiBOYobbEeeaaAeaaAOyYoOeaaAeaAAEbbbbBBI............',
  '.IiBOYobbEeeaaAeaaAOYoOOeaAAeaAAEbbbbBBI............',
  '.IiBOYobbEeeaaAAeaAOlcCOeaAAeaAAEbbbbBBI............',
  '.IiBOYobbEeeaaAAeaAOlcCOeaAAeaaAAEbbbBBI............',
  '.IiBOYobEeeaaaAAeaAOlcCOeaAEeaaAAEbbbBBI............',
  '.IiBOYobEeeaaaAAeaAOlcCOeaAEeaaAAEbbiBBI............',
  '.IiBOYobEeeaaaAEeaAOyYoOeaAEeaaAAEbbiBBI............',
  '.IiBOYobEeaaaAAEeaAOYoOOeaAEeaAAAEbbiBBI............',
  '.IiBOYobEeaaaAAEeaAOlcCOaaAEeaAAAEbbiBBI............',
  '.IiBOYobEeaaaAAEeaAOlcCOaaAEeaAEAEbbbBBI............',
  '.IiBOYobEeaaaAAEeaAOlcCOaaAEeaAEAEbbbBBI............',
  '.IiBOYoEeaAaaAAEeaAOlcCOaaAAEeaAEAEbbBBI............',
  '.IiBOYoEeaAaaAAEeaAOyYoOaaAAEeaAEAEbbBBI............',
  '.IiBOYoEeaAAaAAEeaAOYoOOaaAAEeaAEAEbbBBI............',
  '.IiBOYoEaaAAaAAEeaAOlcCOaaAAEaaAEAEbbBBI............',
  // Ruedo bordado, zapatos y sombra en el piso.
  '.IiBOYoOOOOOOOOOOOOOOOOOOOOOOOOOOOObbBBI............',
  '.IiBOYoOYyYYyYYyYYyYYyYYyYYyYYyYYyObbBBI............',
  '.IiBOYoOOOOOOOOOOOOOOOOOOOOOOOOOOOObbBBI............',
  '.IiBOYoLlcccccccccccccccccccccccCCLbiBBI............',
  '.IiBOYollyYccyYccyYccccccyYccyYcCCCLiBBI............',
  '.IIIOYollYoccYoccYoccccccYoccYocCCCLIIII............',
  '.IoYOYollccccIIIIccccccccIIIIcccCCCLoYoI............',
  '.IIIOYoLLLLLIibbBILLLLLLIibbBILLLLLLIIII............',
  '....OYo....IIIIIII......IIIIIII.....................',
  '..ffffffffffffffffffffffffffffffffff................',
  'fffffffffffffffffffffffffffffffffffffff.............',
  '....fffffffffffffffffffffffffffffffff...............',
];

/** Filas de la corona y la cara: no cambian de color con el palo. */
const FILAS_CABEZA = 23;

/** Moneda de oro, tomada desde abajo con la punta de los dedos. */
const MONEDA: Grid = [
  '.....OOOO.....',
  '...OOyyyyOO...',
  '..OhyyYYYYyO..',
  '.OyyYOOOOYYoO.',
  '.OyYOoyyoOYYO.',
  'OyyOoyYYyoOYoO',
  'OyYOyYeaYyOYoO',
  'OyYOyYaAYoOYoO',
  'OyYOoyYYooOYok',
  '.OYYOoooOOYoO.',
  '.OyYYOOOOYYoO.',
  '..OoYYYYYYoO..',
  '...OOoooOOk...',
  '....tsOOst....',
  '....tsssSt....',
];

/** Copa con tapa: se ve la tapa azul, la banda dorada y el cuenco rojo; el tallo queda dentro del puño y el pie asoma debajo. */
const COPA: Grid = [
  '.....OO.....',
  '....OyYO....',
  '.....OO.....',
  '....IiBI....',
  '..IIibbBII..',
  '.IiibbbBBBI.',
  'OYyyYYYYoooO',
  'OoYaYYbYYaoO',
  'OOOOOOOOOOOO',
  '.EaeeaaaAAE.',
  '.EaheaaaAAE.',
  '.EaeaayoAAE.',
  '.EaaaaYoAAE.',
  '.EaaaaaaAAE.',
  '..EaaaaAAE..',
  '..EEaaAAEE..',
  '....OyoO....',
  '....OYoO....',
  '............',
  '............',
  '............',
  '............',
  '....OYoO....',
  '..OOyYYoOO..',
  '.OOOOOOOOOO.',
];

/** Espada larga con la punta hacia arriba: la hoja mide más de cuatro veces la empuñadura, que el puño tapa a medias. */
const ESPADA: Grid = [
  '....BI....',
  '....BI....',
  '...BiBI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  '...BibI...',
  'OO.BibI.OO',
  'OyYYYYYYoO',
  '.OOOooOOO.',
  '..........',
  '..........',
  '..........',
  '..........',
  '...OyYO...',
  '...OYoO...',
  '....OO....',
];

/** Garrote verde con nudos y ramas cortadas, la parte gruesa hacia arriba y el mango forrado en cuero. */
const GARROTE: Grid = [
  '...LLLLL....',
  '.LLlllccLL..',
  'LllllcccCCL.',
  'LlllccccCCL.',
  'LlllcLLcCCCL',
  'LlllcLccCCCL',
  'LllcccccCCCL',
  '.LllcccCCCLL',
  'nLllcccCCCL.',
  'wnllccLCCCL.',
  'nnllccLcCCL.',
  '.LllcccCCCL.',
  '.LllcccCCL..',
  '.LlllccCCL..',
  '..LllccCCLnn',
  '..LllcLCCwwn',
  '..LllcLcCnn.',
  '..LllccCCL..',
  '..LllccCCL..',
  '...LlccCCL..',
  '...LlccCL...',
  '...LlccCL...',
  '.nnLlccCL...',
  '.nwwlLcCL...',
  '..nnlccCL...',
  '...LlccCL...',
  '....LlcCL...',
  '....LlcCL...',
  '....LlcCL...',
  '....LlcCL...',
  '....LlcCL...',
  '....LlcCL...',
  '....LlcCL...',
  '....NwWnN...',
  '....NwWnN...',
  '............',
  '........N...',
  '........N...',
  '............',
  '....NwWnN...',
  '....NnnNN...',
  '.....NNN....',
];

/** Dónde va la esquina de arriba a la izquierda de cada emblema dentro del cuerpo. */
const EMBLEMAS: Record<PipSuit, { grid: Grid; x: number; y: number }> = {
  oro: { grid: MONEDA, x: 40, y: 26 },
  copa: { grid: COPA, x: 40, y: 22 },
  espada: { grid: ESPADA, x: 41, y: 0 },
  basto: { grid: GARROTE, x: 40, y: 5 },
};

const rampa = (de: string, a: string): Record<string, string> => Object.fromEntries([...de].map((k, i) => [k, a[i]]));
const TUNICA = 'eaAE';
const CAPA = 'ibBI';
const ADORNO = 'lcCL';

/** Colores de cada palo: el principal en la túnica, los secundarios en la capa y en los adornos. */
const COLORES: Record<PipSuit, Record<string, string>> = {
  oro: { ...rampa(TUNICA, 'yYoO'), ...rampa(CAPA, 'eaAE'), ...rampa(ADORNO, 'ibBI') },
  copa: { ...rampa(TUNICA, 'eaAE'), ...rampa(CAPA, 'ibBI'), ...rampa(ADORNO, 'vVuu') },
  espada: { ...rampa(TUNICA, 'ibBI'), ...rampa(CAPA, 'eaAE'), ...rampa(ADORNO, 'vVuu') },
  basto: { ...rampa(TUNICA, 'lcCL'), ...rampa(CAPA, 'wWnN'), ...rampa(ADORNO, 'eaAE') },
};

/** Columnas vacías a cada lado del cuerpo: la moneda del oro se aparta de él y pide cuatro más, y así la figura queda donde estaba. */
const MARGEN = 2;

/** Viste el cuerpo con los colores del palo, sin tocar la cabeza, y refuerza la luz de la izquierda. */
const vestir = (colores: Record<string, string>): string[][] =>
  realzarLuz(
    CUERPO.map((fila, y) => [...fila].map((k) => (y < FILAS_CABEZA ? k : (colores[k] ?? k))).join('')),
    (y) => y < FILAS_CABEZA,
  ).map((fila) => [...'.'.repeat(MARGEN), ...fila, ...'.'.repeat(MARGEN)]);

/** Pone el emblema encima; sus píxeles vacíos dejan ver el cuerpo. */
function conEmblema(suit: PipSuit): Grid {
  const filas = vestir(COLORES[suit]);
  const { grid, x, y } = EMBLEMAS[suit];
  grid.forEach((fila, j) =>
    [...fila].forEach((k, i) => {
      if (k !== '.') filas[y + j][MARGEN + x + i] = k;
    }),
  );
  return filas.map((fila) => fila.join(''));
}

export const REY: FigureArt = {
  oro: conEmblema('oro'),
  copa: conEmblema('copa'),
  espada: conEmblema('espada'),
  basto: conEmblema('basto'),
};
