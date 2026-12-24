import { describe, expect, it } from 'vitest';
import { MAX_DECKS } from '../../engine/types';
import { cardOn, faceMatrix, FAN_DEPTH, pileFan, STACK, stackLift, stackRise, tableLayout, type Lying, type Place } from './layout';

const VIEWPORTS = [
  { name: '360x640', w: 360, h: 640, art: 1 },
  { name: '390x844', w: 390, h: 844, art: 1 },
  { name: '474x642', w: 474, h: 642, art: 1 },
  { name: '1536x729', w: 1536, h: 729, art: 2 },
  { name: '1920x1080', w: 1920, h: 1080, art: 2 },
  { name: '1440x900', w: 1440, h: 900, art: 2 },
  { name: '844x390', w: 844, h: 390, art: 1 },
  { name: '851x581', w: 851, h: 581, art: 1 },
] as const;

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
    expect(middle(l.chin)).toBeCloseTo(w / 2, 6);
    expect(w / 2 - middle(l.piles[0])).toBeCloseTo(middle(l.piles[1]) - w / 2, 6);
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

  it('hangs the power up notices clear of the Montones and the button', () => {
    for (const [side, y] of [
      ['far', l.notice.far],
      ['near', l.notice.near],
    ] as const) {
      const box = { x: side === 'far' ? (l.notice.inset ?? 0) : w - l.notice.w, y: y - 26, w: l.notice.w, h: 52 };
      expect(inside(box, w, h)).toBe(true);
      [...l.piles, l.chin].forEach((p) => expect(apart(box, p)).toBe(true));
    }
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
  it('draws the person\'s own cards at least at native width, Mazo beside them', () => {
    expect(tableLayout({ w: 360, h: 640, art: 1, reserve: 0 }).hand[0].w).toBeGreaterThanOrEqual(72);
  });

  it('makes the Chin button smaller than the old slab', () => {
    const l = tableLayout({ w: 474, h: 642, art: 1, reserve: 0 });
    expect(l.chin.w).toBeLessThanOrEqual(176);
    expect(l.chin.h).toBeLessThanOrEqual(92);
  });

  it('leaves the space the Mozo asks for free on top', () => {
    const l = tableLayout({ w: 390, h: 844, art: 1, reserve: 230 });
    [...l.foeHand, l.foeDeck, ...l.piles, ...l.hand].forEach((p) => expect(p.y).toBeGreaterThanOrEqual(230));
  });

  it.each([
    [360, 420],
    [390, 600],
    [474, 420],
  ])('still fits under a lesson guide, in %ix%i of table', (w, h) => {
    const l = tableLayout({ w, h, art: 1, reserve: 8 });
    const all = [...l.foeHand, l.foeDeck, ...l.piles, ...l.hand, l.myDeck, l.chin];
    all.forEach((p) => expect(inside(p, w, h)).toBe(true));
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
  });
});

describe.each(VIEWPORTS.filter((v) => v.w > v.h))('power ups on a wide screen, $name', ({ w, h, art }) => {
  it.each([1, 2, 3])('stand at the left, clear of everything, with %i of them', (powers) => {
    const l = tableLayout({ w, h, art, reserve: 0, powers });
    const rail = l.rail!;
    const right = rail.x + rail.w;
    expect(inside(rail, w, h)).toBe(true);
    expect(rail.w).toBeGreaterThanOrEqual(44);
    l.hand.forEach((p) => expect(p.x - 3).toBeGreaterThanOrEqual(right));
    expect(l.piles[0].x + pileFan(-1, FAN_DEPTH, l.piles[0].w).x - 3).toBeGreaterThanOrEqual(right);
    // The Rival's plate above, the person's below, and the Rival's pop-up beside them.
    expect(rail.y).toBeGreaterThanOrEqual(44 * art + 14);
    expect(rail.y + rail.h).toBeLessThanOrEqual(h - 44 * art - 16);
    expect(l.notice.inset).toBeGreaterThanOrEqual(right);
  });
});

describe('the power up of a lesson', () => {
  it.each([
    [390, 660, 1],
    [474, 520, 1],
    [1536, 560, 2],
    [844, 300, 1],
  ])('is drawn twice as big when there is room, in %ix%i of table', (w, h, art) => {
    const l = tableLayout({ w, h, art, reserve: 8, powers: 1, big: true });
    expect(l.power).toMatchObject({ zoom: 2, side: 88 * art });
    l.hand.forEach((p) => expect(Math.min(p.w, p.h)).toBeGreaterThanOrEqual(56));
    l.hand.forEach((p) => expect(inside(p, w, h)).toBe(true));
  });

  it('keeps its size where twice would leave no room for the cards', () => {
    expect(tableLayout({ w: 360, h: 380, art: 1, reserve: 8, powers: 1, big: true }).power!.zoom).toBe(1);
  });
});
