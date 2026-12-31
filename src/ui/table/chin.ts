/**
 * What the Chin looks like, apart from the drawing: when the button is lit, which side of the table called and which
 * side takes the Montones, and when each beat of the cinematic happens.
 */
import { chinOpen, isChin, isJoker, visibleTops } from '../../engine/rules';
import { TIMING, type GameState, type PlayerIndex } from '../../engine/types';
import { CHIN_CLINK_MS } from '../../lib/sound';

/** The person sits near, the Rival far. */
export type Side = 'near' | 'far';
const sideOf = (who: PlayerIndex): Side => (who === 0 ? 'near' : 'far');

/**
 * Whether the button is lit for the person: the Montones they see show the same value and a Chin can be called. An
 * Espejismo fools the button as it fools the eye; under the Ojo del Timbero it only answers to a real match, so the
 * Ojo is what tells a lie from the truth.
 */
export function chinLit(view: GameState, now: number): boolean {
  if (view.phase !== 'playing' || !chinOpen(view)) return false;
  if (now < view.players[0].eyeUntil) return isChin(view);
  const [a, b] = visibleTops(view, 0);
  return !!a && !!b && !isJoker(a) && !isJoker(b) && a.v === b.v;
}

export interface ChinScene {
  ok: boolean;
  caller: Side;
  /** Where the Montones go; nowhere when the Escudo del Mozo stopped them. */
  to: Side | null;
  /** What it means for the person: the light on the edges of the table. */
  light: 'bad' | 'good' | 'saved';
}

export function chinScene(chin: { p: PlayerIndex; ok: boolean; taker: PlayerIndex; shielded: boolean }): ChinScene {
  return {
    ok: chin.ok,
    caller: sideOf(chin.p),
    to: chin.shielded ? null : sideOf(chin.taker),
    light: chin.shielded ? 'saved' : chin.taker === 0 ? 'bad' : 'good',
  };
}

/** Milliseconds from the call. */
export const CHIN_BEATS = {
  /** The two glasses touch. */
  clink: CHIN_CLINK_MS,
  /** ¡CHIN! lands. */
  shout: 300,
  /** Called wrong: the wine hits the table and the words land with it, on the first instant of a frame. */
  spillHit: 225,
  /** The whole spill, from the glass that tips over to the puddle at rest. */
  spill: 750,
  spillFrames: 10,
  /** Who called it. */
  words: 420,
  /** The Montones leave for whoever takes them. */
  sweep: 900,
  sweepMs: 450,
  total: TIMING.chinPause,
};
