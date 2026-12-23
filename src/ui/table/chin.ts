/**
 * What the Chin looks like, apart from the drawing: when the button is lit, which side of the table called and which
 * side takes the Montones, and when each beat of the cinematic happens.
 */
import { isChin } from '../../engine/rules';
import { TIMING, type GameState, type PlayerIndex } from '../../engine/types';
import { CHIN_CLINK_MS } from '../../lib/sound';

/** The person sits near, the Rival far. */
export type Side = 'near' | 'far';
const sideOf = (who: PlayerIndex): Side => (who === 0 ? 'near' : 'far');

/**
 * Whether the button is lit for the person. A match is theirs to spot: only the Ojo del Timbero points it out, so
 * without it the button never changes with the Montones.
 */
export const chinLit = (view: GameState, now: number): boolean =>
  view.phase === 'playing' && now < view.players[0].eyeUntil && isChin(view);

export interface ChinScene {
  ok: boolean;
  caller: Side;
  /** Where the Montones go; nowhere when the Escudo del Mozo stopped them. */
  to: Side | null;
}

export function chinScene(chin: { p: PlayerIndex; ok: boolean; taker: PlayerIndex; shielded: boolean }): ChinScene {
  return { ok: chin.ok, caller: sideOf(chin.p), to: chin.shielded ? null : sideOf(chin.taker) };
}

/** Milliseconds from the call. */
export const CHIN_BEATS = {
  /** The two glasses touch. */
  clink: CHIN_CLINK_MS,
  /** ¡CHIN! lands. */
  shout: 300,
  /** Who called it and who takes the Montones. */
  words: 420,
  /** The Montones leave for whoever takes them. */
  sweep: 900,
  sweepMs: 450,
  total: TIMING.chinPause,
};
