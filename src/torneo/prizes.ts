import type { PrizeHat } from '../avatar/avatar';
import type { GameBack } from '../lib/storage';
import type { RegionId } from './regions';

/** What winning a Región gives. */
export interface Prize {
  /** For the Avatar. */
  hat: PrizeHat;
  /** The Dorso of the cards. */
  back: GameBack;
  /** The picture that hangs in the Bodegón: a file of `src/assets/pixel/scenery/wall/`. */
  wall: string;
}

export const PRIZES: Record<RegionId, Prize> = {
  'buenos-aires': { hat: 'funyi', back: 'verde', wall: 'frame-obelisco' },
  'pampa-centro': { hat: 'chambergo', back: 'mostaza', wall: 'frame-molino' },
  litoral: { hat: 'comparsa', back: 'turquesa', wall: 'frame-cataratas' },
  cuyo: { hat: 'vendimia', back: 'violeta', wall: 'frame-aconcagua' },
  noroeste: { hat: 'norteno', back: 'terracota', wall: 'frame-cerro' },
  patagonia: { hat: 'corderito', back: 'azul', wall: 'frame-faro' },
  malvinas: { hat: 'bombin', back: 'celeste', wall: 'frame-islas' },
};
