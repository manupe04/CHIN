/**
 * The Tutor's logic without a DOM: what counts as a step, which piece of the table a step frames, which card the
 * person has chosen, the outline of the frame and where the big arrow goes.
 *
 * A step ("Paso") is one thing the person does. The lesson data lists the orders it expects; an order that moves a
 * card (a Jugada or an Apilar) is two things, choosing the card and putting it on its destination, and every other
 * order is one tap.
 */
import { canStack, isJoker } from '../../engine/rules';
import type { Cue, Lesson } from '../../game/tutorial';

export type Part = 'pick' | 'place' | 'tap';

const isDrag = (step: Lesson['steps'][number]) => step.want === 'play' || step.want === 'stack';
const movesIn = (steps: Lesson['steps']) => steps.reduce((sum, s) => sum + (isDrag(s) ? 2 : 1), 0);

/** The step being taught: its number and how many the lesson has. `picked`: the right card is already chosen. */
export function moveAt(steps: Lesson['steps'], step: number, picked: boolean): { n: number; total: number; part: Part } {
  const total = movesIn(steps);
  const current = steps[Math.min(step, steps.length - 1)];
  const part: Part = !isDrag(current) ? 'tap' : picked ? 'place' : 'pick';
  const n = step >= steps.length ? total : movesIn(steps.slice(0, step)) + (part === 'place' ? 2 : 1);
  return { n, total, part };
}

/**
 * A piece the step leaves out of the dim: `act` is the one thing to act on now, the only one framed and pointed at;
 * `see` stays readable without a frame.
 */
export interface Lit {
  sel: string;
  role: 'act' | 'see';
}

type Seat = Parameters<typeof canStack>[0] & { powers: { id: string }[] };

const slot = (n: number) => `.myhand .slot[data-slot="${n}"]`;
const pile = (n: number) => `.pile[data-pile="${n}"]`;
const act = (sel: string): Lit => ({ sel, role: 'act' });
const see = (sel: string): Lit => ({ sel, role: 'see' });

export function litFor(cue: Cue, part: Part, me: Seat, piles: Parameters<typeof isJoker>[0][][] = []): Lit[] {
  if (cue.kind === 'drag') {
    const to = 'pile' in cue.to ? pile(cue.to.pile) : slot(cue.to.slot);
    if (part === 'place') return [act(to), see(slot(cue.from))];
    // A Comodín waiting on the Montón says what it asks for, which is how the card is chosen.
    const top = 'pile' in cue.to ? piles[cue.to.pile]?.at(-1) : undefined;
    return [act(slot(cue.from)), ...(top && isJoker(top) ? [see(to)] : [])];
  }
  if (cue.on === 'deck') return [act('.mydeck')];
  if (cue.on === 'chin') return [act('.chinbtn'), see(pile(0)), see(pile(1))];
  return [act(`.power[data-id="${me.powers[0]?.id}"]`)];
}

/** The chosen card after the person taps a position of their Mano: the same rule the table follows. */
export function nextSelected(selected: number | null, position: number, me: Seat): number | null {
  if (selected !== null && canStack(me, selected, position)) return null;
  return selected === position || !me.hand[position] ? null : position;
}

/** The chosen card after a drag ends: on a Montón or another card the table lets go of it, elsewhere it stays. */
export const afterDrop = (selected: number | null, onto: boolean) => (onto ? null : selected);

/** Whether the lesson's card is in the person's hands, chosen or being dragged: the second stage of the move. */
export const isPicked = (cue: Cue | null, selected: number | null, dragged: number | null) =>
  cue?.kind === 'drag' && (selected === cue.from || dragged === cue.from);

export interface Point {
  x: number;
  y: number;
}

const cross = (o: Point, a: Point, b: Point) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

/** The outline around the corners of the cards of a piece: their convex hull, clockwise on screen. */
export function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const chain = (list: Point[]) => {
    const out: Point[] = [];
    for (const p of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...chain(sorted), ...chain([...sorted].reverse())];
}

/** A `hull` moved `d` outward from every side, so it keeps the slant of the card. */
export function outset(shape: Point[], d: number): Point[] {
  if (!d) return shape;
  const sides = shape.map((a, i) => {
    const b = shape[(i + 1) % shape.length];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const [ux, uy] = [(b.x - a.x) / len, (b.y - a.y) / len];
    return { x: a.x + uy * d, y: a.y - ux * d, ux, uy };
  });
  // Each corner is where two moved sides cross.
  return sides.map((s, i) => {
    const q = sides[(i + sides.length - 1) % sides.length];
    const t = ((s.x - q.x) * s.uy - (s.y - q.y) * s.ux) / (q.ux * s.uy - q.uy * s.ux);
    return { x: Math.round((q.x + q.ux * t) * 100) / 100, y: Math.round((q.y + q.uy * t) * 100) / 100 };
  });
}

export function boundsOf(shape: Point[]): Rect {
  const xs = shape.map((p) => p.x);
  const ys = shape.map((p) => p.y);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Side = 'above' | 'below' | 'left' | 'right';
export interface Spot {
  side: Side;
  arrow: Rect;
  label: Rect;
}

/** Air between the target and the tip of the arrow, and between the arrow and its label. */
const GAP = 4;
/** Air between the arrow or its label and the edge of the view. */
const EDGE = 4;

const clamp = (v: number, max: number) => Math.min(Math.max(v, EDGE), Math.max(max - EDGE, EDGE));
const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/**
 * Where the arrow and its label go around `target` so that both stay inside the view, off the target and off what
 * has to stay visible (`keep`). Among the sides that manage that, the one that covers least of the pieces better
 * left alone (`avoid`); above wins a tie.
 */
export function placeArrow(
  target: Rect,
  view: { w: number; h: number },
  size: { arrow: number; label: { w: number; h: number } },
  avoid: Rect[],
  keep: Rect[] = [],
): Spot {
  const a = size.arrow;
  const { w, h } = size.label;
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  const box = (x: number, y: number, bw: number, bh: number): Rect => ({
    x: Math.round(clamp(x, view.w - bw)),
    y: Math.round(clamp(y, view.h - bh)),
    w: bw,
    h: bh,
  });
  // Above or below the target the label goes past the arrow or, `aside`, level with it.
  const vertical = (side: 'above' | 'below', aside = 0): Spot => {
    const y = side === 'above' ? target.y - GAP - a : target.y + target.h + GAP;
    const past = side === 'above' ? y - GAP - h : y + a + GAP;
    return {
      side,
      arrow: box(cx - a / 2, y, a, a),
      label: aside
        ? box(aside < 0 ? cx - a / 2 - GAP - w : cx + a / 2 + GAP, y + (a - h) / 2, w, h)
        : box(cx - w / 2, past, w, h),
    };
  };
  // Beside the target the label sits on top of the arrow, under it or, further out, level with it.
  const beside = (side: 'left' | 'right', row: 'over' | 'level' | 'under'): Spot => {
    const left = side === 'left';
    const x = left ? target.x - GAP - a : target.x + target.w + GAP;
    const out = left ? x - GAP - w : x + a + GAP;
    const over = left ? x + a - w : x;
    return {
      side,
      arrow: box(x, cy - a / 2, a, a),
      label:
        row === 'level'
          ? box(out, cy - h / 2, w, h)
          : box(over, row === 'over' ? cy - a / 2 - GAP - h : cy + a / 2 + GAP, w, h),
    };
  };
  const spots = [
    vertical('above'),
    vertical('below'),
    ...(['over', 'level', 'under'] as const).flatMap((row) => [beside('left', row), beside('right', row)]),
    ...[-1, 1].flatMap((aside) => [vertical('above', aside), vertical('below', aside)]),
  ];
  const cost = (s: Spot) => {
    const parts = [s.arrow, s.label];
    const covered = (list: Rect[]) => parts.reduce((sum, r) => sum + list.reduce((n, o) => n + overlap(r, o), 0), 0);
    return (covered([target, ...keep]) + overlap(s.arrow, s.label)) * 1000 + covered(avoid);
  };
  return spots.reduce((best, s) => (cost(s) < cost(best) ? s : best));
}

/** The big arrow, pointing down, on a 17 x 17 art grid: an ink outline, a gold face and its lit edge. */
export const ARROW = 17;
const inArrow = (x: number, y: number) =>
  y >= 0 && y < ARROW && (y < 8 ? x >= 5 && x <= 11 : x >= y - 8 && x <= ARROW - 1 - (y - 8));
const isInk = (x: number, y: number) =>
  inArrow(x, y) && !(inArrow(x - 1, y) && inArrow(x + 1, y) && inArrow(x, y - 1) && inArrow(x, y + 1));
const isLight = (x: number, y: number) => inArrow(x, y) && !isInk(x, y) && isInk(x - 1, y);

/** One path of horizontal runs for the cells that pass. */
function runs(cell: (x: number, y: number) => boolean): string {
  let d = '';
  for (let y = 0; y < ARROW; y++)
    for (let x = 0; x < ARROW; x++) {
      if (!cell(x, y)) continue;
      let n = 1;
      while (cell(x + n, y)) n++;
      d += `M${x} ${y}h${n}v1h-${n}z`;
      x += n;
    }
  return d;
}

export const ARROW_PATHS = [
  { part: 'ink', d: runs(isInk) },
  { part: 'face', d: runs((x, y) => inArrow(x, y) && !isInk(x, y) && !isLight(x, y)) },
  { part: 'light', d: runs(isLight) },
] as const;
