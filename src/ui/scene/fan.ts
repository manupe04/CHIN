/**
 * The Home table: a checkered tablecloth seen from the player's seat and the cards lying on it, both with one
 * vanishing point, straight above the middle. Everything is in art px, relative to the table's box. The cards are
 * laid with the match's own rule (`cardOn`).
 */
import { CARD_H, CARD_W, cardOn, type Lying, type Point } from '../table/layout';

/** Rows of cloth that hang over the near edge. */
const DROP = 9;
/** How far up the eye is, in table depths: the far edge is DEPTH / (DEPTH + 1) as wide as the near one. */
const DEPTH = 4;
/** A square of the cloth at the near edge, and how much shorter than wide it looks. */
const CHECK = 16;
const SQUASH = 0.86;
/** A card's width, how much of it its neighbour covers, and the least of it that may show. */
const WIDE = 64;
const OVER = 12;
const SHOW = 36;
/** How much lower each card lies, by its distance from the middle one. */
const ARC = [0, 2, 6];

export interface HomeTable {
  w: number;
  h: number;
  drop: number;
  /** Where the far edge starts, from each side. */
  far: number;
  vp: Point;
  /** Left to right; a later card lies over the one before. */
  cards: Lying[];
  /** SVG paths: the cloth's three tones (`0` bone, `1` mixed, `2` red), flat and hanging, and its outline. */
  cloth: string[];
  hang: string[];
  edge: string;
}

const rect = (x: number, y: number, w: number, h = 1) => `M${x} ${y}h${w}v${h}h${-w}z`;

export function homeTable(w: number, h: number): HomeTable {
  const top = h - DROP;
  const vp = { x: w / 2, y: -DEPTH * top };
  /** Scale of the table plane at screen row `y`, 1 at the near edge. */
  const scale = (y: number) => (y - vp.y) / (top - vp.y);
  const inset = (y: number) => Math.round((w / 2) * (1 - scale(y)));

  const cloth = ['', '', ''];
  const hang = ['', '', ''];
  let edge = '';
  /** One strip of squares from `left` to `w - left`, `size` wide each, counted from the middle. */
  const strip = (into: string[], y: number, height: number, left: number, size: number, row: number) => {
    const n = Math.ceil(vp.x / size);
    for (let j = -n; j < n; j++) {
      const from = Math.max(left, Math.round(vp.x + j * size));
      const to = Math.min(w - left, Math.round(vp.x + (j + 1) * size));
      if (to > from) into[(j & 1) + (row & 1)] += rect(from, y, to - from, height);
    }
  };
  // Rows of squares from the near edge away, each shorter than the one before.
  for (let near = top, row = 0; near > 0; row++) {
    const next = Math.max(0, near - Math.max(3, Math.round(CHECK * SQUASH * scale(near))));
    for (let y = near - 1; y >= next; y--) {
      strip(cloth, y, 1, inset(y), CHECK * scale(y + 0.5), row);
      edge += rect(inset(y), y, 2) + rect(w - inset(y) - 2, y, 2);
    }
    near = next;
  }
  strip(hang, top, DROP, 0, CHECK, 1);
  const far = inset(0);
  edge += rect(far, 0, w - far * 2, 2) + rect(0, top, w, 1) + rect(0, h - 2, w, 2) + rect(0, top, 2, DROP) + rect(w - 2, top, 2, DROP);

  // As wide as the table's depth allows.
  const cw = Math.min(WIDE, Math.floor(((top - 14) * CARD_W) / CARD_H / SQUASH));
  const room = Math.floor((w - 16 - cw) / 4);
  const count = room >= Math.min(SHOW, cw - OVER) ? 5 : 3;
  const step = count === 5 ? Math.min(cw - OVER, room) : cw - 20;
  const tall = (cw * CARD_H * SQUASH) / CARD_W;
  const middle = Math.min(top - 4 - ARC[2], Math.round((top + tall) / 2) - 3);
  const cards = Array.from({ length: count }, (_, i) => {
    const off = i - (count - 1) / 2;
    return cardOn(vp, vp.x + off * step, middle + ARC[Math.abs(off)], cw);
  });

  return { w, h, drop: DROP, far, vp, cards, cloth, hang, edge };
}

/**
 * The card under a point at its resting place, topmost first, or -1. Resting places only: a card that rose under
 * the pointer does not change the answer, so it cannot flicker.
 */
export function cardAt(cards: Lying[], x: number, y: number): number {
  for (let i = cards.length - 1; i >= 0; i--) {
    const c = cards[i];
    const down = (y - c.y) / c.h;
    if (down < 0 || down > 1) continue;
    const left = c.x + c.tl + (c.bl - c.tl) * down;
    const right = c.x + c.tr + (c.br - c.tr) * down;
    if (x >= left && x <= right) return i;
  }
  return -1;
}
