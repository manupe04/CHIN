import { describe, expect, it } from 'vitest';
import { PHOTO_ART_SIDE, PHOTO_PALETTE, photoGrid, pixelatePhoto } from './photo';

/** An RGBA picture painted by a function of the position. */
function picture(width: number, height: number, at: (x: number, y: number) => number[]) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([...at(x, y), 255].slice(0, 4), (y * width + x) * 4);
  return { data, width, height };
}

const colours = (data: Uint8ClampedArray) => {
  const out = new Set<string>();
  for (let i = 0; i < data.length; i += 4) out.add('#' + [...data.slice(i, i + 3)].map((n) => n.toString(16).padStart(2, '0')).join(''));
  return out;
};

describe('the pixelated own picture', () => {
  it('is 64 x 64, opaque and made only of palette colours', () => {
    const out = pixelatePhoto(picture(256, 256, (x, y) => [x, y, (x + y) / 2]));
    expect(PHOTO_ART_SIDE).toBe(64);
    expect(out).toHaveLength(64 * 64 * 4);
    expect(out.filter((_, i) => i % 4 === 3).every((a) => a === 255)).toBe(true);
    const found = [...colours(out)];
    expect(found.length).toBeGreaterThan(4);
    for (const colour of found) expect(PHOTO_PALETTE).toContain(colour);
  });

  it('keeps the centre square of a picture that is not square', () => {
    const wide = picture(300, 100, (x) => (x >= 100 && x < 200 ? [0x3a, 0x86, 0xc8] : [0xe2, 0x3b, 0x34]));
    expect([...colours(pixelatePhoto(wide))]).toEqual([...colours(pixelatePhoto(picture(100, 100, () => [0x3a, 0x86, 0xc8])))]);
  });

  it('can draw a picture smaller than the grid', () => {
    expect(pixelatePhoto(picture(20, 20, () => [255, 255, 255]))).toHaveLength(64 * 64 * 4);
  });

  it('draws 64 art pixels only in a box that holds them a whole number of times', () => {
    expect([32, 64, 96, 128, 192, 256].map(photoGrid)).toEqual([32, 64, 32, 64, 64, 64]);
    expect(photoGrid(0)).toBe(64);
  });
});
