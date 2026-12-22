/**
 * Card flights on the table, and the pixel maths they share with dragging and with the lesson guide.
 *
 * Two coordinate systems meet here. `getBoundingClientRect` and pointer events speak viewport pixels; everything
 * drawn inside the scene frame is laid out in frame pixels, where one art pixel is `n` CSS px, and the frame as a
 * whole may be shrunk by the fit rule (`transform: scale(fit)`, see src/ui/scene/fit.ts). So a distance measured
 * on screen has to be divided by the fit scale before it is written into a `translate` inside the frame, and then
 * snapped to whole art pixels so the art never lands between two cells.
 *
 * The art rules forbid scaling or rotating a card, so a flight is a `translate` only, drawn in a few held frames:
 * the card takes four steps from where it was to where it goes and rises on the way (14, 20, 14 art pixels), as
 * the motion notes of design/pixel/table-states.html describe. Every card on the table has the same size, which
 * is what lets a flight between two zones get by without the scale the old crossfade needed.
 */
import type { TransitionConfig } from 'svelte/transition';
import { currentFit } from '../scene/fit';

/** A distance in viewport pixels, as a distance inside the scene frame. */
export const toFrame = (viewport: number) => viewport / currentFit.scale;

/** A distance inside the scene frame, rounded to whole art pixels. */
export const snap = (frame: number) => Math.round(frame / currentFit.n) * currentFit.n;

/** One art pixel, in frame pixels. */
export const ap = (count: number) => count * currentFit.n;

/** How far `from` is from `to` (top-left to top-left), in frame pixels. */
export function offset(from: Element, to: Element): { dx: number; dy: number } {
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  return { dx: toFrame(a.left - b.left), dy: toFrame(a.top - b.top) };
}

/** The centre of `el` measured from the top-left of `origin`, and its size, all in frame pixels. */
export function place(el: Element, origin: Element): { x: number; y: number; w: number; h: number } {
  const r = el.getBoundingClientRect();
  const o = origin.getBoundingClientRect();
  return {
    x: toFrame(r.left + r.width / 2 - o.left),
    y: toFrame(r.top + r.height / 2 - o.top),
    w: toFrame(r.width),
    h: toFrame(r.height),
  };
}

/** Drawn frames of a flight, and how high the card is on each of them, in art pixels. */
const FRAMES = 4;
const ARC = [0, 14, 20, 14, 0];

/** How long a flight lasts. */
export const FLIGHT_MS = 200;

/**
 * A card travelling between where it is laid out and a point `dx`, `dy` away from there.
 * As an intro it starts at that point and lands in place; as an outro it leaves its place and ends at that point.
 * `arc: false` keeps it on the table (cards swept into a Mazo).
 */
export function fly(dx: number, dy: number, opts: { delay?: number; duration?: number; arc?: boolean } = {}): TransitionConfig {
  const { delay = 0, duration = FLIGHT_MS, arc = true } = opts;
  return {
    delay,
    duration,
    css: (t) => {
      // `t` is how much of the card is "in": 0 at the far point, 1 in place. Held on FRAMES steps.
      const frame = Math.min(FRAMES, Math.floor(t * FRAMES + 0.001));
      const away = 1 - frame / FRAMES;
      const lift = arc ? ap(ARC[frame]) : 0;
      return `translate: ${snap(away * dx)}px ${snap(away * dy) - lift}px; z-index: 30;`;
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
      return fly(toFrame(other.left - here.left), toFrame(other.top - here.top), { delay: params.delay });
    };
  };
  return [side(leaving, arriving, false), side(arriving, leaving, true)] as const;
}
