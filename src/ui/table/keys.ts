/**
 * The table's keyboard shortcuts and the sides its notices come from. One source for the key handler and for the
 * keycaps drawn on the table, so they cannot drift apart.
 */

/** One key per position of the Mano, from left to right. */
export const HAND_KEYS = ['1', '2', '3', '4'] as const;
/** One key per power up slot, from left to right. */
export const POWER_KEYS = ['q', 'w', 'e'] as const;

export type KeyAction =
  | { type: 'pick'; slot: number }
  | { type: 'play'; pile: 0 | 1 }
  | { type: 'chin' }
  | { type: 'draw' }
  | { type: 'power'; index: number };

/** What is written on a keycap. */
export const keyLabel = (key: string) => key.toUpperCase();

/** What a key does on the table, or null. Escape (pause) is handled apart: it also works while paused. */
export function actionFor(key: string): KeyAction | null {
  const k = key.toLowerCase();
  const slot = (HAND_KEYS as readonly string[]).indexOf(k);
  if (slot >= 0) return { type: 'pick', slot };
  const index = (POWER_KEYS as readonly string[]).indexOf(k);
  if (index >= 0) return { type: 'power', index };
  if (k === 'arrowleft' || k === 'a') return { type: 'play', pile: 0 };
  if (k === 'arrowright' || k === 'd') return { type: 'play', pile: 1 };
  if (k === ' ') return { type: 'chin' };
  if (k === 'r' || k === 'arrowdown') return { type: 'draw' };
  return null;
}

/** My power up notices slide in from the right, the Rival's from the left. */
export const noticeSide = (who: 0 | 1) => (who === 0 ? 'right' : 'left');
