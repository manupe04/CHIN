import { describe, expect, it } from 'vitest';
import { BASICS, LESSONS } from '../../../game/tutorial';
import { i18n } from '../../../lib/i18n.svelte';
import { lessonCounts } from './lessons';
import { SECTIONS, linesOf, neighbours } from './sections';

describe('lessonCounts', () => {
  it('counts every lesson, split into the basic run and the optional ones', () => {
    expect(lessonCounts()).toEqual({ total: LESSONS.length, basics: BASICS.length, optional: LESSONS.length - BASICS.length });
    expect(lessonCounts().total).toBe(7);
  });
});

describe('rules sections', () => {
  for (const lang of ['es', 'en'] as const) {
    it(`prints every line of the ${lang} rules exactly once, in order`, () => {
      i18n.lang = lang;
      const body = i18n.t.rulesBody;
      const printed = SECTIONS.flatMap((s) => s.parts.flatMap((p) => linesOf(body, p)));
      expect(printed).toEqual(body.flatMap(([, lines]) => lines));
    });
  }

  it('keeps lines added to a rule later', () => {
    const body: [string, string[]][] = [['a', ['1', '2', '3']]];
    expect(linesOf(body, { rule: 0, from: 1 })).toEqual(['2', '3']);
    expect(linesOf(body, { rule: 4 })).toEqual([]);
  });

  it('gives every section its own id', () => {
    expect(new Set(SECTIONS.map((s) => s.id)).size).toBe(SECTIONS.length);
  });
});

describe('neighbours', () => {
  const ids = ['a', 'b', 'c'];
  it('gives the first no previous', () => {
    expect(neighbours(ids, 'a')).toEqual({ at: 0, prev: undefined, next: 'b' });
  });
  it('gives the middle both', () => {
    expect(neighbours(ids, 'b')).toEqual({ at: 1, prev: 'a', next: 'c' });
  });
  it('gives the last no next', () => {
    expect(neighbours(ids, 'c')).toEqual({ at: 2, prev: 'b', next: undefined });
  });
});
