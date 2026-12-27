/**
 * Card flights on the table, and the maths they share with dragging and with the lesson guide.
 *
 * The table is fluid: nothing is scaled as a whole, so what `getBoundingClientRect` and pointer events say is what
 * gets written into a `translate`. Cards lie on the table in perspective (table/layout.ts), so the same card has a
 * different size on each row: a flight goes from centre to centre and grows or shrinks on the way. It is drawn in
 * a few held frames: the card takes four steps and rises on the way.
 */
import type { TransitionConfig } from 'svelte/transition';

/** A distance on screen, rounded to whole pixels. */
export const snap = (px: number) => Math.round(px);

/** A length of `count` art pixels of the table, in CSS px. */
export const ap = (count: number) => count;

/** How far `from` is from `to` (centre to centre), and how big it is next to it. */
export function offset(from: Element, to: Element): { dx: number; dy: number; scale: number } {
  return between(from.getBoundingClientRect(), to.getBoundingClientRect());
}

function between(a: DOMRect, b: DOMRect) {
  return {
    dx: a.left + a.width / 2 - (b.left + b.width / 2),
    dy: a.top + a.height / 2 - (b.top + b.height / 2),
    scale: b.width ? a.width / b.width : 1,
  };
}

/** The centre of `el` measured from the top-left of `origin`, and its size. */
export function place(el: Element, origin: Element): { x: number; y: number; w: number; h: number } {
  const r = el.getBoundingClientRect();
  const o = origin.getBoundingClientRect();
  return { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top, w: r.width, h: r.height };
}

/** Drawn frames of a flight, and how high the card is on each of them, in art pixels. */
const FRAMES = 4;
const ARC = [0, 14, 20, 14, 0];

/** How long a flight lasts. */
export const FLIGHT_MS = 200;

/**
 * A card travelling between where it is laid out and a point `dx`, `dy` away from there, where it is `scale` times
 * the size.
 * As an intro it starts at that point and lands in place; as an outro it leaves its place and ends at that point.
 * `arc: false` keeps it on the table (cards swept into a Mazo).
 */
export function fly(
  dx: number,
  dy: number,
  opts: { delay?: number; duration?: number; arc?: boolean; scale?: number } = {},
): TransitionConfig {
  const { delay = 0, duration = FLIGHT_MS, arc = true, scale = 1 } = opts;
  return {
    delay,
    duration,
    css: (t) => {
      // `t` is how much of the card is "in": 0 at the far point, 1 in place. Held on FRAMES steps.
      const frame = Math.min(FRAMES, Math.floor(t * FRAMES + 0.001));
      const away = 1 - frame / FRAMES;
      const lift = arc ? ap(ARC[frame]) : 0;
      return `translate: ${snap(away * dx)}px ${snap(away * dy) - lift}px; scale: ${1 + away * (scale - 1)}; z-index: 30;`;
    },
  };
}

/** Gone at once: what a card does when its other self is already flying somewhere else. */
const VANISH: TransitionConfig = { duration: 0 };

type Params = { key: unknown; delay?: number };
type Fallback = (node: Element, params: Params, intro: boolean) => TransitionConfig;

/**
 * The pair of transitions that carries a card from one zone to another, like Svelte's `crossfade` but for pixel
 * art: the card that leaves disappears at once and the one that arrives flies in from where the first one was.
 * A card that arrives from nowhere, or leaves to nowhere, gets `fallback`.
 */
export function carry(fallback: Fallback) {
  // Where each card was when its transition was set up: the one that leaves may be gone from the page by the time
  // the one that arrives asks where it came from.
  const leaving = new Map<unknown, DOMRect>();
  const arriving = new Map<unknown, DOMRect>();

  const side = (own: Map<unknown, DOMRect>, others: Map<unknown, DOMRect>, intro: boolean) => (node: Element, params: Params) => {
    own.set(params.key, node.getBoundingClientRect());
    return (): TransitionConfig => {
      const other = others.get(params.key);
      if (!other) {
        own.delete(params.key);
        return fallback(node, params, intro);
      }
      others.delete(params.key);
      if (!intro) return VANISH;
      const here = own.get(params.key) ?? node.getBoundingClientRect();
      const { dx, dy, scale } = between(other, here);
      return fly(dx, dy, { scale, delay: params.delay });
    };
  };
  return [side(leaving, arriving, false), side(arriving, leaving, true)] as const;
}
