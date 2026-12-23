import { describe, expect, it } from 'vitest';
import { POWER_KINDS } from '../../../engine/types';
import { KIND_BADGES } from '../../icons';

const INK = '#1a100c';

/** The ink pixels of a 14 x 14 badge, without its 1 px outline. */
function glyph(d: string): [number, number][] {
  const pixels: [number, number][] = [];
  for (const [, x, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g))
    for (let i = 0; i < Number(w); i++) pixels.push([Number(x) + i, Number(y)]);
  return pixels.filter(([x, y]) => x > 0 && x < 13 && y > 0 && y < 13);
}

describe('kind badges', () => {
  it.each(POWER_KINDS)('centres the %s glyph in its box, mirrored left to right', (kind) => {
    const pixels = glyph(KIND_BADGES[kind].find((layer) => layer.fill === INK)!.d);
    const xs = pixels.map(([x]) => x);
    const ys = pixels.map(([, y]) => y);
    expect(Math.min(...xs) + Math.max(...xs)).toBe(13);
    expect(Math.min(...ys) + Math.max(...ys)).toBe(13);
    const set = new Set(pixels.map(([x, y]) => `${x},${y}`));
    for (const [x, y] of pixels) expect(set.has(`${13 - x},${y}`), `${x},${y}`).toBe(true);
  });
});
