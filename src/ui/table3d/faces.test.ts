import { describe, expect, it } from 'vitest';
import { faceKey, figureMark } from './faces';

describe('bodegón card faces', () => {
  it('figures keep the game marks: 10 a diamond, 11 two diamonds, 12 a crown', () => {
    expect(figureMark(10)).toBe('diamond');
    expect(figureMark(11)).toBe('diamonds');
    expect(figureMark(12)).toBe('crown');
  });

  it('numbers and the comodín carry no figure mark', () => {
    for (const v of [0, 1, 5, 9]) expect(figureMark(v)).toBe(null);
  });

  it('caches one face per value and suit', () => {
    expect(faceKey({ v: 7, s: 'oro' })).toBe(faceKey({ v: 7, s: 'oro' }));
    expect(faceKey({ v: 7, s: 'oro' })).not.toBe(faceKey({ v: 7, s: 'copa' }));
    expect(faceKey({ v: 1, s: 'oro' })).not.toBe(faceKey({ v: 11, s: 'oro' }));
  });
});
