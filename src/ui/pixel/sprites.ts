import { EXTRA_COLOURS, GRIDS } from './deck';
import { PALETTE, type Palette } from './palette';
import type { Grid } from './types';

export type SpriteGroup = 'as' | 'palo' | 'figura' | 'comodin' | 'indice' | 'cara' | 'dorso';

export interface Sprite {
  /** Id del `<g>` que se reutiliza con `<use>`. */
  id: string;
  /** Nombre para mostrar en la galería. */
  name: string;
  group: SpriteGroup;
  grid: Grid;
  palette: Palette;
}

const FIGURE_NAMES: Record<string, string> = { 10: 'Sota', 11: 'Caballo', 12: 'Rey' };

/** Nombre y grupo de un dibujo, según su id. */
function describe(id: string): Pick<Sprite, 'name' | 'group'> {
  const [, kind, a, b] = id.split('-');
  if (kind === 'fig') return { name: `${FIGURE_NAMES[a]} de ${b}`, group: 'figura' };
  if (kind === 'di') return { name: `Número ${a}`, group: 'indice' };
  if (kind === 'frame') return { name: `Cara de ${a}`, group: 'cara' };
  if (kind === 'back') return { name: `Dorso ${a}`, group: 'dorso' };
  if (kind === 'ornament') return { name: `Adorno del dorso ${a}`, group: 'dorso' };
  if (kind === 'comodin') return { name: 'Comodín', group: 'comodin' };
  if (a === 'ace') return { name: `As de ${kind}`, group: 'as' };
  return { name: `${kind} (${b})`, group: 'palo' };
}

const palette: Palette = { ...PALETTE, ...EXTRA_COLOURS };

/** Todos los dibujos de las cartas, con su paleta. */
export const SPRITES: Sprite[] = Object.entries(GRIDS).map(([id, grid]) => ({ id, ...describe(id), grid, palette }));

const byId = new Map(SPRITES.map((s) => [s.id, s]));

export const spriteById = (id: string): Sprite | undefined => byId.get(id);
