import { afterEach, describe, expect, it } from 'vitest';
import { ALL_RIVALS } from '../../../bot/rivals';
import { i18n } from '../../../lib/i18n.svelte';

/** The words of the way into and out of a Partida (Rivals, Prep, Result). */
describe('match flow copy', () => {
  afterEach(() => {
    i18n.lang = 'es';
  });

  it('every Rival has something to say before and after the Partida, short enough for a phone', () => {
    for (const lang of ['es', 'en'] as const) {
      i18n.lang = lang;
      for (const { id } of ALL_RIVALS) {
        const { blurb, intro, won, lost } = i18n.rival(id);
        for (const line of [blurb, intro('Ana'), won('Ana'), lost('Ana')]) {
          expect(line.length, id).toBeGreaterThan(0);
          expect(line.length, `${id}: ${line}`).toBeLessThanOrEqual(100);
        }
      }
    }
  });

  it('every Rival has a short name that starts its full name', () => {
    for (const r of ALL_RIVALS) expect(r.name.startsWith(i18n.rival(r.id).short)).toBe(true);
  });
});
