/**
 * Where everything on the table goes, in CSS pixels, for any screen lying down (the game is landscape only).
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

/** The corners of a card inside its box, `inset` px in: far left, far right, near right, near left. */
export function outline({ h, tl, tr, bl, br }: Lying, inset = 0): Point[] {
  return [
    { x: tl + inset, y: inset },
    { x: tr - inset, y: inset },
    { x: br - inset, y: h - inset },
    { x: bl + inset, y: h - inset },
  ];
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
  /** How many power ups the person holds; 3 unless said. */
  powers?: number;
  /** Draw those twice as big where there is room (the lesson of the power ups). */
  big?: boolean;
}

export interface TableLayout {
  vp: Point;
  /** Screen row of the far edge of the table. */
  edge: number;
  hand: Lying[];
  foeHand: Lying[];
  piles: Lying[];
  myDeck: Lying;
  foeDeck: Lying;
  /** Between the two Montones, on the middle of the table. */
  chin: Place;
  /**
   * The power up pop-ups, by their middle row: the Rival's (`far`, `farW` wide at most) lies over their own chip at
   * the top left (and, on the narrowest phones, a little over their first card), the person's (`near`, `w` wide) hangs right of the Montones, or is a strip left of the pause
   * button (`top`) where there is no room for that.
   */
  notice: { far: number; farW: number; near: number; w: number; top: boolean };
  /**
   * What is acting on each side, off the cards: icons in a box `w` wide. The person's grow up from its bottom right
   * corner, right of their Mazo or over it; the Rival's grow down from its top left one, right of theirs or under the pause.
   */
  status: { mine: { right: number; bottom: number; w: number }; foe: Point & { w: number } };
  /** The frame of a power up: its whole zoom over the art, its side, and the columns of the `rail`. */
  power: { zoom: number; side: number; cols: number };
  /** The person's power ups, standing left of the cards. */
  rail: Place | null;
}

/** Room kept from the screen edges, and between cards. */
const PAD = 8;
const GAP = 6;
/** Under the Mano in a lesson: the guide's frame goes around the card. */
const LESSON_FOOT = 12;
/** The narrowest power up pop-up. */
const POP_MIN = 92;
/** How far above the far edge of the Rival's cards the table ends. */
const EDGE = 10;
/** How far the cards underneath an Apilar stick out above the top one, as a share of its height. */
export const STACK = 0.16;
/** The room over a position of a Mano with `under` cards stacked beneath its top one: the same for one or many. */
export const stackRise = (under: number, h: number) => (under ? STACK * h : 0);
/** How far above the top card the `k`-th one underneath (0 is the bottom one) lies: the step shrinks as they grow. */
export const stackLift = (k: number, under: number, h: number) => (stackRise(under, h) * (under - k)) / under;

/** The most cards under the top one of a Montón that are drawn: three, and the fake one of an Espejismo. */
export const FAN_DEPTH = 4;
/** The hard shadow of a card falls this far to the left of it. */
const SHADOW = 3;
/** Where a card `depth` down a Montón lies against the top one: fanned away from the Chin button, to its `side`. */
export const pileFan = (side: -1 | 1, depth: number, width: number): Point => ({
  x: (side * 3 * depth * width) / 72,
  y: (-2 * depth * width) / 72,
});

/** Height of a tag on the table (`.tag` in pixel.css). */
export const TAG_H = 24;
/** How far the arrow over a chosen card reaches above it, stack and all. */
export const PICK_RISE = 28;
/**
 * Where the tag of a Comodín ("pide 5 o 7") goes in the box of its Montón: on the card, at the middle
 * of its far edge. Under the card, the stacks of the Mano cover it.
 */
export const needsSpot = (p: Lying): Point => ({ x: (p.tl + p.tr) / 2, y: 4 });

/**
 * The least room between two rows. The stack over a card of the Mano lies in it, and so
 * does the "Mazo N" of the Rival. The same above and below the Montones.
 */
const rowGap = (h: number) => Math.max(24, Math.min(40, Math.round(h * 0.07)));

/** A power up's frame at the art's own size, the gap between two, and the room for the word under one. */
const PU = 44;
const PU_GAP = 8;
const PU_LABEL = (art: number) => (art > 1 ? 32 : 22);
/** Between the power ups and the nearest card: as much as this, never less than `GAP`. */
const RAIL_AIR = 24;
/** The room the pause button takes in its corner, wider where it has its word. */
const PAUSE = { w: 64, wide: 136, h: 56 };
/** Half the height of my pop-up beside the Montones. */
const POP_HALF = 54;
/** Half the height of the Rival's pop-up. */
const STRIP = 30;

/** Everything on the table for a viewport: the biggest cards that fit, then the spare height between the rows. */
export function tableLayout({ w, h, art, reserve, powers = 3, big = false }: TableInput): TableLayout {
  const foot = reserve ? LESSON_FOOT : PAD;
  const top = reserve || PAD;
  /** A name chip: the portrait in its outline. */
  const plate = PU * art + 8;
  const gapMin = rowGap(h);
  const chinGap = w < 720 ? 12 : 24;
  const chinW = art > 1 ? 208 : w < 640 ? 150 : 164;
  const chinHeight = (pile: number) => Math.max(56, Math.min(Math.round(tall(pile) * 0.9), art > 1 ? 112 : 80));

  /** Height the rows take with the person's cards `cw` wide: each hand has the room of its stacks over it. */
  const rows = (cw: number) => {
    const near = tall(cw);
    return top + near * (1 + STACK) * FAR + gapMin + near + gapMin + near + foot;
  };

  /** The pieces on the table with the person's cards `cw` wide, its axis `shift` px right of the screen's middle. */
  const lay = (cw: number, shift = 0) => {
    const cx = w / 2 + shift;
    const near = tall(cw);
    const spare = Math.max(0, h - rows(cw));
    // The gaps take part of the spare height, up to a point; the rest is left above and below the table's rows.
    const gap = Math.min(gapMin + spare * 0.3, Math.max(gapMin, near * 0.35));
    const farBottom = top + (spare - 2 * (gap - gapMin)) / 2 + near * (1 + STACK) * FAR;
    const midBottom = farBottom + gap + near;
    const nearBottom = midBottom + gap + near;
    // The row of the Rival is FAR times the size of the person's, which fixes where the eye is.
    const vp = { x: cx, y: (farBottom - FAR * nearBottom) / (1 - FAR) };

    /** A Mano, four cards centred on the table, and its Mazo to the right. */
    const seatRow = (bottom: number, width: number, between: number, deckGap: number) => ({
      cards: [-1.5, -0.5, 0.5, 1.5].map((i) => cardOn(vp, cx + i * (width + between), bottom, width)),
      deck: cardOn(vp, cx + 2 * width + 1.5 * between + deckGap + width / 2, bottom, width),
    });
    const mine = seatRow(nearBottom, cw, GAP, 20);
    const theirs = seatRow(farBottom, cw * FAR, GAP * FAR, 12);

    // The button stays on the middle of the table and the Montones move out until their slanted sides clear it.
    const narrow = (midBottom - near - vp.y) / (midBottom - vp.y);
    const apart = cw / 2 + (chinW / 2 + chinGap) / narrow;
    const piles = [-1, 1].map((side) => cardOn(vp, cx + side * apart, midBottom, cw));
    const chinH = chinHeight(cw);
    const chin = { x: cx - chinW / 2, y: midBottom - near / 2 - chinH / 2, w: chinW, h: chinH };

    /** The farthest left anything on the rows reaches, fan and shadow and all. */
    const leftmost = Math.min(mine.cards[0].x, piles[0].x + pileFan(-1, FAN_DEPTH, piles[0].w).x) - SHADOW;
    return { vp, farBottom, piles, chin, mine, theirs, leftmost };
  };

  /** The power ups at `zoom`: a column between the two name chips, two where the table is too short for one. */
  const powerSet = (zoom: number) => {
    const side = PU * art * zoom;
    const step = side + PU_LABEL(art) + PU_GAP;
    // The Rival's chip is over the column, except in a lesson, which hides it.
    const from = reserve || PAD + plate + GAP;
    const to = h - PAD - plate - GAP;
    const cols = powers > 1 && powers * step - PU_GAP > to - from ? 2 : 1;
    const height = Math.ceil(powers / cols) * step - PU_GAP;
    const width = cols * (side + PU_GAP) - PU_GAP;
    return { power: { zoom, side, cols }, from, to, width, height, room: !powers || height <= to - from };
  };

  /** The biggest cards that fit with the power ups at `zoom`. */
  const solve = (zoom: number) => {
    const set = powerSet(zoom);
    /**
     * With the table centred: how far the power ups are from having their place left of everything (`need`), and how
     * far the table can move right (`spare`).
     */
    const across = (cw: number) => {
      const { leftmost, mine } = lay(cw);
      const need = powers ? Math.max(0, PAD + set.width + GAP - leftmost) : 0;
      return { need, spare: w - PAD - (mine.deck.x + mine.deck.w) };
    };
    const fitsAcross = (cw: number) => across(cw).need <= across(cw).spare;
    const widest = Math.floor(104 * art);
    let cw = widest;
    while (cw > 40 && (rows(cw) > h || !fitsAcross(cw))) cw--;
    // Where the power ups, and not the height, are what stops the cards, the table takes all the width.
    const { need, spare } = across(cw);
    const narrow = need > 0 || (cw < widest && rows(cw + 1) <= h && across(cw + 1).need > 0);
    return { ...set, cw, shift: narrow ? Math.max(0, spare) : 0, fits: set.room && rows(cw) <= h };
  };
  const plain = solve(1);
  const twice = big ? solve(2) : null;
  // Twice the size only where the cards do not pay for it below their own art.
  const set = twice?.fits && twice.cw >= Math.min(plain.cw, CARD_W) ? twice : plain;
  const { vp, farBottom, piles, chin, mine, theirs, leftmost } = lay(set.cw, set.shift);

  const middle = piles[0].y + piles[0].h / 2;
  const rail: Place | null = powers
    ? {
        x: Math.max(PAD, leftmost - RAIL_AIR - set.width),
        y: Math.max(set.from, Math.min(middle - set.height / 2, set.to - set.height)),
        w: set.width,
        h: set.height,
      }
    : null;
  const near = tall(set.cw);
  /** My pop-up hangs right of the Montones; where that is too narrow, it is a strip at the top like the Rival's. */
  const beside = w - (piles[1].x + piles[1].w + pileFan(1, FAN_DEPTH, piles[1].w).x) - PAD;
  const strip = (reserve || PAD - 2) + STRIP;
  const farW = Math.round(Math.max(200, Math.min(232, theirs.cards[0].x - 4)));
  const onTop = beside < POP_MIN;

  /** One icon of what is acting, as wide as a power up, and with its word. */
  const icon = PU * art;
  const tallIcon = icon + PU_LABEL(art);
  const corner = w - PAD - (mine.deck.x + mine.deck.w + GAP) >= icon;
  const foeX = theirs.deck.x + theirs.deck.w + GAP;
  const besidePause = foeX + icon <= w - (w < 768 ? PAUSE.w : PAUSE.wide);
  // Over the Mazo it leaves room for the arrow that says to draw from it, where my pop-up still fits above.
  const popUnder = (end: number) => end - tallIcon - GAP - POP_HALF;
  const clearOfArrow = mine.deck.y - PICK_RISE;
  const statusEnd = corner ? h - PAD : popUnder(clearOfArrow) - POP_HALF >= PAUSE.h ? clearOfArrow : mine.deck.y - GAP;

  return {
    vp,
    edge: Math.max(top - EDGE, farBottom - near * (1 + STACK) * FAR - EDGE),
    hand: mine.cards,
    foeHand: theirs.cards,
    piles,
    myDeck: mine.deck,
    foeDeck: theirs.deck,
    chin,
    notice: {
      far: strip,
      farW,
      near: onTop ? strip : corner ? middle : Math.min(middle, popUnder(statusEnd)),
      w: onTop ? Math.min(farW, 216) : Math.round(Math.min(216, beside)),
      top: onTop,
    },
    status: {
      mine: { right: PAD, bottom: h - statusEnd, w: corner ? icon : Math.max(icon, Math.round(beside)) },
      foe: besidePause ? { x: foeX, y: theirs.deck.y, w: icon } : { x: w - PAD - icon, y: PAUSE.h, w: icon },
    },
    power: set.power,
    rail,
  };
}
