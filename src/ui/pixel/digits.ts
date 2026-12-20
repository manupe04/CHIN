import type { Grid } from './types';

const rows = (s: string) => s.trim().split(/\s+/).map((r) => r.replaceAll('#', 'K'));
/** Provisorio: estira a 11 filas los dígitos viejos de 7. Se reemplaza por los dígitos reales. */
const tall = (g: string[]) => [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6].map((y) => g[y]);

/** Los diez dígitos del número de las esquinas y de la cuenta del mazo, en tinta (`K`). */
export const INDEX_DIGITS: Grid[] = [
  `.###. #...# #...# #...# #...# #...# .###.`,
  `.#. ##. .#. .#. .#. .#. ###`,
  `.###. #...# ....# ...#. ..#.. .#... #####`,
  `####. ....# ....# .###. ....# ....# ####.`,
  `...#. ..##. .#.#. #..#. ##### ...#. ...#.`,
  `##### #.... ####. ....# ....# #...# .###.`,
  `..##. .#... #.... ####. #...# #...# .###.`,
  `##### ....# ...#. ..#.. .#... .#... .#...`,
  `.###. #...# #...# .###. #...# #...# .###.`,
  `.###. #...# #...# .#### ....# ...#. .##..`,
].map((s) => tall(rows(s)));
