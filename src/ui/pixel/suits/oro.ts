import type { Grid, SuitArt } from '../types';

// Oro. La luz viene de arriba a la izquierda: el canto de cada moneda aclara de ese lado y
// oscurece del otro, y el campo hundido hace lo contrario.

/** Un paso más claro hacia el lado de la luz y un paso más oscuro hacia el otro, dentro de cada familia de la paleta. */
const CLARO: Record<string, string> = { y: 'h', Y: 'y', o: 'Y', O: 'o', a: 'e', A: 'a', b: 'i', B: 'b', I: 'B', c: 'l', C: 'c', w: 'y', W: 'w', n: 'W' };
const OSCURO: Record<string, string> = { y: 'Y', Y: 'o', o: 'O', e: 'a', a: 'A', i: 'b', b: 'B', B: 'I', l: 'c', c: 'C', C: 'L', w: 'W', W: 'n' };

/**
 * Refuerza la luz de arriba a la izquierda sin degradados: junto al contorno, el píxel pegado por la izquierda o por arriba
 * sube un paso de tono y el pegado por la derecha o por abajo baja uno. Los demás no se tocan.
 * Los cuatro palos lo aplican a todos sus dibujos.
 */
export const iluminar = (g: Grid): Grid => {
  const en = (x: number, y: number): string => g[y]?.[x] ?? '.';
  const borde = (x: number, y: number): boolean =>
    en(x, y) !== '.' && (en(x - 1, y) === '.' || en(x + 1, y) === '.' || en(x, y - 1) === '.' || en(x, y + 1) === '.');
  return g.map((fila, y) =>
    [...fila]
      .map((k, x) => {
        if (k === '.' || borde(x, y)) return k;
        if (borde(x + 1, y) || borde(x, y + 1)) return OSCURO[k] ?? k;
        if (borde(x - 1, y) || borde(x, y - 1)) return CLARO[k] ?? k;
        return k;
      })
      .join(''),
  );
};

/** Aplica la luz a todo lo que dibuja un palo. */
export const conLuz = (arte: SuitArt): SuitArt => ({
  ...arte,
  ace: iluminar(arte.ace),
  pips: Object.fromEntries(Object.entries(arte.pips).map(([nombre, g]) => [nombre, iluminar(g)])),
});

/**
 * El as: una moneda grande de canto ondulado, con un aro de esmalte rojo, un aro de oro y un sol
 * sobre esmalte azul. Lleva una corona encima, laurel a los lados y un moño rojo abajo.
 */
const ACE = [
  '..................OO......OO......OO..................',
  '.................OeaO....OeaO....OeaO.................',
  '.................OaAO....OaAO....OaAO.................',
  '..................OO.....OyyO.....OO..................',
  '..................OyO...OyyYYO...OYO..................',
  '..................OyYO.OyyYYYoO.OYoO..................',
  '..................OyyYOyyYbBYYoOYYoO..................',
  '..................OyyYYYYYBIYYYYYooO..................',
  '..................OOOOOOOOOOOOOOOOOO..................',
  '..................OyYaAYYYbBYYYaAYoO..................',
  '..................kkkkkkkkkkkkkkkkkk..................',
  '........LL...........kyyyykkyyyyk...........LL........',
  '........llL........kkyyyyyyyyyyyykk........Lll........',
  '.......LlcL...kkkkkyyyyyYOOOOYYYYyykkkkk...LllL.......',
  '.......lccL...kyyyyyyOOOOeeeeOOOOYYYyyok...Llcc.......',
  '.......ccC....kyyyyOOeeeeeaaaaeeeOOYYYyk....ccC.......',
  '....LlLcCC...khyyOOeeeayaaaaaayaaaeOOYYYk...cCCLlL....',
  '....llcLL...khyyOeeeaaaOOOOOOOOaaaaaeOYYYk...LLllc....',
  '....lccL.kkkhyyOeeaaOOOyyyyyyyyOOOaaaaOYYYkkk.Llcc....',
  '....ccCL.kyyyyOeeaaOOyyyYYYYYYYYyOOaaaaOYYook.LccC....',
  '..LLcCC..kyyyOeeyOOyyyYYOOOOOOYYYYyOOyaaOYYoK..cCCLL..',
  '..llLCL..kyyOeeaOOyyYYOOOIIIIOOOYYYYOOaaAOYoK..LCLll..',
  '..llcL...kyyOeaaOyyYOOIIIIBBBBIIOOYYYOaaaOYYK...Lllc..',
  '..lccL..kyyOeeaOyyYOOIIBBByyBBBBBOOYYoOaaAOYoK..Llcc..',
  '..ccCL..kyyOeaOOyYOOIIBBBBYYBBBBBBOOYYOOaaOYoK..LccC..',
  '.LLCCLkkyyOeeaOyyYOIIyBBBBYYBBBByBBOYYoOaaAOYoKKLcCLL.',
  'LllLL.kyyyOeaaOyYOIIBBYBBBooBBBYBBBbOYYOaaAOYooK.LLllL',
  'Lllc..kyyyOeyOyyYOIBBBBoBOOOOBoBBBBbOYYoOyAOYooK..llcL',
  'LlccL.kyyYOeaOyYOOIBBBBBOyyyYOBBBBBBOOYoOaaOYooK.LlccL',
  '.ccCL.kyyOeeaOyYOIIBBBBOyyyYYYOBBBBBbOYoOaaAOooK.LccC.',
  '.LCCL..kyOeaaOyYOIByYYoOyyeaYYOoYYyBbOYoOaaAOoK..LcCL.',
  'LLLLL..kyOeaaOyYOIByYYoOyYaAYoOoYYyBbOYoOaaAOoK..LLLLL',
  'LllL..kyyOeaaOyYOIBBBBBOYYYYooOBBBBbbOYoOaAAOooK..LlcL',
  'LllcL.kyyYOaaOyYOOBBBBBBOYYooOBBBBBbOOYoOaAOYooK.LlccL',
  '.lcCC.kyyYOeyOyYYOIBBBBoBOOOOBoBBBBbOYooOyAOoooK.lccC.',
  '.LCCC.kyyYOeaaOYYOIBBBYBBBooBBBYBBbbOYoOaaAOoooK.ccCL.',
  '.LLLL.kkyYOeaaOyYYOBByBBBBYYBBBBybbOYooOaAAOooKK.LLLL.',
  '.LllL...kyYOaaOOYYOOBBBBBBYYBBBBbbOOYoOOaAOooK...LlcL.',
  '.LllcL..kyYOeaaOyYYOOBBBBByyBBBbbOOYooOaAAOooK..LlccL.',
  '..lccCL..kYYOaaaOYYYOObbBBBBbbbbOOYooOaaAOooK..LlccC..',
  '...cCCL..kyYOeaaOOYYYYOOObbbbOOOYYooOOaAAOooK..LccC...',
  '...LLLL..kyYYOaayOOoYYYYOOOOOOYYoooOOyAAOoooK..LLLL...',
  '...LlllL.koyYYOaaaaOOoYYYYYYYYoooOOaaAAOooooK.LllcL...',
  '...LllccLkkkYYYOaaaaOOOooooooooOOOaaAAOoooKKKLllcCL...',
  '....LccCC...kYYYOAaaaaaOOOOOOOOaaaAAAOoooK...llcCL....',
  '.....LLCL....kYYYOOAaaayaaaaaayaAAAOOoooK....LcLL.....',
  '......LlllL...koYYYOOAAAaaaaAAAAAOOooooK...LllcL......',
  '......LllccL..koooYYYOOOOAAAAOOOOooooooK..LllcCL......',
  '......LlccCCL.kkKKKooYYYYOOOOYoooooKKKKK.LllcCCL......',
  '........LLCLLL.....KKooooooooooooKK.....LLLcLL........',
  '..........LllccL.....KooooKKooooK.....LllccL..........',
  '..........LlccCCL....KKKKK..KKKKK....LllccCL..........',
  '...........LcCCLLlEEEE..........EEEElLLccCL...........',
  '..............LllEeeaaE........EaaeeEcCL..............',
  '..............LlEeaaaaaELLIILLEaaaaaeECL..............',
  '................EaaaAAaaEIbbIEaaAAaaaE................',
  '................EaaAEEAaaIbBIaaAEEAaaE................',
  '................EaaaAAaaEIBBIEaaAAaaaE................',
  '.................EAaaaAE.EIIE.EAaaaAE.................',
  '..................EEEE..EaEEaE..EEEE..................',
  '.......................EeaEEaaE.......................',
  '......................EeaAE.EaaAE.....................',
  '.....................EeaAE...EaaAE....................',
  '....................EaaAE.....EaAAE...................',
  '....................EaAE.......EAAE...................',
  '....................EE.E.......E.EE...................',
];

/** Las monedas del 2 al 9, en cuatro tamaños. Todas comparten canto, surco, campo oscuro y gema. */
const PIPS = {
  // Moneda de 30: canto ancho, surco y un sol de ocho rayos con una gema roja. Va en el 2.
  grande: [
    '............OOOOOO............',
    '.........OOOyyyyyyOOO.........',
    '.......OOyyyyyyyyyyyyOO.......',
    '......OyyyyYYYYYYYYYYYyO......',
    '....OOhyyYYYYYYYYYYYYYYYOO....',
    '....OhyyYYYOOOOOOOOYYYYYYO....',
    '...OhyyYYOOOOOooooOOOYYYYYO...',
    '..OyyyYYOOOoooyyooooOOYYYYoO..',
    '..OyyYYOOOooooyyooooooOYYYYO..',
    '.OyyYYOOOyooooYYooooyoYOYYYoO.',
    '.OyyYYOOooyooooooooyoooOYYYoO.',
    '.OyYYOOooooYoOOOOoYooooYOYYoO.',
    'OyyYYOOoooooOyyyYOoooooYOYYooO',
    'OyyYYOOooooOyyyYYYOooooYOYYooO',
    'OyyYYOoyyYoOyyeaYYOoYyyYOYYook',
    'OyyYYOoyyYoOyYaAYYOoYyyYOYYook',
    'OyyYYOoooooOYYYYYYOooooYOYYook',
    'OyyYYOooooooOYYYYOooooYYOYYook',
    '.OyYYOOooooYoOOOOoYoooYYOYYoO.',
    '.OyYYYOoooyooooooooyoYYOYYook.',
    '.OyYYYOOoyooooYYooooyYYOYYook.',
    '..OYYYYOooooooyyoooYYYOYYook..',
    '..OyYYYYOYooooyyoYYYYOYYoook..',
    '...OYYYYYOOYYYYYYYYOOYYoook...',
    '....OYYYYYYOOOOOOOOYYYoook....',
    '....OOYYYYYYYYYYYYYYYoookk....',
    '......OoYYYYYYYYYYYooook......',
    '.......OOooooooooooookk.......',
    '.........OOOooooooOkk.........',
    '............OOkkkk............',
  ],
  // Moneda de 22, con el mismo sol más chico. Va en el 3, en el 4 y en el centro del 5.
  mayor: [
    '........OOOOOO........',
    '......OOyyyyyyOO......',
    '....OOyyyYYYYYYyOO....',
    '...OyhyYYYYYYYYYYyO...',
    '..OyhYYOOOOOOOOYYYoO..',
    '..OyYYOOOoooooOOYYYO..',
    '.OyyYOOOooyyoooYOYYoO.',
    '.OyYOOOyooYYooyoOOYYO.',
    'OyyYOOooooooooooYOYYoO',
    'OyYYOooooyyyyoooYOYYoO',
    'OyYYOoyYoyeayoYyYOYYok',
    'OyYYOoyYoyaAyoYyYOYYok',
    'OyYYOooooyyyyoooYOYYok',
    'OyYYOooooooooooYYOYook',
    '.OYYOOoyooYYooyYOOYok.',
    '.OyYYOYoooyyoYYYOYook.',
    '..OYYYOOYYYYYYOOYYok..',
    '..OyYYYOOOOOOOOYYook..',
    '...OoYYYYYYYYYYoook...',
    '....OOoYYYYYYoookk....',
    '......OOooooookk......',
    '........OOkkkk........',
  ],
  // Moneda de 20, con el mismo sol más chico. Va en las puntas del 5 y en el 6.
  mediano: [
    '.......OOOOOO.......',
    '.....OOyyyyyyOO.....',
    '....OyyyYYYYYYyO....',
    '...OhyYOOOOOOYYYO...',
    '..OhyYOOOOOOOOYYYO..',
    '.OyyYOOooyyoooOYYoO.',
    '.OyYOOyooYYooyYOYYO.',
    'OyyOOooooooooooOOYoO',
    'OyYOOoooyyyyoooYOYoO',
    'OyYOOyYoyeayoYyYOYoO',
    'OyYOOyYoyaAyoYyYOYok',
    'OyYOOoooyyyyooYYOYok',
    'OyYOOoooooooooYOOook',
    '.OYYOoyooYYooyYOYok.',
    '.OyYYOYooyyYYYOYook.',
    '..OYYYOOYYYYOOYook..',
    '...OYYYOOOOOOYook...',
    '....OoYYYYYYoook....',
    '.....OOooooookk.....',
    '.......OOOkkk.......',
  ],
  // Moneda de 16: la gema con su aro y cuatro puntos de luz. Va en el 7 y en el 8.
  chico: [
    '......OOOO......',
    '....OOyyyyOO....',
    '..OOyyyYYYYyOO..',
    '..OhyYOOOOYYYO..',
    '.OyyOOooooOOYoO.',
    '.OyYOyooooyOYYO.',
    'OyyOooyyyyoYOYoO',
    'OyYOooyeayoYOYoO',
    'OyYOooyaAyoYOYok',
    'OyYOooyyyyYYOook',
    '.OYYOyoooYyOYok.',
    '.OyYOOYYYYOOook.',
    '..OYYYOOOOYook..',
    '..OOoYYYYoookk..',
    '....OOooookk....',
    '......OOkk......',
  ],
  // Moneda de 14: canto, surco y la gema con su aro. Va en el 9.
  menudo: [
    '.....OOOO.....',
    '...OOyyyyOO...',
    '..OhyyYYYYyO..',
    '.OyyOOOOOOYoO.',
    '.OyOOooooOOYO.',
    'OyyOooyyoYOYoO',
    'OyYOoyeayYOYoO',
    'OyYOoyaAyYOYok',
    'OyYOooyyYYOook',
    '.OYOOYYYYOOok.',
    '.OyYOOOOOOook.',
    '..OoYYYYoook..',
    '...OOooookk...',
    '.....OOkk.....',
  ],
};

/** Todos los grupos van centrados en el medio de la carta (36, 50), lejos de los números. */
export const ORO: SuitArt = conLuz({
  ace: ACE,
  pips: PIPS,
  arrangements: {
    // Una sobre otra.
    2: [
      { pip: 'grande', x: 21, y: 18 },
      { pip: 'grande', x: 21, y: 52 },
    ],
    // Una sola columna de monedas mayores.
    3: [
      { pip: 'mayor', x: 25, y: 15 },
      { pip: 'mayor', x: 25, y: 39 },
      { pip: 'mayor', x: 25, y: 63 },
    ],
    // Dos por dos.
    4: [
      { pip: 'mayor', x: 13, y: 25 },
      { pip: 'mayor', x: 37, y: 25 },
      { pip: 'mayor', x: 13, y: 53 },
      { pip: 'mayor', x: 37, y: 53 },
    ],
    // Cuatro medianas alrededor de una mayor.
    5: [
      { pip: 'mediano', x: 13, y: 22 },
      { pip: 'mediano', x: 39, y: 22 },
      { pip: 'mayor', x: 25, y: 39 },
      { pip: 'mediano', x: 13, y: 58 },
      { pip: 'mediano', x: 39, y: 58 },
    ],
    // Dos columnas de tres.
    6: [
      { pip: 'mediano', x: 14, y: 18 },
      { pip: 'mediano', x: 38, y: 18 },
      { pip: 'mediano', x: 14, y: 40 },
      { pip: 'mediano', x: 38, y: 40 },
      { pip: 'mediano', x: 14, y: 62 },
      { pip: 'mediano', x: 38, y: 62 },
    ],
    // Trabadas: una, dos, una, dos y una.
    7: [
      { pip: 'chico', x: 28, y: 17 },
      { pip: 'chico', x: 15, y: 30 },
      { pip: 'chico', x: 41, y: 30 },
      { pip: 'chico', x: 28, y: 42 },
      { pip: 'chico', x: 15, y: 54 },
      { pip: 'chico', x: 41, y: 54 },
      { pip: 'chico', x: 28, y: 67 },
    ],
    // Trabadas: dos, una, dos, una y dos.
    8: [
      { pip: 'chico', x: 15, y: 17 },
      { pip: 'chico', x: 41, y: 17 },
      { pip: 'chico', x: 28, y: 30 },
      { pip: 'chico', x: 15, y: 42 },
      { pip: 'chico', x: 41, y: 42 },
      { pip: 'chico', x: 28, y: 54 },
      { pip: 'chico', x: 15, y: 67 },
      { pip: 'chico', x: 41, y: 67 },
    ],
    // Tres por tres, con las filas separadas.
    9: [
      { pip: 'menudo', x: 13, y: 22 },
      { pip: 'menudo', x: 29, y: 22 },
      { pip: 'menudo', x: 45, y: 22 },
      { pip: 'menudo', x: 13, y: 43 },
      { pip: 'menudo', x: 29, y: 43 },
      { pip: 'menudo', x: 45, y: 43 },
      { pip: 'menudo', x: 13, y: 64 },
      { pip: 'menudo', x: 29, y: 64 },
      { pip: 'menudo', x: 45, y: 64 },
    ],
  },
});
