/**
 * Where everything on the table goes, in CSS pixels, for any viewport.
 *
 * The table is a plane seen by one camera: it has one vanishing point, straight above its middle. On a plane like
 * that, a thing whose near edge sits at screen row `y` is drawn at a scale proportional to `y - vp.y`, and the
 * lines running away from the person all meet at `vp`. Cards are laid on it with those two rules: the Rival's row
 * is smaller, the person's own row is the largest, and the sides of every card run to the vanishing point.
 *
 * Pieces stay flat boxes on screen (`Place`), so taps, flights and the lesson guide measure them as they are; only
 * the card art inside a box is bent onto the plane, with `faceMatrix`.
 */

export interface Point {
  x: number;
  y: number;
}
export interface Place {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** A card on the table: its box, and where its far (`t`) and near (`b`) edges start and end inside it. */
export interface Lying extends Place {
  tl: number;
  tr: number;
  bl: number;
  br: number;
}

/** Card art is 72 x 100; lying on the table it looks a little shorter. */
export const CARD_W = 72;
export const CARD_H = 100;
const SQUASH = 0.86;
/** Size of the Rival's row against the person's own. */
const FAR = 0.72;
/** What the Montones are taken to measure while the space is shared out (their real size comes from their row). */
const MID = 0.9;
const tall = (width: number) => width * (CARD_H / CARD_W) * SQUASH;

/** A card lying with the middle of its near edge at (`x`, `bottom`), `width` wide there. */
export function cardOn(vp: Point, x: number, bottom: number, width: number): Lying {
  const h = tall(width);
  const narrow = (bottom - h - vp.y) / (bottom - vp.y);
  const left = x - width / 2;
  const topLeft = vp.x + (left - vp.x) * narrow;
  const topRight = vp.x + (left + width - vp.x) * narrow;
  const boxLeft = Math.min(left, topLeft);
  const boxRight = Math.max(left + width, topRight);
  return {
    x: boxLeft,
    y: bottom - h,
    w: boxRight - boxLeft,
    h,
    tl: topLeft - boxLeft,
    tr: topRight - boxLeft,
    bl: left - boxLeft,
    br: left + width - boxLeft,
  };
}

/**
 * The CSS `matrix3d` (column major, transform-origin 0 0) that carries an upright `sw` x `sh` drawing onto the
 * four corners of a card lying on the table, inside its box. The far and near edges stay level, so the whole
 * perspective is one term: how much narrower the far edge is than the near one.
 */
export function faceMatrix({ h, tl, tr, bl, br }: Lying, sw: number, sh: number): number[] {
  const far = tr - tl;
  // Upright (u, v) in 0..1 goes to (x, y) = (a*u + b*v + tl, e*v) / (1 + q*v).
  const q = far / (br - bl) - 1;
  const b = bl * (1 + q) - tl;
  const a = far;
  return [a / sw, 0, 0, 0, b / sh, (h * (1 + q)) / sh, 0, q / sh, 0, 0, 1, 0, tl, 0, 0, 1];
}

export interface TableInput {
  /** The room the table has, inside the safe areas. */
  w: number;
  h: number;
  /** The shell's whole factor for art (1, or 2 on big screens). */
  art: number;
  /** Height kept free at the top for the lesson guide; 0 outside the tutorial. */
  reserve: number;
}

export interface TableLayout {
  /** A screen wider than tall: the Chin button goes beside the Montones and the seats to the corners. */
  wide: boolean;
  vp: Point;
  /** Screen row of the far edge of the table. */
  edge: number;
  hand: Lying[];
  foeHand: Lying[];
  piles: Lying[];
  myDeck: Lying;
  foeDeck: Lying;
  chin: Place;
  /** Top of the person's name and power ups. */
  seat: number;
  /** The power up pop-ups: where they hang and how wide they can be without reaching the Montones. */
  notice: { y: number; w: number };
}

/** Room kept from the screen edges, between cards, under a row that has a tag, and between rows. */
const PAD = 8;
const GAP = 6;
const TAG = 26;
const AIR = 10;
/** Pause and the Rival's slots, along the top of a phone. */
const HUD = 56;
/** How far the cards underneath an Apilar stick out above the top one, as a share of its height. */
export const STACK = 0.16;

/** Everything on the table for a viewport: the biggest cards that fit, then the spare height between the rows. */
export function tableLayout({ w, h, art, reserve }: TableInput): TableLayout {
  const wide = w >= 640 && w > h * 1.2;
  const cx = w / 2;
  const top = reserve || (wide ? PAD : HUD);
  const seatH = wide ? 0 : 44 * art + 24;
  // The lesson guide takes a good part of the height, so the button gives some of its own back.
  const chinMin = wide ? 0 : reserve ? 56 : (h < 680 ? 68 : 96) * (h >= 880 ? art : 1);
  const widest = Math.min((wide ? 92 : 100) * art, wide ? (w / 2 - 29) / 3 : (w - PAD * 2 - GAP * 3) / 4);

  /** Height the rows take with the person's cards `cw` wide. */
  const rows = (cw: number) => {
    const near = tall(cw);
    const room = near * STACK;
    const far = room * FAR + near * FAR;
    const mid = near * MID + TAG;
    const own = room + near;
    return wide
      ? top + far + AIR + mid + AIR + own + PAD
      : top + far + AIR + mid + AIR + Math.max(chinMin, near * 0.95) + AIR + own + AIR + seatH + PAD;
  };
  let cw = Math.floor(widest);
  while (cw > 40 && rows(cw) > h) cw--;

  const near = tall(cw);
  const room = near * STACK;
  const chinH = Math.max(chinMin, near * 0.95);
  const spare = Math.max(0, h - rows(cw));

  const farBottom = top + (wide ? 0 : spare * 0.2) + room * FAR + near * FAR;
  let midBottom = farBottom + AIR + (wide ? spare * 0.4 : spare * 0.3) + near * MID;
  const chinTop = midBottom + TAG + AIR + spare * 0.2;
  const nearBottom = wide ? h - PAD : chinTop + chinH + AIR + spare * 0.2 + room + near;
  const seat = nearBottom + AIR;
  // The row of the Rival is FAR times the size of the person's, which fixes where the eye is.
  const vp = { x: cx, y: (farBottom - FAR * nearBottom) / (1 - FAR) };
  const size = (bottom: number) => (cw * (bottom - vp.y)) / (nearBottom - vp.y);

  /** Four cards side by side on the row whose near edge is `bottom`, with the middle of the hand at `middle`. */
  const fan = (bottom: number, middle: number) => {
    const width = size(bottom);
    const step = width + (GAP * width) / cw;
    return [-1.5, -0.5, 0.5, 1.5].map((i) => cardOn(vp, middle + i * step, bottom, width));
  };

  // A Mazo lies to the right of its owner's Mano.
  const farW = size(farBottom);
  const farStep = farW + GAP * FAR;
  const farDeckGap = farW / 2 + 12;
  // On a phone the Rival's five cards are centred as one group; on a wide screen the Mano is.
  const farMiddle = wide ? cx : cx - (farDeckGap + farW / 2 - GAP * FAR) / 2;
  const foeHand = fan(farBottom, farMiddle);
  const foeDeck = cardOn(vp, farMiddle + farStep * 2 + farDeckGap, farBottom, farW);

  const midW = size(midBottom);
  const apart = midW * 0.69;
  const piles = [-1, 1].map((side) => cardOn(vp, cx + side * apart, midBottom, midW));
  const pilesHalf = apart + midW / 2;

  const hand = fan(nearBottom, cx);

  let chin: Place;
  let myDeck: Lying;
  if (wide) {
    const x = cx + pilesHalf + 24;
    const height = Math.min(Math.max(tall(midW), 48), 60 * art);
    chin = { x, y: midBottom - tall(midW) / 2 - height / 2, w: Math.min(164 * art, w - x - PAD), h: height };
    myDeck = cardOn(vp, cx + 2 * cw + 1.5 * GAP + 20 + cw / 2, nearBottom, cw);
  } else {
    const deckBottom = chinTop + (chinH + tall(size(chinTop + chinH))) / 2;
    const deckW = size(deckBottom);
    const width = Math.min(216 * art, w - PAD * 2 - deckW - 20);
    const left = cx - (width + 20 + deckW) / 2;
    chin = { x: left, y: chinTop, w: width, h: chinH };
    myDeck = cardOn(vp, left + width + 20 + deckW / 2, deckBottom, deckW);
  }

  const beside = wide ? w - (chin.x + chin.w) : cx - pilesHalf;
  return {
    wide,
    vp,
    edge: Math.max(top - AIR, farBottom - near * FAR - room * FAR - AIR),
    hand,
    foeHand,
    piles,
    myDeck,
    foeDeck,
    chin,
    seat,
    notice: { y: piles[0].y + piles[0].h / 2, w: Math.round(Math.min(216, Math.max(92, beside - PAD))) },
  };
}
