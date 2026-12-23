import { describe, expect, it } from 'vitest';
import { ALL_POWERS, POWER_KIND, POWER_KINDS } from '../../../engine/types';
import { firstOfKind, PAGES, positionOf, step } from './pager';

describe('catalogue pages', () => {
  it('has one page per power up, grouped Ataque, Defensa, Ventaja', () => {
    expect([...PAGES].sort()).toEqual([...ALL_POWERS].sort());
    const kinds = PAGES.map((id) => POWER_KINDS.indexOf(POWER_KIND[id]));
    expect(kinds).toEqual([...kinds].sort((a, b) => a - b));
  });

  it('counts the position from 1', () => {
    expect(positionOf(PAGES[0])).toBe(1);
    expect(positionOf(PAGES[PAGES.length - 1])).toBe(ALL_POWERS.length);
  });

  it('steps to the neighbours and wraps at both ends', () => {
    expect(step(PAGES[0], 1)).toBe(PAGES[1]);
    expect(step(PAGES[1], -1)).toBe(PAGES[0]);
    expect(step(PAGES[0], -1)).toBe(PAGES[PAGES.length - 1]);
    expect(step(PAGES[PAGES.length - 1], 1)).toBe(PAGES[0]);
  });

  it('jumps to the first page of a kind', () => {
    expect(firstOfKind('ataque')).toBe(PAGES[0]);
    expect(firstOfKind('defensa')).toBe('escudo');
    expect(firstOfKind('ventaja')).toBe('ojo');
  });
});
