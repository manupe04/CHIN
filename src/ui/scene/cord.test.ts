import { describe, expect, it } from 'vitest';
import { cordAt, cordPath } from './cord';

describe('cord', () => {
  it('is tied at both ends and lowest in the middle', () => {
    expect(cordAt(0, 136, 12)).toBe(0);
    expect(cordAt(135, 136, 12)).toBe(0);
    expect(cordAt(68, 136, 12)).toBe(12);
  });

  it('sags the same at both sides', () => {
    for (let x = 0; x < 136; x++) expect(cordAt(x, 136, 12)).toBe(cordAt(135 - x, 136, 12));
  });

  it('has no gap between columns, however steep it is', () => {
    const columns = [...cordPath(40, 60).matchAll(/M(\d+) (\d+)h1v(\d+)/g)].map((m) => m.slice(1).map(Number));
    expect(columns).toHaveLength(40);
    for (let i = 1; i < columns.length; i++) {
      const [, a, ha] = columns[i - 1];
      const [, b, hb] = columns[i];
      expect(Math.max(a, b)).toBeLessThanOrEqual(Math.min(a + ha, b + hb));
    }
  });
});
