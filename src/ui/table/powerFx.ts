/**
 * Which effect a power up plays on the table, where it lands and for how long. Visual only: the engine has already
 * done what the power up does by the time one of these starts. The drawing is table/PowerFx.svelte.
 */
import { TIMING, type PlayerIndex, type PowerId } from '../../engine/types';
import { CHIN_BEATS, type Side } from './chin';

/** What is played: one effect per power up, and the Escudo del Mozo stopping something. */
export type FxKind = PowerId | 'guard';

/** Where on the table an effect lands. */
export type FxSpot =
  | { zone: 'hand'; side: Side }
  | { zone: 'deck'; side: Side }
  | { zone: 'pile'; pile: 0 | 1 }
  | { zone: 'centre' };

export interface PowerFx {
  kind: FxKind;
  /** Who used the power up. */
  who: PlayerIndex;
  at: FxSpot;
  /** How long it lasts, the trip of the icon included. */
  ms: number;
  /** How long it waits before starting. */
  delay: number;
}

/** The icon crosses from who used it to where it lands before the effect plays. */
export const FX_TRAVEL_MS = 200;

const FX_MS: Record<FxKind, number> = {
  estocada: 700,
  escudo: 700,
  ojo: 800,
  cerrojo: 900,
  servicio: 800,
  niebla: 900,
  espejismo: 800,
  barajar: 700,
  guard: 800,
};

export interface FxInput {
  power: PowerId;
  who: PlayerIndex;
  blocked: boolean;
  /** Cards on each Montón before the power up was used. */
  piles: [number, number];
  /** The Montón the person's Espejismo is faking for the Rival. */
  mirage: 0 | 1 | null;
}

/** The Montón an Estocada goes for: the same choice the engine makes. */
export const struckPile = (piles: [number, number]): 0 | 1 => (piles[1] > piles[0] ? 1 : 0);

const side = (who: PlayerIndex): Side => (who === 0 ? 'near' : 'far');
const otherSide = (who: PlayerIndex): Side => (who === 0 ? 'far' : 'near');

export function powerFx({ power, who, blocked, piles, mirage }: FxInput): PowerFx | null {
  const fx = (kind: FxKind, at: FxSpot): PowerFx => ({ kind, who, at, ms: FX_MS[kind], delay: 0 });
  const victimHand: FxSpot = { zone: 'hand', side: otherSide(who) };
  if (blocked) return fx('guard', victimHand);
  switch (power) {
    case 'estocada':
      return fx(power, { zone: 'pile', pile: struckPile(piles) });
    case 'escudo':
      return fx(power, { zone: 'hand', side: side(who) });
    case 'ojo':
      return fx(power, { zone: 'centre' });
    case 'servicio':
      return fx(power, { zone: 'deck', side: side(who) });
    case 'espejismo':
      // The Rival's one is a trick on the person: showing it would give it away.
      return who === 0 && mirage !== null ? fx(power, { zone: 'pile', pile: mirage }) : null;
    default:
      return fx(power, victimHand);
  }
}

/** A Chin stopped by the Escudo del Mozo: it flashes on the side it saved, when the Montones would have moved. */
export function chinGuard({ shielded, taker }: { shielded: boolean; taker: PlayerIndex }): PowerFx | null {
  if (!shielded) return null;
  const delay = CHIN_BEATS.sweep;
  return {
    kind: 'guard',
    who: taker === 0 ? 1 : 0,
    at: { zone: 'hand', side: side(taker) },
    ms: Math.min(FX_MS.guard, TIMING.chinPause - delay),
    delay,
  };
}
