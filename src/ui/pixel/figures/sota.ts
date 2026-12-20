import type { PipSuit } from '../palette';
import type { FigureArt, Grid } from '../types';

/**
 * La sota: un paje joven de pie, de cuerpo entero, con gorra de pluma, jubón corto con cinturón y
 * calzas. Una mano va a la cadera y la otra sostiene el palo. La luz viene de arriba a la izquierda.
 * El cuerpo es uno solo, dibujado con el traje del oro; cada palo cambia los colores y lo que lleva en la mano.
 */
const PAJE: Grid = [
  '..............................................',
  '..............................................',
  // Pluma y gorra.
  '...........LLL................................',
  '..........LlccL...............................',
  '.........LllcCL...............................',
  '.........LlclCL...............................',
  '.........LllcCL...............................',
  '.........LlcCCL..IIIIII.......................',
  '..........LlcCLIIibbbbBII.....................',
  '..........LlCcLiibbbbbbbBBI...................',
  '...........LcCLibbbbbbbbBBBI..................',
  '...........LlCLbbbbbbbBBBBBBI.................',
  '............LCLbbbbBBBBBBBBII.................',
  '............LLIBBBBBBBBBIIII..................',
  '............OyyYYYYYYYYoO.....................',
  '............OYaYoYYYoYaYO.....................',
  // Melena, cara y cuello.
  '.............NnWwWwwWWnN......................',
  '............NnWwwwwwwwWnN.....................',
  '...........NnWwsswssswsWnN....................',
  '...........NWwssssssssSWnN....................',
  '...........NWwskkssskkSWnN....................',
  '...........NWwshKssshKSWnN....................',
  '...........NWwsKKsssKKSWnN....................',
  '...........NWweesstsseeWnN....................',
  '...........NWWsssEEEssSWnN....................',
  '...........NnWtssssssStWnN....................',
  '............NnWtsssSStWnN........tttt.........',
  '.............NNNtSSStNNN........tsssSt........',
  '................tsSSt...........tsssSt........',
  // Gola, jubón y brazos.
  '........OOOOmhhghhhghhhgmOOOO...tSssSt........',
  '......OyyYYmgGhgGhgGhgGhGmYYYoO.tsSSSt........',
  '.....OyyYYYommGmmGmmGmmGmyYYYYoO.tttt.........',
  '....OyyYYYoOyBYYYYOYYYYBoOYYYYoOIibBI.........',
  '...OyyYaYYoOybBYYYhYYYBooOYYaYoOEeaAE.........',
  '..OyyYYaYYoOyYbBYYOYYBYooOYYaYoEeaAE..........',
  '..OyYaYAYoOOyYYbBYOYBYYooOYYAYoEeaAE..........',
  '.OyYYaYYYoOOyYYYbBhBYYYooOYaYoEeaAE...........',
  '.OyYYAYYoO.OyYYYYYOYYYYooOYaYoEeaAE...........',
  '.OYYYYYoO..OyYYYYYOYYYYooOYAoEeaAE............',
  '.OoYYYoO...OyYYYYYhYYYYooOYYYoEEEO............',
  '.EOooOOE...OyYYYYYOYYYYooOOYYYooO.............',
  '..EeOOaaE..OyYYYYYOYYYYooO.OOOOO..............',
  '...EeaaaaE.OyYYYYYhYYYYooO....................',
  '....EEaAaaEOoooooooooooooO....................',
  '......EEtssstNNNNMMMMNNNNN....................',
  '........tsSStnnnnMghMnnnNN....................',
  '.........tttNNNNNMMMMNNNNN....................',
  // Faldón.
  '...........OyYoyYYoyYYNNNO....................',
  '..........OyYYoyYYoyYNWnnNO...................',
  '..........OyYYoyYYoyYNWnnNO...................',
  '..........OyYYoyYYoyYNnmnNO...................',
  '.........OyYYYoyYYYoyYNNNyoO..................',
  '.........OYYYYoYYYYoYYYYoYoO..................',
  '.........IIIIIIIIIIIIIIIIIII..................',
  '........IibhbbbhbbbhbbbhbBBBI.................',
  '........IIIIIIIIIIIIIIIIIIIII.................',
  // Calzas y zapatos.
  '...........EAAAAAE.EAAAAAE....................',
  '...........EeaaaAE.EeaaaAE....................',
  '...........EeaaaAE.EeaaaAE....................',
  '...........EeaaaAE.EeaaaAE....................',
  '...........EeaaaAE.EeaaaAE....................',
  '...........EeeaaAE.EeeaaAE....................',
  '...........EeaaaAE.EeaaaAE....................',
  '...........EaaaaAE.EeaaaAAE...................',
  '............EeaaAE..EeaaAE....................',
  '............EeaaAE..EeaaAE....................',
  '............EeaaAE..EeaaAE....................',
  '............EeaaAE..EeaaAE....................',
  '............EeaAE....EeaAE....................',
  '............EeaAE....EeaAE....................',
  '............EeaAE....EeaAE....................',
  '............EaaAE....EaaAE....................',
  '...........NwwwwwN..NwwwwwN...................',
  '...........NWnnnnN..NWnnnnN...................',
  '.........NNNWnnnnN..NWnnnnNNN.................',
  '......NNNWWnnnnnnN..NWnnnnnnWnNN..............',
  '....NNWnnnnnnnnnnN..NnnnnnnnnnnnNN............',
  '....NNNNNNNNNNNNNN..NNNNNNNNNNNNNN............',
  // Sombra en el piso.
  '..fffffffffffffffffffffffffffffffff...........',
  '......fffffffffffffffffffffffff...............',
];

/** Moneda de oro con sol y gema, apoyada sobre el puño. */
const MONEDA: Grid = [
  '......OOOOO......',
  '....OOyyyyyOO....',
  '..OOyyYYYYYYoOO..',
  '.OyyYYYYYYYYYYoO.',
  '.OyYYOOOOOOOYYoO.',
  'OyYYOyyYYYYoOYYoO',
  'OyYOyYYYoYYYoOYoO',
  'OyYOyYYoaoYYoOYoO',
  'OyYOYYoaAaoYoOYoO',
  'OyYOYYYoaoYYoOYoO',
  'OyYOYYYYoYYooOYoO',
  'OyYYOYYYYYooOYooO',
  '.OYYYOOOOOOOYYoO.',
  '.OoYYYYYYYYYYooO.',
  '..OOoYYYYYYooOO..',
  '....OOoooooOO....',
  '......OOOOO......',
];

/** Copa roja con tapa azul, parada sobre el puño. */
const COPA: Grid = [
  '........O........',
  '.......OyO.......',
  '.......OYO.......',
  '......IIbII......',
  '....IIibbbBII....',
  '...IiibbbbbBBI...',
  '..IiibbbbbbbBBI..',
  '.IiibbbbbbbbBBBI.',
  'OyyyyYYYYYYYYoooO',
  'OYoYYaYYoYYaYYoYO',
  'OOOOOOOOOOOOOOOOO',
  '.EaeeaaaaaaaAAAE.',
  '.EaheaaaaaaaAAAE.',
  '.EaeaaayYYaaAAAE.',
  '.EaaaaaYhoaaAAAE.',
  '.EaaaaaYooaaAAAE.',
  '..EaaaaaaaaaAAE..',
  '...EaaaaaaaAAE...',
  '....EEaaaAAEE....',
  '......OyYoO......',
  '......OyYoO......',
  '.....OyYYYoO.....',
  '....IiibbbBBI....',
  '...OOOOOOOOOOO...',
];

/** Espada larga con la punta hacia abajo: el puño tapa la empuñadura y la hoja llega al piso. */
const ESPADA: Grid = [
  '....OyYO....',
  '....OYoO....',
  '....EeaE....',
  '....EaAE....',
  '....EeaE....',
  '....EaAE....',
  '....EeaE....',
  '....EaAE....',
  'OyYYYYYYYYoO',
  'Oo..OooO..oO',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '....BibI....',
  '.....BI.....',
  '.....BI.....',
];

/** Garrote verde con nudos, sostenido derecho por el mango. */
const BASTO: Grid = [
  '......LLLL.....',
  '....LLlccCLL...',
  '...LllccCCCCL..',
  '..LlllccCCCCCL.',
  '..LlllcCcCCCCL.',
  '.LllllccCCCCCLn',
  '.LlllcccCCCCLwn',
  '.LlcllccCCCCLn.',
  '.LlcllLLCCCCL..',
  'nnLlllccCCCCL..',
  'nwLlllccCCCL...',
  '.nLcllcCcCCL...',
  '..LlllccLCCL...',
  '..LlllccLCCL...',
  '...LllccCCL....',
  '...LllcCCCLnn..',
  '...LllccCCLwn..',
  '....LlccCLn....',
  '....LllcCL.....',
  '....LlcCCL.....',
  '....LllcCL.....',
  '....LlccCL.....',
  '.....LlcCL.....',
  '.....LlcCL.....',
  '.....LlcL......',
  '.....LlcL......',
  '.....LlcL......',
  '.....LlcL......',
  '.....LlcL......',
];

/**
 * Lo que lleva en la mano: el dibujo y dónde va su esquina de arriba a la izquierda dentro del paje.
 * Va por detrás del cuerpo; desde la fila `delante` del dibujo, si está, pasa por delante.
 */
interface EnMano {
  grid: Grid;
  x: number;
  y: number;
  delante?: number;
}

const EN_MANO: Record<PipSuit, EnMano> = {
  oro: { grid: MONEDA, x: 29, y: 10 },
  copa: { grid: COPA, x: 29, y: 3 },
  espada: { grid: ESPADA, x: 29, y: 24, delante: 8 },
  basto: { grid: BASTO, x: 29, y: 1 },
};

const ORO = 'yYoO';
const ROJO = 'eaAE';
const AZUL = 'ibBI';
const VERDE = 'lcCL';

/** El paje viste oro en el jubón, rojo en mangas y calzas, azul en la gorra y verde en la pluma. Cada palo reparte de nuevo esas cuatro familias. */
const TRAJE: Record<PipSuit, [string, string, string, string]> = {
  oro: [ORO, ROJO, AZUL, VERDE],
  copa: [ROJO, AZUL, ORO, VERDE],
  espada: [AZUL, ROJO, ORO, VERDE],
  basto: [VERDE, ORO, ROJO, AZUL],
};

/** Filas de la cara: el rubor y la boca usan rojos que no son del traje, así que no se cambian. */
const CARA = { desde: 16, hasta: 28 };

/** Cambia los colores del traje, tono por tono, y deja igual la piel, el pelo y el cuero. */
function vestir(paje: Grid, traje: readonly string[]): Grid {
  const desde = TRAJE.oro.join('');
  const hasta = traje.join('');
  return paje.map((fila, j) => (j >= CARA.desde && j <= CARA.hasta ? fila : [...fila].map((k) => hasta[desde.indexOf(k)] ?? k).join('')));
}

/** Pone en la mano del paje lo que lleva. El puño siempre queda adelante. */
function empunar(paje: Grid, { grid, x, y, delante = grid.length }: EnMano): Grid {
  return paje.map((fila, j) =>
    [...fila]
      .map((k, i) => {
        const e = grid[j - y]?.[i - x] ?? '.';
        return e !== '.' && (k === '.' || j - y >= delante) ? e : k;
      })
      .join(''),
  );
}

const sota = (palo: PipSuit): Grid => empunar(vestir(PAJE, TRAJE[palo]), EN_MANO[palo]);

export const SOTA: FigureArt = { oro: sota('oro'), copa: sota('copa'), espada: sota('espada'), basto: sota('basto') };
