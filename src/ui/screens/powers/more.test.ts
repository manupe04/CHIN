import { describe, expect, it } from 'vitest';
import { hasMore } from './more';

describe('hasMore: whether a scroller still hides text below', () => {
  const box = (scrollTop: number, scrollHeight: number, pad = 12) => ({ scrollTop, clientHeight: 200, scrollHeight, pad });

  it('says no when the content fits', () => expect(hasMore(box(0, 200))).toBe(false));
  it('says no when only the bottom padding is out of view', () => expect(hasMore(box(0, 212))).toBe(false));
  it('says yes when text is below the edge', () => expect(hasMore(box(0, 230))).toBe(true));
  it('says no once scrolled to the end, fractions included', () => expect(hasMore(box(299.5, 500))).toBe(false));
});
