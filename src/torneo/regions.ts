import { BUENOS_AIRES, type RivalProfile } from '../bot/rivals';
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
}

/** The Regiones in the order La Vuelta goes through them. */
export const REGIONS: Region[] = [
  { id: 'buenos-aires', play: { ...BUENOS_AIRES, options: { powerUps: true, refill: 'auto', decks: 1 } } },
  { id: 'pampa-centro' },
  { id: 'litoral' },
  { id: 'cuyo' },
  { id: 'noroeste' },
  { id: 'patagonia' },
];

export const regionOf = (id: RegionId): Region => REGIONS.find((r) => r.id === id)!;
