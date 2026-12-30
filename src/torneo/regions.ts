import { BUENOS_AIRES, NOROESTE_CHAMPION, PATAGONIA_CHAMPION, type RivalId, type RivalProfile } from '../bot/rivals';
import type { Options } from '../engine/types';

export type RegionId = 'buenos-aires' | 'pampa-centro' | 'litoral' | 'cuyo' | 'noroeste' | 'patagonia';

/** What a Región needs to be played. */
export interface RegionPlay {
  /** The Rivales of the Tabla, in the order they are played. */
  table: RivalProfile[];
  champion: RivalProfile;
  /** Every Partida of the Torneo is played with these. */
  options: Options;
}

export interface Region {
  id: RegionId;
  /** Absent while the Región is still being made: it stays in shadow. */
  play?: RegionPlay;
  /** The Campeón, while the Región is still being made but they can already be played in a Partida suelta. */
  ahead?: RivalProfile;
}

/** The Regiones in the order La Vuelta goes through them. */
export const REGIONS: Region[] = [
  { id: 'buenos-aires', play: { ...BUENOS_AIRES, options: { powerUps: true, refill: 'auto', decks: 1 } } },
  { id: 'pampa-centro' },
  { id: 'litoral' },
  { id: 'cuyo' },
  { id: 'noroeste', ahead: NOROESTE_CHAMPION },
  { id: 'patagonia', ahead: PATAGONIA_CHAMPION },
];

export const regionOf = (id: RegionId): Region => REGIONS.find((r) => r.id === id)!;

/** The Rivales of a Región: those of the Tabla in the order they are played, and the Campeón last. */
export function rivalsOf(id: RegionId): RivalProfile[] {
  const { play, ahead } = regionOf(id);
  if (play) return [...play.table, play.champion];
  return ahead ? [ahead] : [];
}

/** The Región a Rival belongs to. */
export const homeOf = (rival: RivalId): RegionId => REGIONS.find((r) => rivalsOf(r.id).some((p) => p.id === rival))!.id;
