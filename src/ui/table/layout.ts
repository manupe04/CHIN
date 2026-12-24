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
  /** How many power ups the person holds; 3 unless said. */
  powers?: number;
  /** Draw those twice as big where there is room (the lesson of the power ups). */
  big?: boolean;
}

export interface TableLayout {
  /** A screen wider than tall: the seats go to the corners and the pop-ups to the sides of the Montones. */
  wide: boolean;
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
  /** Top of the person's name and power ups, on a phone. */
  seat: number;
  /**
   * The power up pop-ups: the middle row of the Rival's (`far`) and of the person's (`near`), and how wide they can
   * be. On a wide screen both hang beside the Montones (the Rival's `inset` past the rail); on a phone they lie in
   * the bands between the rows (`band`).
   */
  notice: { far: number; near: number; w: number; band: boolean; inset: number };
  /** The frame of a power up: its whole zoom over the art, its side, and the columns of the `rail`. */
  power: { zoom: number; side: number; cols: number };
  /** The column of the person's power ups at the left of a wide screen, above their plate. */
  rail: Place | null;
}

/** Room kept from the screen edges, between cards, and under a row that has a tag. */
const PAD = 8;
const GAP = 6;
const TAG = 26;
/** Pause and the Rival's slots, along the top of a phone. */
const HUD = 56;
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

/* A phone: its width is what limits the cards, so the row of the Mano gives up what it can to them. */
const PHONE_PAD = 6;
const PHONE_GAP = 4;
/** Between the Mano and its Mazo. */
const DECK_GAP = 6;
/** Room beside the Montones for the tag hanging under them. */
const SIDE = 16;
/** Between a Montón and the Chin button on a phone, and on a wide screen. */
const CHIN_GAP = 8;
const CHIN_GAP_WIDE = 24;
/** The narrowest button its word at twice its size fits in, and the widest one a phone gets. */
const CHIN_MIN = 150;
const CHIN_MAX = 160;
/** The least height the two bands of a phone need to hold a power up pop-up. */
const BAND_FAR = 60;
const BAND_NEAR = 64;

/** Room beside a Montón of `width` on a phone, for its tag and its fan. */
const beside = (width: number) => Math.max(SIDE, Math.ceil(pileFan(1, FAN_DEPTH, width).x) + SHADOW + 1);

/** A power up's frame at the art's own size, the gap between two, and the room for the word under one. */
const PU = 44;
const PU_GAP = 8;
const PU_LABEL = (art: number) => (art > 1 ? 32 : 20);

/** A phone's Mazo is drawn narrower than the cards of the Mano, and never under a thumb's width. */
const phoneDeck = (cw: number) => Math.max(44, Math.round(cw * 0.55));

/** Everything on the table for a viewport: the biggest cards that fit, then the spare height between the rows. */
export function tableLayout({ w, h, art, reserve, powers = 3, big = false }: TableInput): TableLayout {
  const wide = w >= 640 && w > h * 1.2;
  const cx = w / 2;
  const top = reserve || (wide ? PAD : HUD);
  /** A name chip: the portrait in its outline. */
  const plate = PU * art + 8;
  const air = wide && h >= 560 ? 24 : 10;
  // A short phone or a lesson has no height to keep for the pop-ups.
  const loose = !wide && !reserve && h >= 560;
  const bandFar = loose ? BAND_FAR : air;
  const bandNear = loose ? BAND_NEAR : air;

  /** The Montones for a Mano of `cw`: as big as it on a wide screen, and what the button leaves on a phone. */
  const pileW = (cw: number) =>
    wide
      ? cw
      : Math.min(
          Math.round(cw * 1.05),
          Math.floor((w - 2 * SIDE - (CHIN_MIN + 2 * CHIN_GAP) / 0.9) / 2),
          // Where the fan is wider than the tag, it takes its room from the Montones themselves.
          Math.floor((w - 2 * (SHADOW + 2) - (CHIN_MIN + 2 * CHIN_GAP) / 0.9) / (2 + FAN_DEPTH / 12)),
        );
  const chinHeight = (pile: number) => Math.max(56, Math.min(Math.round(tall(pile) * 0.9), wide ? (art > 1 ? 112 : 80) : 84));
  const midHeight = (cw: number) => Math.max(tall(pileW(cw)), chinHeight(pileW(cw))) + TAG;

  /** The power ups at `zoom`: on a wide screen a column over the plate, two where the table is too short for one. */
  const powerSet = (zoom: number) => {
    const side = PU * art * zoom;
    const step = side + PU_LABEL(art) + PU_GAP;
    const bottom = h - PAD - plate - GAP;
    // The Rival's chip is over the column, except in a lesson, which hides it.
    const free = bottom - (reserve || PAD + plate + GAP);
    const cols = wide && powers > 1 && powers * step - PU_GAP > free ? 2 : 1;
    const height = Math.ceil(powers / cols) * step - PU_GAP;
    const rail: Place | null =
      wide && powers ? { x: 2 * PAD, y: bottom - height, w: cols * (side + PU_GAP) - PU_GAP, h: height } : null;
    return { power: { zoom, side, cols }, rail, room: !rail || height <= free };
  };

  /** The biggest cards that fit with the power ups at `zoom`. */
  const solve = (zoom: number) => {
    const set = powerSet(zoom);
    const seatH = wide ? 0 : Math.max(PU * art + 24, powers ? set.power.side + PU_LABEL(art) : 0);
    /** Height the rows take with the person's cards `cw` wide. */
    const rows = (cw: number) => {
      const near = tall(cw);
      const room = near * STACK;
      const far = (room + near) * FAR;
      const own = room + near;
      return wide
        ? top + far + air + midHeight(cw) + air + own + PAD
        : top + far + bandFar + midHeight(cw) + bandNear + own + air + seatH + PAD;
    };
    /** Width the person's row takes: four cards and the Mazo. */
    const across = (cw: number) => 4 * cw + 3 * PHONE_GAP + DECK_GAP + phoneDeck(cw);
    /** A wide screen centres the Mano, which must stop short of the power ups. */
    const covers = (cw: number) => !!set.rail && cx - 2 * cw - 1.5 * GAP - SHADOW < set.rail.x + set.rail.w + GAP;
    let cw = wide ? Math.floor(Math.min(104 * art, (w / 2 - PAD - 20 - 1.5 * GAP) / 3)) : 100 * art;
    while (cw > 40 && (rows(cw) > h || (wide ? covers(cw) : across(cw) > w - 2 * PHONE_PAD))) cw--;
    return { ...set, cw, seatH, rows, fits: set.room && rows(cw) <= h };
  };
  const plain = solve(1);
  const twice = big ? solve(2) : null;
  // Twice the size only where the cards do not pay for it below their own art.
  const { cw, seatH, rows, power, rail } = twice?.fits && twice.cw >= Math.min(plain.cw, CARD_W) ? twice : plain;

  const near = tall(cw);
  const room = near * STACK;
  const spare = Math.max(0, h - rows(cw));
  const gap = wide ? GAP : PHONE_GAP;

  const farBottom = top + spare * (wide ? 0.2 : 0.15) + (room + near) * FAR;
  const midTop = farBottom + (wide ? air + spare * 0.3 : bandFar + spare * 0.35);
  const pw = pileW(cw);
  const rowH = midHeight(cw) - TAG;
  const midBottom = midTop + (rowH + tall(pw)) / 2;
  const nearBottom = midTop + rowH + TAG + (wide ? air + spare * 0.3 : bandNear + spare * 0.35) + room + near;
  const seat = nearBottom + air + (wide ? 0 : spare * 0.15);
  // The row of the Rival is FAR times the size of the person's, which fixes where the eye is.
  const vp = { x: cx, y: (farBottom - FAR * nearBottom) / (1 - FAR) };

  /** Four cards of `width` side by side, `between` apart, on the row whose near edge is `bottom`. */
  const fan = (bottom: number, middle: number, width: number, between: number) =>
    [-1.5, -0.5, 0.5, 1.5].map((i) => cardOn(vp, middle + i * (width + between), bottom, width));

  /** A Mano and its Mazo to the right. A wide screen centres the Mano; a phone centres the two together. */
  const seatRow = (bottom: number, width: number, between: number, deckW: number, deckGap: number) => {
    const span = 4 * width + 3 * between;
    const middle = wide ? cx : cx - (deckGap + deckW) / 2;
    return {
      cards: fan(bottom, middle, width, between),
      deck: cardOn(vp, middle + span / 2 + deckGap + deckW / 2, bottom, deckW),
    };
  };
  const mine = seatRow(nearBottom, cw, gap, wide ? cw : phoneDeck(cw), wide ? 20 : DECK_GAP);
  // The Rival's Mazo is not tapped, so on a phone it stays as big as their cards.
  const theirs = seatRow(farBottom, cw * FAR, gap * FAR, cw * FAR, wide ? 12 : DECK_GAP);

  // The button stays on the middle of the table and the Montones move out until their slanted sides clear it.
  const narrow = (midBottom - tall(pw) - vp.y) / (midBottom - vp.y);
  const chinGap = wide ? CHIN_GAP_WIDE : CHIN_GAP;
  const chinH = chinHeight(pw);
  const chinW = wide
    ? art > 1
      ? 208
      : 164
    : // Under 64 px the word is drawn at its own size, and needs far less room.
      Math.min(chinH < 64 ? 120 : CHIN_MAX, Math.floor((w - 2 * beside(pw) - 2 * pw) * narrow - 2 * chinGap));
  const apart = pw / 2 + (chinW / 2 + chinGap) / narrow;
  const piles = [-1, 1].map((side) => cardOn(vp, cx + side * apart, midBottom, pw));
  const chin = { x: cx - chinW / 2, y: midBottom - tall(pw) / 2 - chinH / 2, w: chinW, h: chinH };

  const inset = rail ? rail.x + rail.w + 4 : 0;
  const notice = wide
    ? {
        far: piles[0].y + piles[0].h / 2,
        near: piles[0].y + piles[0].h / 2,
        w: Math.round(Math.min(216, Math.max(92, piles[0].x - PAD - inset))),
        band: false,
        inset,
      }
    : {
        far: (farBottom + PAD + midBottom - tall(pw)) / 2,
        near: (midBottom + nearBottom - near) / 2,
        w: Math.min(232, w - 2 * PAD),
        band: true,
        inset: 0,
      };

  return {
    wide,
    vp,
    edge: Math.max(top - air, farBottom - near * FAR - room * FAR - air),
    hand: mine.cards,
    foeHand: theirs.cards,
    piles,
    myDeck: mine.deck,
    foeDeck: theirs.deck,
    chin,
    seat,
    notice,
    power,
    rail,
  };
}
