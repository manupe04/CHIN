import type { RegionId } from '../../torneo/regions';

/** A Región with a Bodegón of its own: every one but Buenos Aires, whose bar is the one of Home. */
export type AwayId = Exclude<RegionId, 'buenos-aires'>;

/**
 * What a Bodegón is made of, with its native size. The art is in `src/assets/pixel/bodegones/<región>/`, written by
 * `npm run bodegones`. Everything stands on the last row of its canvas, and `banner` hangs from the first one.
 */
export const KIT = {
  /** The plaster behind everything: a tile, repeated both ways. */
  wall: { w: 48, h: 48, solid: true },
  /** The counter from its top down: a tile, repeated sideways. */
  counter: { w: 48, h: 64, solid: true },
  stool: { w: 48, h: 60 },
  /** The big thing of the cabinet, beside the Mozo. */
  centre: { w: 56, h: 72 },
  /** What hangs over the shelf, and sways. */
  banner: { w: 32, h: 48 },
  'shelf-a': { w: 26, h: 58 },
  'shelf-b': { w: 26, h: 58 },
  'shelf-c': { w: 26, h: 58 },
  /** Served on the counter. */
  bottle: { w: 26, h: 58 },
  drink: { w: 24, h: 40 },
  snack: { w: 40, h: 30 },
} satisfies Record<string, { w: number; h: number; solid?: boolean }>;
export type KitPiece = keyof typeof KIT;

/** The colours of each Bodegón, for `--wall-900`, `800`, `700` and `600`: dark, so what is written on them reads. */
export const BODEGONES: Record<AwayId, { wall: [string, string, string, string] }> = {
  'pampa-centro': { wall: ['#1f1608', '#3a2a10', '#503b17', '#6b5022'] },
  litoral: { wall: ['#0a1f14', '#143524', '#1e4a32', '#2c6343'] },
  cuyo: { wall: ['#1a1030', '#2e1d4e', '#3f2a68', '#573c8a'] },
  noroeste: { wall: ['#2a1008', '#4c2010', '#653019', '#864426'] },
  patagonia: { wall: ['#0a1628', '#152a47', '#1f3c62', '#2e5382'] },
  malvinas: { wall: ['#240814', '#42122a', '#581b39', '#77294e'] },
};

export const isAway = (region: RegionId | null | undefined): region is AwayId => !!region && region in BODEGONES;

/**
 * The colours of a Bodegón as an inline style, for everything inside. The role tokens that come from the walls go
 * too: `tokens.css` works them out at the root, so they would keep the walls of Buenos Aires.
 */
export function bodegonColours(region: RegionId | null | undefined): string | undefined {
  if (!isAway(region)) return undefined;
  const [deep, base, panel, light] = BODEGONES[region].wall;
  const tokens = {
    'wall-900': deep,
    'wall-800': base,
    'wall-joint': panel,
    'wall-700': panel,
    'wall-600': light,
    'c-room': base,
    'c-room-deep': deep,
    'c-surface': panel,
    'c-surface-hi': light,
    'c-surface-lo': deep,
    'c-plain-bg': base,
    'c-plain-dot': panel,
  };
  return Object.entries(tokens)
    .map(([name, hex]) => `--${name}:${hex}`)
    .join(';');
}
