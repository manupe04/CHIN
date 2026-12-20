import { BACK_COLOURS, BASE, PIP_SUITS, paletteFor, type Palette } from './palette';
import { BIG_DIGITS, DIGIT_SETS, INDEX_DIGITS } from './digits';
import { SUIT_ART, SUIT_SMALL } from './suits';
import { HEADPIECES } from './headpieces';
import { JESTER, STAR_SMALL } from './comodin';
import { frameGrid } from './frame';
import { BACK_GRID, ORNAMENT } from './back';

export type SpriteGroup = 'palo' | 'palo-chico' | 'figura' | 'comodin' | 'numero' | 'indice' | 'cara' | 'dorso';

export interface Sprite {
  /** Id del `<g>` que se reutiliza con `<use>`. */
  id: string;
  /** Nombre para mostrar en la galería. */
  name: string;
  group: SpriteGroup;
  grid: readonly string[];
  palette: Palette;
}

const HEAD_NAMES = { 10: 'Casco', 11: 'Boina', 12: 'Corona' } as const;

/** Todos los dibujos de las cartas, con la paleta que les toca. */
export const SPRITES: Sprite[] = [
  ...PIP_SUITS.flatMap((s): Sprite[] => [
    { id: `px-${s}`, name: s, group: 'palo', grid: SUIT_ART[s], palette: paletteFor({ suit: s }) },
    { id: `px-${s}-sm`, name: `${s} chico`, group: 'palo-chico', grid: SUIT_SMALL[s], palette: paletteFor({ suit: s }) },
  ]),
  ...PIP_SUITS.flatMap((s) =>
    ([10, 11, 12] as const).map(
      (v): Sprite => ({ id: `px-head-${v}-${s}`, name: `${HEAD_NAMES[v]} de ${s}`, group: 'figura', grid: HEADPIECES[v], palette: paletteFor({ suit: s }) }),
    ),
  ),
  { id: 'px-comodin', name: 'Gorro del comodín', group: 'comodin', grid: JESTER, palette: BASE },
  { id: 'px-star-sm', name: 'Estrella chica', group: 'comodin', grid: STAR_SMALL, palette: BASE },
  ...INDEX_DIGITS.map((g, d): Sprite => ({ id: `px-di-${d}`, name: `Índice ${d}`, group: 'indice', grid: g, palette: BASE })),
  ...DIGIT_SETS.flatMap((n) =>
    BIG_DIGITS[n].map((g, d): Sprite => ({ id: `px-d${n}-${d}`, name: `${d} de ${g.length} px`, group: 'numero', grid: g, palette: BASE })),
  ),
  ...([...PIP_SUITS, 'comodin'] as const).map(
    (s): Sprite => ({ id: `px-frame-${s}`, name: `Cara de ${s}`, group: 'cara', grid: frameGrid(s), palette: BASE }),
  ),
  ...BACK_COLOURS.map((c): Sprite => ({ id: `px-back-${c}`, name: `Dorso ${c}`, group: 'dorso', grid: BACK_GRID, palette: paletteFor({ back: c }) })),
  { id: 'px-ornament', name: 'Adorno del medallón', group: 'dorso', grid: ORNAMENT, palette: BASE },
];

const byId = new Map(SPRITES.map((s) => [s.id, s]));

export const spriteById = (id: string): Sprite | undefined => byId.get(id);
