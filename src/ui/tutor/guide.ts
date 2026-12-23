/**
 * The Tutor's logic without a DOM: what counts as a step, which pieces of the table a step lights, which card the
 * person has chosen and where the big arrow goes.
 *
 * A step ("Paso") is one thing the person does. The lesson data lists the orders it expects; an order that moves a
 * card (a Jugada or an Apilar) is two things, choosing the card and putting it on its destination, and every other
 * order is one tap.
 */
import { canStack } from '../../engine/rules';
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
 * How a lit piece is marked: `act` is the thing to act on now (it takes the arrow), `next` is where it goes
 * afterwards, `from` is what was already chosen and `see` is only there to be read.
 */
export interface Lit {
  sel: string;
  role: 'act' | 'next' | 'from' | 'see';
  /** Place in a source and destination pair. */
  order?: 1 | 2;
}

type Seat = Parameters<typeof canStack>[0] & { powers: { id: string }[] };

const slot = (n: number) => `.myhand .slot[data-slot="${n}"]`;
const pile = (n: number) => `.pile[data-pile="${n}"]`;

export function litFor(cue: Cue, part: Part, me: Seat): Lit[] {
  if (cue.kind === 'drag') {
    const to = 'pile' in cue.to ? pile(cue.to.pile) : slot(cue.to.slot);
    const placing = part === 'place';
    return [
      { sel: slot(cue.from), role: placing ? 'from' : 'act', order: 1 },
      { sel: to, role: placing ? 'act' : 'next', order: 2 },
    ];
  }
  if (cue.on === 'deck') {
    const gaps = me.hand.flatMap((card, n) => (card ? [] : [n]));
    return [
      { sel: '.mydeck', role: 'act', order: 1 },
      ...gaps.map((n, k): Lit => ({ sel: slot(n), role: 'next', ...(k === 0 && { order: 2 as const }) })),
    ];
  }
  if (cue.on === 'chin') {
    return [{ sel: '.chinbtn', role: 'act' }, ...[0, 1].map((n): Lit => ({ sel: pile(n), role: 'see' }))];
  }
  return [{ sel: `.power[data-id="${me.powers[0]?.id}"]`, role: 'act' }];
}

/** The chosen card after the person taps a position of their Mano: the same rule the table follows. */
export function nextSelected(selected: number | null, position: number, me: Seat): number | null {
  if (selected !== null && canStack(me, selected, position)) return null;
  return selected === position || !me.hand[position] ? null : position;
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
 * Where the arrow and its label go around `target` so that both stay inside the view and off the target. Among the
 * sides that manage that, the one that covers least of the other lit pieces (`avoid`); above wins a tie.
 */
export function placeArrow(
  target: Rect,
  view: { w: number; h: number },
  size: { arrow: number; label: { w: number; h: number } },
  avoid: Rect[],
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
  const vertical = (side: 'above' | 'below'): Spot => {
    const y = side === 'above' ? target.y - GAP - a : target.y + target.h + GAP;
    return {
      side,
      arrow: box(cx - a / 2, y, a, a),
      label: box(cx - w / 2, side === 'above' ? y - GAP - h : y + a + GAP, w, h),
    };
  };
  // Beside the target the label sits on top of the arrow or, further out, level with it.
  const beside = (side: 'left' | 'right', level: boolean): Spot => {
    const left = side === 'left';
    const x = left ? target.x - GAP - a : target.x + target.w + GAP;
    const out = left ? x - GAP - w : x + a + GAP;
    return {
      side,
      arrow: box(x, cy - a / 2, a, a),
      label: level ? box(out, cy - h / 2, w, h) : box(left ? x + a - w : x, cy - a / 2 - GAP - h, w, h),
    };
  };
  const spots = [vertical('above'), vertical('below'), beside('left', false), beside('right', false), beside('left', true), beside('right', true)];
  const cost = (s: Spot) => {
    const parts = [s.arrow, s.label];
    const onTarget = parts.reduce((sum, r) => sum + overlap(r, target), 0);
    const onLit = parts.reduce((sum, r) => sum + avoid.reduce((n, o) => n + overlap(r, o), 0), 0);
    return onTarget * 1000 + overlap(s.arrow, s.label) * 1000 + onLit;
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
