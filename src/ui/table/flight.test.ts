import { describe, expect, it, vi } from 'vitest';

// The legacy fit rule, as it would be on a shrunk canvas screen: the fluid table must not care.
vi.mock('../scene/fit', () => ({ currentFit: { layout: 'phone', n: 2, scale: 0.5 } }));

const { offset, place, snap, ap } = await import('./flight');

const box = (left: number, top: number, width: number, height: number) =>
  ({ getBoundingClientRect: () => ({ left, top, width, height }) }) as unknown as Element;

describe('table maths is in screen pixels', () => {
  it('measures distances as they are on screen, centre to centre', () => {
    expect(offset(box(100, 100, 40, 60), box(10, 20, 80, 120))).toEqual({ dx: 70, dy: 50, scale: 0.5 });
  });

  it('places a piece from the origin it is measured from', () => {
    expect(place(box(30, 50, 40, 60), box(10, 10, 0, 0))).toEqual({ x: 40, y: 70, w: 40, h: 60 });
  });

  it('rounds to whole pixels only', () => {
    expect([snap(3.4), ap(5)]).toEqual([3, 5]);
  });
});
