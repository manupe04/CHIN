import { describe, expect, it } from 'vitest';
import { CANVAS, fitFor } from './fit';

/** The frame as it ends up on screen, in CSS px. */
const drawn = (w: number, h: number) => {
  const f = fitFor(w, h);
  const c = CANVAS[f.layout];
  return { ...f, width: c.w * f.n * f.scale, height: c.h * f.n * f.scale };
};

describe('fitFor (the one sizing rule)', () => {
  it('uses the phone canvas in portrait and the wide canvas in landscape', () => {
    expect(fitFor(390, 844).layout).toBe('phone');
    expect(fitFor(844, 390).layout).toBe('wide');
    expect(fitFor(1440, 900).layout).toBe('wide');
    // A square window counts as portrait, like the CSS `orientation` media query.
    expect(fitFor(800, 800).layout).toBe('phone');
  });

  it('keeps an integer density and no scaling when the canvas fits exactly', () => {
    expect(fitFor(390, 844)).toEqual({ layout: 'phone', n: 1, scale: 1 });
    expect(fitFor(1440, 900)).toEqual({ layout: 'wide', n: 2, scale: 1 });
  });

  it('keeps the integer density, with bands, when the spare room is small', () => {
    expect(fitFor(412, 915)).toEqual({ layout: 'phone', n: 1, scale: 1 });
    expect(fitFor(1920, 969)).toEqual({ layout: 'wide', n: 2, scale: 1 });
  });

  it('scales the frame down when the canvas does not fit', () => {
    const small = fitFor(360, 640);
    expect(small.n).toBe(1);
    expect(small.scale).toBeCloseTo(640 / 844, 5);
    const landscape = fitFor(844, 390);
    expect(landscape.n).toBe(1);
    expect(landscape.scale).toBeCloseTo(390 / 450, 5);
  });

  it('renders at the next density and scales down when an integer would waste the screen', () => {
    const full = fitFor(1920, 1080);
    expect(full.n).toBe(3);
    expect(full.scale).toBeCloseTo(0.8, 5);
  });

  it('never crops and never overflows, at any size', () => {
    const sizes = [
      [360, 640], [375, 667], [390, 844], [412, 915], [430, 932], [768, 1024], [820, 1180],
      [844, 390], [915, 412], [1024, 768], [1280, 720], [1366, 768], [1440, 900], [1536, 864], [1920, 1080], [2560, 1440],
    ];
    for (const [w, h] of sizes) {
      const d = drawn(w, h);
      expect(Number.isInteger(d.n) && d.n >= 1, `${w}x${h} density`).toBe(true);
      expect(d.scale, `${w}x${h} scale`).toBeGreaterThan(0);
      expect(d.scale, `${w}x${h} scale`).toBeLessThanOrEqual(1);
      expect(d.width, `${w}x${h} width`).toBeLessThanOrEqual(w + 0.001);
      expect(d.height, `${w}x${h} height`).toBeLessThanOrEqual(h + 0.001);
    }
  });

  it('falls back to the plain phone frame for an empty viewport', () => {
    expect(fitFor(0, 0)).toEqual({ layout: 'phone', n: 1, scale: 1 });
  });
});
