import { describe, expect, it } from 'vitest';
import { MAX_DECKS } from '../../engine/types';
import { cardOn, faceMatrix, FAN_DEPTH, needsSpot, outline, PICK_RISE, pileFan, STACK, stackLift, stackRise, tableLayout, TAG_H, type Lying, type Place } from './layout';

// Landscape only: phones, the same inside its safe areas, tablets, computers and nearly square windows.
const VIEWPORTS = [
  '568x300',
  '667x320',
  '667x375',
  '740x360',
  '844x340',
  '844x390',
  '932x430',
  '726x369',
  '549x354',
  '549x299',
  '622x339',
  '1024x698',
  '1133x744',
  '1180x750',
  '1366x954',
  '1440x900',
  '1536x729',
  '1920x970',
  '1920x1080',
  '700x660',
  '1000x940',
].map((name) => {
  const [w, h] = name.split('x').map(Number);
  // The table doubles its art from 900 x 640 (see Table.svelte).
  return { name, w, h, art: w >= 900 && h >= 640 ? 2 : 1 };
});

/** Cards of one value in the biggest game: the most one position of a Mano can hold. */
const MOST = 4 * MAX_DECKS;

/** A point of the face source, taken through the CSS matrix3d (column major). */
function through(m: number[], x: number, y: number) {
  const w = m[3] * x + m[7] * y + m[15];
  return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w];
}

describe('a card lying on the table', () => {
  const vp = { x: 200, y: -600 };
  const card = cardOn(vp, 320, 500, 80);

  it('has side edges that run to the vanishing point', () => {
    for (const [bottom, top] of [
      [card.x + card.bl, card.x + card.tl],
      [card.x + card.br, card.x + card.tr],
    ]) {
      const slope = (top - bottom) / -card.h;
      expect(bottom + slope * (vp.y - (card.y + card.h))).toBeCloseTo(vp.x, 6);
    }
  });

  it('maps the upright card art onto its four corners', () => {
    const m = faceMatrix(card, 144, 200);
    const corners = [
      [0, 0, card.tl, 0],
      [144, 0, card.tr, 0],
      [144, 200, card.br, card.h],
      [0, 200, card.bl, card.h],
    ];
    for (const [sx, sy, x, y] of corners) {
      const [px, py] = through(m, sx, sy);
      expect(px).toBeCloseTo(x, 4);
      expect(py).toBeCloseTo(y, 4);
    }
  });
});

const inside = (p: Place, w: number, h: number) =>
  p.x >= 0 && p.y >= 0 && p.x + p.w <= w && p.y + p.h <= h;
// Cards on the same row slant alike, so their boxes may overlap while the cards do not: compare both level edges.
const edges = (p: Place & Partial<Lying>) => [
  [p.x + (p.tl ?? 0), p.x + (p.tr ?? p.w)],
  [p.x + (p.bl ?? 0), p.x + (p.br ?? p.w)],
];
const apart = (a: Place, b: Place) =>
  a.y + a.h <= b.y ||
  b.y + b.h <= a.y ||
  edges(a).every(([, right], i) => right <= edges(b)[i][0]) ||
  edges(b).every(([, right], i) => right <= edges(a)[i][0]);

describe.each(VIEWPORTS)('table layout at $name', ({ w, h, art }) => {
  const l = tableLayout({ w, h, art, reserve: 0 });
  const all = [...l.foeHand, l.foeDeck, ...l.piles, ...l.hand, l.myDeck, l.chin];

  it('keeps every piece on screen and off the others', () => {
    all.forEach((p) => expect(inside(p, w, h)).toBe(true));
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
  });

  it('draws the Rival\'s row smaller than the rest', () => {
    expect(l.foeHand[0].w).toBeLessThan(l.piles[0].w);
    expect(l.foeHand[0].w).toBeLessThan(l.hand[0].w);
  });

  it('keeps targets a thumb can hit', () => {
    [...l.piles, ...l.hand].forEach((p) => expect(Math.min(p.w, p.h)).toBeGreaterThanOrEqual(56));
    expect(Math.min(l.myDeck.w, l.myDeck.h)).toBeGreaterThanOrEqual(44);
    expect(l.chin.h).toBeGreaterThanOrEqual(48);
  });

  it('puts the Chin button on the middle of the table, between two Montones set alike around it', () => {
    const middle = (p: Place) => p.x + p.w / 2;
    // The middle of the table is the screen's, or right of it where the power ups need the room.
    const axis = l.vp.x;
    expect(axis).toBeGreaterThanOrEqual(w / 2);
    expect(middle(l.chin)).toBeCloseTo(axis, 6);
    expect(axis - middle(l.piles[0])).toBeCloseTo(middle(l.piles[1]) - axis, 6);
    expect(l.piles[0].x + l.piles[0].w).toBeLessThanOrEqual(l.chin.x);
    expect(l.piles[1].x).toBeGreaterThanOrEqual(l.chin.x + l.chin.w);
    l.piles.forEach((p) => expect(l.chin.y + l.chin.h / 2).toBeCloseTo(p.y + p.h / 2, 6));
  });

  it('lays each Mazo to the right of its owner\'s Mano, on the same row', () => {
    for (const [hand, deck] of [
      [l.hand, l.myDeck],
      [l.foeHand, l.foeDeck],
    ] as const) {
      const last = hand[hand.length - 1];
      expect(deck.x + deck.bl).toBeGreaterThan(last.x + last.br);
      expect(deck.y + deck.h).toBeCloseTo(last.y + last.h, 6);
    }
  });

  it('fans the Montones away from the button and keeps them on screen, shadow and all', () => {
    l.piles.forEach((p, i) => {
      for (let depth = 0; depth <= FAN_DEPTH; depth++) {
        const o = pileFan(i ? 1 : -1, depth, p.w);
        // The hard shadow of a card falls 3 px to the left and 5 px down.
        const [left, right] = [p.x + o.x - 3, p.x + p.w + o.x];
        expect(left).toBeGreaterThanOrEqual(0);
        expect(right).toBeLessThanOrEqual(w);
        if (i) expect(left).toBeGreaterThanOrEqual(l.chin.x + l.chin.w);
        else expect(right).toBeLessThanOrEqual(l.chin.x);
      }
    });
  });

  it('keeps a stack of equal cards in the room of its row, from 1 card to the most there can be', () => {
    const pilesEnd = Math.max(...l.piles.map((p) => p.y + p.h));
    for (let under = 0; under < MOST; under++) {
      for (const [hand, above] of [
        [l.hand, pilesEnd],
        [l.foeHand, 0],
      ] as const) {
        const { y, h: height } = hand[0];
        const rise = stackRise(under, height);
        expect(rise).toBeLessThanOrEqual(STACK * height);
        expect(y - rise).toBeGreaterThanOrEqual(above);
        const lifts = Array.from({ length: under }, (_, k) => stackLift(k, under, height));
        lifts.forEach((lift, k) => expect(lift).toBeLessThan(k ? lifts[k - 1] : rise + 0.001));
        if (under) expect(lifts[0]).toBeCloseTo(rise, 6);
      }
    }
  });

  it('shows what a Comodín asks for on its own card, clear of the tallest stack and of the arrow over it', () => {
    const highest = l.hand[0].y - stackRise(MOST - 1, l.hand[0].h) - PICK_RISE;
    for (const p of l.piles) {
      const top = p.y + needsSpot(p).y;
      expect(top).toBeGreaterThanOrEqual(p.y);
      expect(top + TAG_H).toBeLessThanOrEqual(highest);
    }
  });

  it('leaves the same roomy gap above and below the Montones', () => {
    const above = Math.min(...l.piles.map((p) => p.y)) - (l.foeHand[0].y + l.foeHand[0].h);
    const below = l.hand[0].y - Math.max(...l.piles.map((p) => p.y + p.h));
    expect(Math.abs(above - below)).toBeLessThanOrEqual(1);
    expect(above).toBeGreaterThanOrEqual(24 - 1e-6);
  });

  it('draws each empty position on the card\'s own outline, clear of its neighbours', () => {
    for (const row of [[...l.hand, l.myDeck], [...l.foeHand, l.foeDeck]]) {
      const shapes = row.map((p) => outline(p, 1).map((c) => ({ x: p.x + c.x, y: p.y + c.y })));
      // Far edge (corners 0 and 1) and near edge (3 and 2) both keep the air cards have.
      shapes.slice(1).forEach((next, i) => {
        expect(next[0].x - shapes[i][1].x).toBeGreaterThanOrEqual(4);
        expect(next[3].x - shapes[i][2].x).toBeGreaterThanOrEqual(4);
      });
      shapes.flat().forEach((c) => {
        expect(c.x).toBeGreaterThanOrEqual(4);
        expect(c.x).toBeLessThanOrEqual(w - 4);
      });
    }
  });

  it('keeps the name chips, the Mazo tags and the power up notices off the cards', () => {
    const plate = 44 * art + 8;
    const chips = [
      { x: 8, y: 6, w: Math.min(150, l.foeHand[0].x - 16), h: plate },
      { x: 8, y: h - 8 - plate, w: Math.min(150, l.hand[0].x - 24), h: plate },
    ];
    chips.forEach((c) => all.forEach((p) => expect(apart(c, p)).toBe(true)));
    // The Rival's "Mazo N" hangs 8 px under its card.
    const tag = { x: l.foeDeck.x, y: l.foeDeck.y + l.foeDeck.h - 12, w: l.foeDeck.w, h: 20 };
    l.piles.forEach((p) => expect(apart(tag, p)).toBe(true));
    // The Rival's lies over their own chip, at the top left; mine hangs right of the Montones.
    const far = { x: 0, y: l.notice.far - 30, w: l.notice.farW, h: 60 };
    // Where mine has no room there, it is a strip like the Rival's, left of the pause button.
    const near = l.notice.top
      ? { x: w - 64 - l.notice.w, y: l.notice.near - 30, w: l.notice.w, h: 60 }
      : { x: w - l.notice.w, y: l.notice.near - 54, w: l.notice.w, h: 108 };
    expect(l.notice.farW).toBeGreaterThanOrEqual(200);
    expect(l.notice.w).toBeGreaterThanOrEqual(92);
    for (const box of [far, near]) expect(inside(box, w, h)).toBe(true);
    [...all, l.rail!].filter((p) => !l.notice.top || ![...l.foeHand, l.foeDeck].includes(p as Lying)).forEach((p) => expect(apart(near, p)).toBe(true));
    // What is acting: one icon each, with its word, clear of everything else and of the pause button.
    const icon = { w: 44 * art, h: 44 * art + (art > 1 ? 32 : 22) };
    const { mine, foe } = l.status;
    const myIcon = { x: w - mine.right - icon.w, y: h - mine.bottom - icon.h, ...icon };
    const foeIcon = { ...foe, ...icon };
    const pause = { x: w - 56, y: 4, w: 48, h: 48 };
    for (const box of [myIcon, foeIcon]) {
      expect(inside(box, w, h)).toBe(true);
      [...all, l.rail!, pause].forEach((p) => expect(apart(box, p)).toBe(true));
    }
    expect(apart(myIcon, foeIcon)).toBe(true);
    if (!l.notice.top) expect(apart(myIcon, near)).toBe(true);
    // On the narrowest phones the Rival's may reach over their own first card for its moment, never past it.
    [...all, l.rail!].filter((p) => p !== l.foeHand[0]).forEach((p) => expect(apart(far, p)).toBe(true));
  });
});

describe('where the power ups, not the height, limit the cards', () => {
  const l = tableLayout({ w: 549, h: 299, art: 1, reserve: 0 });

  it('moves the table right, so power ups, cards and Mazo use the width', () => {
    expect(l.vp.x).toBeGreaterThan(549 / 2);
    expect(l.hand[0].w).toBeGreaterThanOrEqual(60);
    expect(l.foeHand[0].x + l.foeHand[3].x + l.foeHand[3].w).toBeCloseTo(2 * l.vp.x, 0);
    expect(l.myDeck.x + l.myDeck.w).toBeCloseTo(549 - 8, 6);
  });

  it('leaves the name chip room for a name on one line', () => {
    // The portrait and six letters.
    expect(l.hand[0].x - 16).toBeGreaterThanOrEqual(112);
  });

  it.each([
    [932, 430, 1],
    [667, 375, 1],
    [844, 390, 1],
    [1024, 698, 2],
    [1920, 970, 2],
  ])('changes nothing where the height is the limit, %ix%i', (w, h, art) => {
    expect(tableLayout({ w, h, art, reserve: 0 }).vp.x).toBe(w / 2);
  });
});

describe('table layout on a computer', () => {
  const l = tableLayout({ w: 1536, h: 729, art: 2, reserve: 0 });

  it('uses the height for big cards, and Montones at least as big as the Mano', () => {
    expect(l.hand[0].w).toBeGreaterThanOrEqual(150);
    expect(l.piles[0].w).toBeGreaterThanOrEqual(150);
    expect(l.piles[0].w).toBeGreaterThanOrEqual(l.hand[0].w * 0.95);
  });
});

describe('table layout on a phone', () => {
  it('draws the person\'s own cards at least at native width where there is height for it', () => {
    expect(tableLayout({ w: 667, h: 320, art: 1, reserve: 0 }).hand[0].w).toBeGreaterThanOrEqual(72);
  });

  it('keeps the Chin button a button, not a slab', () => {
    const l = tableLayout({ w: 667, h: 320, art: 1, reserve: 0 });
    expect(l.chin.w).toBeLessThanOrEqual(176);
    expect(l.chin.h).toBeLessThanOrEqual(92);
  });

  it('leaves the space the Mozo asks for free on top', () => {
    const l = tableLayout({ w: 844, h: 390, art: 1, reserve: 60 });
    [...l.foeHand, l.foeDeck, ...l.piles, ...l.hand].forEach((p) => expect(p.y).toBeGreaterThanOrEqual(60));
  });

  it('keeps a few px under the Mano in a lesson, for the guide\'s frame', () => {
    const l = tableLayout({ w: 667, h: 230, art: 1, reserve: 8 });
    expect(l.hand[0].y + l.hand[0].h).toBeLessThanOrEqual(230 - 12);
  });

  // The guide's box takes about 100 px of a lying phone.
  it.each([
    [568, 200],
    [667, 220],
    [932, 330],
  ])('still fits under a lesson guide, in %ix%i of table', (w, h) => {
    const l = tableLayout({ w, h, art: 1, reserve: 8 });
    const all = [...l.foeHand, l.foeDeck, ...l.piles, ...l.hand, l.myDeck, l.chin, l.rail!];
    all.forEach((p) => expect(inside(p, w, h)).toBe(true));
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
  });
});

describe.each(VIEWPORTS)('power ups beside the cards, $name', ({ w, h, art }) => {
  const plate = 44 * art + 8;

  it.each([1, 2, 3])('stand by the cards, centred on the rows, with %i of them', (powers) => {
    const l = tableLayout({ w, h, art, reserve: 0, powers });
    const rail = l.rail!;
    const right = rail.x + rail.w;
    expect(inside(rail, w, h)).toBe(true);
    expect(rail.w).toBeGreaterThanOrEqual(44);
    // The Rival's chip above, the person's below.
    const [top, bottom] = [plate + 14, h - plate - 14];
    expect(rail.y).toBeGreaterThanOrEqual(top);
    expect(rail.y + rail.h).toBeLessThanOrEqual(bottom);
    // One column whenever it fits between the two.
    const side = 44 * art;
    const column = powers * (side + (art > 1 ? 32 : 22) + 8) - 8;
    if (column <= bottom - top) expect(rail.w).toBe(side);
    // On the middle of the Montones, or as near as the chips let it.
    const mid = l.piles[0].y + l.piles[0].h / 2;
    expect(rail.y).toBeCloseTo(Math.max(top, Math.min(mid - rail.h / 2, bottom - rail.h)), 6);
    // Left of everything, and no farther from it than it has to be.
    const nearest = Math.min(l.hand[0].x, l.piles[0].x + pileFan(-1, FAN_DEPTH, l.piles[0].w).x) - 3;
    expect(right).toBeLessThanOrEqual(nearest - 6 + 1e-6);
    expect(nearest - right).toBeLessThanOrEqual(24 + 1e-6);
  });
});

describe('the power up of a lesson', () => {
  it.each([
    [667, 300, 1],
    [844, 300, 1],
    [1536, 560, 2],
  ])('is drawn twice as big when there is room, in %ix%i of table', (w, h, art) => {
    const l = tableLayout({ w, h, art, reserve: 8, powers: 1, big: true });
    expect(l.power).toMatchObject({ zoom: 2, side: 88 * art });
    l.hand.forEach((p) => expect(Math.min(p.w, p.h)).toBeGreaterThanOrEqual(56));
    l.hand.forEach((p) => expect(inside(p, w, h)).toBe(true));
  });

  it('keeps its size where twice would leave no room for the cards', () => {
    expect(tableLayout({ w: 667, h: 160, art: 1, reserve: 8, powers: 1, big: true }).power.zoom).toBe(1);
  });
});
