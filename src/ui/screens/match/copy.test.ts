import { afterEach, describe, expect, it } from 'vitest';
import { RIVALS } from '../../../bot/bot';
import { i18n } from '../../../lib/i18n.svelte';

/** The words of the way into and out of a Partida (Rivals, Prep, Result). */
describe('match flow copy', () => {
  afterEach(() => {
    i18n.lang = 'es';
  });

  it('only Beba has result lines, for a win and a defeat, naming the person', () => {
    for (const lang of ['es', 'en'] as const) {
      i18n.lang = lang;
      expect(Object.keys(i18n.t.match.lines)).toEqual(['roxy']);
      expect(i18n.t.match.lines.roxy?.won('Ana')).toContain('Ana');
      expect(i18n.t.match.lines.roxy?.lost('Ana')).toContain('Ana');
    }
  });

  it('every Rival has a short name that starts its full name', () => {
    for (const r of RIVALS) expect(r.name.startsWith(i18n.t.match.short[r.id])).toBe(true);
  });

  it('a name that is too long says how many letters to remove', () => {
    i18n.lang = 'es';
    expect(i18n.t.match.nameLong(16, 1)).toContain('sobra 1');
    expect(i18n.t.match.nameLong(16, 3)).toContain('sobran 3');
    i18n.lang = 'en';
    expect(i18n.t.match.nameLong(16, 3)).toBe('Use 16 letters at most. Remove 3.');
  });
});
