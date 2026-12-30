import type { AwayId, KitPiece } from './bodegones';

const found = import.meta.glob('../../assets/pixel/bodegones/*/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

/** The drawing of a piece of a Bodegón, as a URL. */
export const kitArt = (region: AwayId, piece: KitPiece): string => found[`../../assets/pixel/bodegones/${region}/${piece}.png`];
