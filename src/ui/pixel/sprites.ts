import { BACK_COLOURS, PALETTE, PIP_SUITS, paletteFor, type Palette } from './palette';
import { INDEX_DIGITS } from './digits';
import { SUITS } from './suits';
import { FIGURES } from './figures';
import { JESTER } from './comodin';
import { frameGrid } from './frame';
import { BACK_GRID, ORNAMENT } from './back';
import { FIGURE_RANKS, type Grid } from './types';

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

const FIGURE_NAMES = { 10: 'Sota', 11: 'Caballo', 12: 'Rey' } as const;

/** Todos los dibujos de las cartas, con la paleta que les toca. */
export const SPRITES: Sprite[] = [
  ...PIP_SUITS.flatMap((s): Sprite[] => [
    { id: `px-${s}-ace`, name: `As de ${s}`, group: 'as', grid: SUITS[s].ace, palette: PALETTE },
    ...Object.entries(SUITS[s].pips).map(([name, grid]): Sprite => ({ id: `px-${s}-pip-${name}`, name: `${s} (${name})`, group: 'palo', grid, palette: PALETTE })),
  ]),
  ...FIGURE_RANKS.flatMap((v) =>
    PIP_SUITS.map((s): Sprite => ({ id: `px-fig-${v}-${s}`, name: `${FIGURE_NAMES[v]} de ${s}`, group: 'figura', grid: FIGURES[v][s], palette: PALETTE })),
  ),
  { id: 'px-comodin', name: 'Comodín', group: 'comodin', grid: JESTER, palette: PALETTE },
  ...INDEX_DIGITS.map((g, d): Sprite => ({ id: `px-di-${d}`, name: `Número ${d}`, group: 'indice', grid: g, palette: PALETTE })),
  ...([...PIP_SUITS, 'comodin'] as const).map(
    (s): Sprite => ({ id: `px-frame-${s}`, name: `Cara de ${s}`, group: 'cara', grid: frameGrid(s), palette: PALETTE }),
  ),
  ...BACK_COLOURS.map((c): Sprite => ({ id: `px-back-${c}`, name: `Dorso ${c}`, group: 'dorso', grid: BACK_GRID, palette: paletteFor({ back: c }) })),
  { id: 'px-ornament', name: 'Adorno del dorso', group: 'dorso', grid: ORNAMENT, palette: PALETTE },
];

const byId = new Map(SPRITES.map((s) => [s.id, s]));

export const spriteById = (id: string): Sprite | undefined => byId.get(id);
