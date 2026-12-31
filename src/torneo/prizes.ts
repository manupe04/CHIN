import type { Patch, PrizeBackdrop, PrizeHat } from '../avatar/avatar';
import type { GameBack } from '../lib/storage';
import type { RegionId } from './regions';

/** What winning a Región gives. */
export interface Prize {
  /** For the Avatar. */
  hat: PrizeHat;
  /** The landscape to put behind the Avatar. */
  bg: PrizeBackdrop;
  /** Shown when it is won, and a band of its colour on the Campera de La Vuelta. */
  patch: Patch;
  /** The Dorso of the cards. */
  back: GameBack;
  /** The picture that hangs in the Bodegón: a file of `src/assets/pixel/scenery/wall/`. */
  wall: string;
}

export const PRIZES: Record<RegionId, Prize> = {
  'buenos-aires': { hat: 'funyi', bg: 'obelisco', patch: 'obelisco', back: 'verde', wall: 'frame-obelisco' },
  'pampa-centro': { hat: 'chambergo', bg: 'molino', patch: 'molino', back: 'mostaza', wall: 'frame-molino' },
  litoral: { hat: 'comparsa', bg: 'cataratas', patch: 'yacare', back: 'turquesa', wall: 'frame-cataratas' },
  cuyo: { hat: 'vendimia', bg: 'aconcagua', patch: 'racimo', back: 'violeta', wall: 'frame-aconcagua' },
  noroeste: { hat: 'norteno', bg: 'cerro', patch: 'cardon', back: 'terracota', wall: 'frame-cerro' },
  patagonia: { hat: 'corderito', bg: 'faro', patch: 'ballena', back: 'azul', wall: 'frame-faro' },
  malvinas: { hat: 'bombin', bg: 'islas', patch: 'pinguino', back: 'celeste', wall: 'frame-islas' },
};
