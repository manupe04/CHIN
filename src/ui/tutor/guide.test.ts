import { describe, expect, it } from 'vitest';
import { step } from '../../engine/game';
import { tableFrom } from '../../engine/setup';
import type { Command } from '../../engine/types';
import { cueFor, lesson, LESSONS, type LessonId } from '../../game/tutorial';
import {
  afterDrop, ARROW_PATHS, boundsOf, hull, isPicked, litFor, moveAt, nextSelected, outset, placeArrow,
  type Lit, type Part, type Rect,
} from './guide';

const start = (id: Parameters<typeof lesson>[0]) => {
  const l = lesson(id);
  return { l, state: tableFrom(l.setup, l.options) };
};

describe('moves of a lesson', () => {
  it('counts two moves for a drag step and one for a tap step', () => {
    const total = (id: Parameters<typeof lesson>[0]) => moveAt(lesson(id).steps, 0, false).total;
    expect(['jugada', 'circular', 'comodin', 'apilar', 'reposicion', 'chin', 'power'].map((id) => total(id as never))).toEqual([
      2, 2, 4, 2, 2, 1, 1,
    ]);
  });

  it('goes from picking the card to placing it, and on to the next step', () => {
    const { steps } = lesson('comodin');
    expect(moveAt(steps, 0, false)).toEqual({ n: 1, total: 4, part: 'pick' });
    expect(moveAt(steps, 0, true)).toEqual({ n: 2, total: 4, part: 'place' });
    expect(moveAt(steps, 1, false)).toEqual({ n: 3, total: 4, part: 'pick' });
    expect(moveAt(steps, 1, true)).toEqual({ n: 4, total: 4, part: 'place' });
  });

  it('is a single tap when there is nothing to drag, and stays on the last move once the lesson is done', () => {
    expect(moveAt(lesson('reposicion').steps, 1, false)).toEqual({ n: 2, total: 2, part: 'tap' });
    expect(moveAt(lesson('reposicion').steps, 2, false).n).toBe(2);
  });
});

describe('what a move lights', () => {
  const framed = (lit: Lit[]) => lit.filter((x) => x.role === 'act').map((x) => x.sel);
  const seen = (lit: Lit[]) => lit.filter((x) => x.role === 'see').map((x) => x.sel);
  const first = (id: LessonId, part: Part) => {
    const { l, state } = start(id);
    return litFor(cueFor(l.steps[0], state)!, part, state.players[0]);
  };
  const slot = (n: number) => `.myhand .slot[data-slot="${n}"]`;

  it('frames one and only one piece in every stage of every lesson', () => {
    for (const l of LESSONS) {
      const state = tableFrom(l.setup, l.options);
      for (const [i, order] of l.solution.entries()) {
        const cue = cueFor(l.steps[i], state)!;
        const parts: Part[] = cue.kind === 'drag' ? ['pick', 'place'] : ['tap'];
        for (const part of parts) expect(framed(litFor(cue, part, state.players[0])), `${l.id} ${i} ${part}`).toHaveLength(1);
        step(state, { ...order, t: 0, p: 0 } as Command);
      }
    }
  });

  it('frames only the card to choose', () => {
    expect(first('jugada', 'pick')).toEqual([{ sel: slot(0), role: 'act' }]);
    expect(first('apilar', 'pick')).toEqual([{ sel: slot(0), role: 'act' }]);
  });

  it('then frames the destination and keeps the chosen card visible, without a frame', () => {
    const jugada = first('jugada', 'place');
    expect([framed(jugada), seen(jugada)]).toEqual([['.pile[data-pile="0"]'], [slot(0)]]);
    const apilar = first('apilar', 'place');
    expect([framed(apilar), seen(apilar)]).toEqual([[slot(1)], [slot(0)]]);
  });

  it('frames only the Mazo when drawing, not the empty positions', () => {
    expect(first('reposicion', 'tap')).toEqual([{ sel: '.mydeck', role: 'act' }]);
  });

  it('frames only the Chin button and keeps both equal cards visible', () => {
    const chin = first('chin', 'tap');
    expect([framed(chin), seen(chin)]).toEqual([['.chinbtn'], ['.pile[data-pile="0"]', '.pile[data-pile="1"]']]);
  });

  it('keeps a Comodín on a Montón visible while the card for it is chosen: its tag says what it asks for', () => {
    const { l, state } = start('comodin');
    step(state, { ...l.solution[0], t: 0, p: 0 } as Command);
    const pick = litFor(cueFor(l.steps[1], state)!, 'pick', state.players[0], state.piles);
    expect([framed(pick), seen(pick)]).toEqual([[slot(1)], ['.pile[data-pile="0"]']]);
  });

  it('frames only the power up, found by its id', () => {
    expect(first('power', 'tap')).toEqual([{ sel: '.power[data-id="cerrojo"]', role: 'act' }]);
  });
});

describe('the card the person has chosen', () => {
  const me = start('apilar').state.players[0];
  it('chooses, unchooses and clears on an Apilar, like the table', () => {
    expect(nextSelected(null, 0, me)).toBe(0);
    expect(nextSelected(0, 0, me)).toBeNull();
    expect(nextSelected(0, 1, me)).toBeNull(); // the two sevens stack
    expect(nextSelected(0, 2, me)).toBe(2);
  });

  it('goes to the second stage once chosen or while being dragged', () => {
    const { l, state } = start('jugada');
    const cue = cueFor(l.steps[0], state)!;
    expect(isPicked(cue, null, null)).toBe(false);
    expect(isPicked(cue, 0, null)).toBe(true);
    expect(isPicked(cue, null, 0)).toBe(true);
    expect(isPicked(cue, null, 2)).toBe(false);
  });

  it('goes back to the first stage when the card is let go in the wrong place', () => {
    const { l, state } = start('jugada');
    const cue = cueFor(l.steps[0], state)!;
    // On a Montón or another card the table lets go of it; on bare wood it stays as it was.
    expect(isPicked(cue, afterDrop(0, true), null)).toBe(false);
    expect(isPicked(cue, afterDrop(null, false), null)).toBe(false);
    expect(afterDrop(0, false)).toBe(0);
  });
});

describe('where the arrow goes', () => {
  const view = { w: 360, h: 460 };
  const block = { arrow: 51, label: { w: 170, h: 34 } };
  const overlap = (a: Rect, b: Rect) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inside = (r: Rect) => r.x >= 0 && r.y >= 0 && r.x + r.w <= view.w && r.y + r.h <= view.h;

  it('stays on screen and off the target wherever a card lies', () => {
    for (let x = 0; x <= view.w - 80; x += 20)
      for (let y = 0; y <= view.h - 90; y += 10) {
        const target = { x, y, w: 80, h: 90 };
        const spot = placeArrow(target, view, block, []);
        for (const r of [spot.arrow, spot.label]) {
          expect(inside(r), `${x},${y} ${spot.side}`).toBe(true);
          expect(overlap(r, target), `${x},${y} ${spot.side}`).toBe(0);
        }
        expect(overlap(spot.arrow, spot.label)).toBe(0);
      }
  });

  it('points down from above when there is room, with the arrow over the middle of the target', () => {
    const spot = placeArrow({ x: 20, y: 300, w: 80, h: 90 }, view, block, []);
    expect(spot.side).toBe('above');
    expect(Math.abs(spot.arrow.x + spot.arrow.w / 2 - 60)).toBeLessThan(1);
    expect(spot.arrow.y + spot.arrow.h).toBeLessThanOrEqual(300);
  });

  it('takes the free side when something lit is above', () => {
    const piles = { x: 40, y: 100, w: 280, h: 95 };
    expect(placeArrow({ x: 60, y: 210, w: 200, h: 60 }, view, block, [piles]).side).toBe('below');
  });

  it('never covers what has to stay visible', () => {
    // A phone: the Chin button between the two equal cards, and a chosen card above its destination.
    const chin = { x: 105, y: 190, w: 150, h: 70 };
    const piles = [
      { x: 16, y: 175, w: 80, h: 100 },
      { x: 264, y: 175, w: 80, h: 100 },
    ];
    const next = { x: 100, y: 300, w: 80, h: 100 };
    for (const [target, keep] of [[chin, piles], [next, [{ x: 16, y: 290, w: 80, h: 100 }]]] as [Rect, Rect[]][]) {
      const spot = placeArrow(target, view, block, [], keep);
      for (const r of [spot.arrow, spot.label]) for (const k of [target, ...keep]) expect(overlap(r, k), spot.side).toBe(0);
    }
  });

  it('draws the arrow on a whole-pixel grid with an outline', () => {
    expect(ARROW_PATHS.map((p) => p.part)).toEqual(['ink', 'face', 'light']);
    for (const p of ARROW_PATHS) expect(p.d).toMatch(/^(M\d+ \d+h\d+v1h-\d+z)+$/);
  });
});

describe('arrow label near the edges', () => {
  const view = { w: 844, h: 276 };
  const block = { arrow: 51, label: { w: 170, h: 34 } };

  it('keeps a margin from the edge of the table', () => {
    const spot = placeArrow({ x: 8, y: 150, w: 80, h: 90 }, view, block, []);
    expect(spot.label.x).toBe(4);
  });

  it('moves the label out beside the arrow when above it would cover something lit', () => {
    const target = { x: 300, y: 170, w: 80, h: 90 };
    const lit = [
      { x: 300, y: 40, w: 100, h: 90 },
      { x: 180, y: 130, w: 114, h: 60 },
      { x: 384, y: 100, w: 300, h: 176 },
    ];
    const { label, side } = placeArrow(target, view, block, lit);
    expect([side, label.y]).toEqual(['left', 198]);
  });
});

describe('the frame hugs its piece', () => {
  // A card lying in perspective: the far edge is shorter.
  const card = [
    { x: 10, y: 0 },
    { x: 90, y: 0 },
    { x: 100, y: 100 },
    { x: 0, y: 100 },
  ];

  it('follows the outline of the cards, and nothing more', () => {
    const under = card.map((p) => ({ x: p.x - 4, y: p.y - 3 }));
    expect(hull(card)).toHaveLength(4);
    expect(hull([...card, ...under])).toHaveLength(6);
    expect(boundsOf(hull([...card, ...under]))).toEqual({ x: -4, y: -3, w: 104, h: 103 });
  });

  it('grows the same distance from every side, keeping the slant', () => {
    const out = boundsOf(outset(hull(card), 5));
    expect([out.y, out.h]).toEqual([-5, 110]);
    expect(out.x).toBeGreaterThan(-12);
    expect(outset(hull(card), 0)).toEqual(hull(card));
  });
});
