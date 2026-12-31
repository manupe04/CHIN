import { BUENOS_AIRES, CUYO, LITORAL, MALVINAS, NOROESTE, PAMPA_CENTRO, PATAGONIA, type Cast, type RivalId, type RivalProfile } from '../bot/rivals';
import type { Options } from '../engine/types';

export type RegionId = 'buenos-aires' | 'pampa-centro' | 'litoral' | 'cuyo' | 'noroeste' | 'patagonia' | 'malvinas';

/** What a Región needs to be played. */
export interface RegionPlay extends Cast {
  /** Every Partida of the Torneo is played with these. */
  options: Options;
}

export interface Region {
  id: RegionId;
  play: RegionPlay;
}

/** Every Región is played alike for now: 1 Baraja, Reposición automática and Power ups. */
const OPTIONS: Options = { powerUps: true, refill: 'auto', decks: 1 };
const region = (id: RegionId, cast: Cast): Region => ({ id, play: { ...cast, options: OPTIONS } });

/** The Regiones in the order La Vuelta goes through them. */
export const REGIONS: Region[] = [
  region('buenos-aires', BUENOS_AIRES),
  region('pampa-centro', PAMPA_CENTRO),
  region('litoral', LITORAL),
  region('cuyo', CUYO),
  region('noroeste', NOROESTE),
  region('patagonia', PATAGONIA),
  region('malvinas', MALVINAS),
];

export const regionOf = (id: RegionId): Region => REGIONS.find((r) => r.id === id)!;

/** The Rivales of a Región: those of the Tabla in the order they are played, and the Campeón last. */
export function rivalsOf(id: RegionId): RivalProfile[] {
  const { table, champion } = regionOf(id).play;
  return [...table, champion];
}

/** The Región a Rival belongs to. */
export const homeOf = (rival: RivalId): RegionId => REGIONS.find((r) => rivalsOf(r.id).some((p) => p.id === rival))!.id;
