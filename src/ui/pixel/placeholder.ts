import { PIP_FIELD } from './fields';
import { PIP_VALUES, type Grid, type PipPlacement, type PipValue, type SuitArt } from './types';

/** Dibujos provisorios: un bloque liso. Cada archivo de arte los reemplaza por el dibujo real. */
export const block = (w: number, h: number, key: string): Grid =>
  Array.from({ length: h }, (_, y) => (y === 0 || y === h - 1 ? 'K'.repeat(w) : `K${key.repeat(w - 2)}K`));

export function placeholderSuit(key: string): SuitArt {
  const pip = block(10, 14, key);
  const arrangements = {} as Record<PipValue, PipPlacement[]>;
  for (const v of PIP_VALUES)
    arrangements[v] = Array.from({ length: v }, (_, i) => ({
      pip: 'a',
      x: PIP_FIELD.x + 4 + (i % 3) * 14,
      y: PIP_FIELD.y + 4 + Math.floor(i / 3) * 22,
    }));
  return { ace: block(30, 50, key), pips: { a: pip }, arrangements };
}
