/**
 * Which effect a power up plays on the table, where it lands and for how long. Visual only: the engine has already
 * done what the power up does by the time one of these starts. The drawing is table/PowerFx.svelte,
 * and both it and its timing come from Pixelorama (powerStrip.ts).
 */
import { TIMING, type PlayerIndex, type PowerId } from '../../engine/types';
import { clip, hitStart, type Clip } from '../powerStrip';
import { CHIN_BEATS, type Side } from './chin';

/** What is played: one effect per power up, and the Escudo del Mozo stopping something. */
export type FxKind = PowerId | 'guard';

/** Where on the table an effect lands. */
export type FxSpot =
  | { zone: 'hand'; side: Side }
  | { zone: 'deck'; side: Side }
  | { zone: 'pile'; pile: 0 | 1 }
  | { zone: 'centre' }
  /** Where the glasses of a Chin met: under the plate of the Rival and over ¡CHIN!. */
  | { zone: 'toast' };

export interface PowerFx {
  kind: FxKind;
  /** Who used the power up. */
  who: PlayerIndex;
  at: FxSpot;
  /** How long it lasts, the trip of the icon included. */
  ms: number;
  /** How long it waits before starting. */
  delay: number;
  /** How long the icon takes to cross; 0 when the effect simply turns up. */
  trip: number;
  /** Drawn upside down, because it comes from the other side of the table. */
  turn: boolean;
  /** When the Montón it lands on takes the hit, from the start; null when nothing is hit. */
  strike: number | null;
}

/** The icon crosses from who used it to where it lands before the effect plays. */
export const FX_TRAVEL_MS = 200;

/** The frames of an effect. */
export const fxClip = (kind: FxKind): Clip => (kind === 'guard' ? clip('escudo-fx', 'block') : clip(`${kind}-fx`, 'use'));

/** The frame of the ring of a power up that is acting, with a share of its time `left`; whole when it has no clock. */
export const ringFrame = ({ first, last }: Pick<Clip, 'first' | 'last'>, left: number | null): number =>
  left === null ? first : last - Math.ceil(Math.max(0, Math.min(1, left)) * (last - first));

type Size = { w: number; h: number };

/**
 * How many times its own size an effect is drawn, always a whole number, from the measured box it lands on. A
 * square one is about as large as a card, the height of any target, and no larger in the centre, where the Chin
 * button has to show around it; one as wide as the Mano covers its four cards, up to twice their height.
 */
export function fxScale(frame: Size, target: Size, zone?: FxSpot['zone']): number {
  const tall = target.h / frame.h;
  if (frame.w > frame.h) return Math.max(1, Math.min(Math.ceil(target.w / frame.w), Math.floor(2 * tall)));
  return Math.max(1, zone === 'centre' ? Math.round(tall) : Math.ceil(tall - 0.2));
}

/** The edge of the Montones that faces a Mano: an effect on that Mano, `near` or `far`, does not go past it. */
export interface FxLimit {
  side: Side;
  y: number;
}

/** The top of an effect `height` tall: centred on what it hits, or moved off the row of the Montones. */
export function fxTop({ y, limit }: { y: number; limit: FxLimit | null }, height: number): number {
  const top = Math.round(y - height / 2);
  if (!limit) return top;
  return limit.side === 'near' ? Math.max(top, Math.ceil(limit.y)) : Math.min(top, Math.floor(limit.y) - height);
}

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
  const fx = (kind: FxKind, at: FxSpot): PowerFx => ({
    kind,
    who,
    at,
    ms: FX_TRAVEL_MS + fxClip(kind).total,
    delay: 0,
    trip: FX_TRAVEL_MS,
    // Only the sword has a way to point; anything else upside down is no longer what it is.
    turn: kind === 'estocada' && who === 1,
    strike: kind === 'estocada' ? FX_TRAVEL_MS + hitStart(fxClip(kind)) : null,
  });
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

/**
 * A Chin stopped by the Escudo del Mozo: it takes the hit where the glasses were, when the Montones would have moved.
 * The plate of the caller says it was stopped.
 */
export function chinGuard({ shielded, taker }: { shielded: boolean; taker: PlayerIndex }): PowerFx | null {
  if (!shielded) return null;
  const { total } = fxClip('guard');
  return {
    kind: 'guard',
    who: taker === 0 ? 1 : 0,
    at: { zone: 'toast' },
    ms: total,
    delay: Math.min(CHIN_BEATS.sweep, TIMING.chinPause - total),
    trip: 0,
    turn: false,
    strike: null,
  };
}
