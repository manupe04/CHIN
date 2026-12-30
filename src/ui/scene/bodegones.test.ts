import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REGIONS } from '../../torneo/regions';
import { BODEGONES, KIT, bodegonColours } from './bodegones';

const away = REGIONS.map((r) => r.id).filter((id) => id !== 'buenos-aires');
const bright = (hex: string) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => (Math.max(bright(a), bright(b)) + 0.05) / (Math.min(bright(a), bright(b)) + 0.05);

describe('the Bodegón of each Región', () => {
  it('there is one for every Región after Buenos Aires', () => {
    expect(Object.keys(BODEGONES)).toEqual(away);
  });

  for (const id of away)
    it(`${id} has every piece, at its size, with its source for Pixelorama`, () => {
      for (const [piece, { w, h }] of Object.entries(KIT)) {
        const png = `src/assets/pixel/bodegones/${id}/${piece}.png`;
        expect(existsSync(png), png).toBe(true);
        const bytes = readFileSync(png);
        expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], png).toEqual([w, h]);
        expect(existsSync(`design/pixel/sources/bodegones/${id}/${piece}.pxo`), piece).toBe(true);
      }
    });

  it('text reads on every wall', () => {
    for (const { wall } of Object.values(BODEGONES)) {
      const [deep, base, panel, light] = wall;
      for (const c of [deep, base, panel]) expect(contrast('#fffaf0', c), c).toBeGreaterThan(7);
      expect(contrast('#fffaf0', light), light).toBeGreaterThan(4.5);
      expect(contrast('#f6c83a', base), base).toBeGreaterThan(4.5);
    }
  });

  it('gives the colours of a Región to what is inside, and none for Buenos Aires', () => {
    expect(bodegonColours('cuyo')).toContain('--wall-800:#2e1d4e');
    expect(bodegonColours('cuyo')).toContain('--c-plain-bg:#2e1d4e');
    expect(bodegonColours('buenos-aires')).toBeUndefined();
    expect(bodegonColours(null)).toBeUndefined();
  });
});
