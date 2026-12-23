import { describe, expect, it } from 'vitest';
import { tableFrom } from '../../engine/setup';
import { cueFor, lesson } from '../../game/tutorial';
import { ARROW_PATHS, litFor, moveAt, nextSelected, placeArrow, type Rect } from './guide';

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
  it('lights the card and its Montón, in order', () => {
    const { l, state } = start('jugada');
    const cue = cueFor(l.steps[0], state)!;
    expect(litFor(cue, 'pick', state.players[0])).toEqual([
      { sel: '.myhand .slot[data-slot="0"]', role: 'act', order: 1 },
      { sel: '.pile[data-pile="0"]', role: 'next', order: 2 },
    ]);
    expect(litFor(cue, 'place', state.players[0])).toEqual([
      { sel: '.myhand .slot[data-slot="0"]', role: 'from', order: 1 },
      { sel: '.pile[data-pile="0"]', role: 'act', order: 2 },
    ]);
  });

  it('lights both cards of an Apilar', () => {
    const { l, state } = start('apilar');
    expect(litFor(cueFor(l.steps[0], state)!, 'pick', state.players[0]).map((x) => x.sel)).toEqual([
      '.myhand .slot[data-slot="0"]',
      '.myhand .slot[data-slot="1"]',
    ]);
  });

  it('lights the Mazo and the empty positions it fills', () => {
    const { l, state } = start('reposicion');
    expect(litFor(cueFor(l.steps[0], state)!, 'tap', state.players[0])).toEqual([
      { sel: '.mydeck', role: 'act', order: 1 },
      { sel: '.myhand .slot[data-slot="1"]', role: 'next', order: 2 },
      { sel: '.myhand .slot[data-slot="3"]', role: 'next' },
    ]);
  });

  it('keeps both Montones readable while calling Chin', () => {
    const { l, state } = start('chin');
    expect(litFor(cueFor(l.steps[0], state)!, 'tap', state.players[0])).toEqual([
      { sel: '.chinbtn', role: 'act' },
      { sel: '.pile[data-pile="0"]', role: 'see' },
      { sel: '.pile[data-pile="1"]', role: 'see' },
    ]);
  });

  it('lights the power up slot by its id', () => {
    const { l, state } = start('power');
    expect(litFor(cueFor(l.steps[0], state)!, 'tap', state.players[0])).toEqual([{ sel: '.power[data-id="cerrojo"]', role: 'act' }]);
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
