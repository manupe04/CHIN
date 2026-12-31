import { afterEach, describe, expect, it } from 'vitest';
import { ALL_RIVALS } from '../bot/rivals';
import { REGIONS, rivalsOf } from '../torneo/regions';
import { i18n } from './i18n.svelte';

const sentences = (s: string) => s.match(/[.!?…](?=\s|$)/g)?.length ?? 0;

describe('the profile of the Rivales', () => {
  afterEach(() => {
    i18n.lang = 'es';
  });

  for (const lang of ['es', 'en'] as const) {
    it.each(ALL_RIVALS.map((r) => [r.name, r.id] as const))(`%s has a whole and short profile (${lang})`, (_name, id) => {
      i18n.lang = lang;
      const { from, story, blurb, weak } = i18n.rival(id);
      // trade, age and place
      expect(from).toMatch(lang === 'es' ? /^[^,.]+, \d\d años, de [^,.]+$/ : /^[^,.]+, \d\d, from [^,.]+$/);
      expect(sentences(story)).toBeGreaterThan(0);
      expect(sentences(story)).toBeLessThanOrEqual(2);
      expect(sentences(weak)).toBe(1);
      // Each one follows a label that ends in a colon, so it has none of its own.
      for (const line of [story, blurb, weak]) expect(line).not.toContain(':');
      // It has to fit a phone lying down without scrolling.
      expect(story.length).toBeLessThanOrEqual(160);
      expect(weak.length).toBeLessThanOrEqual(120);
    });
  }

  it('Tito reads as the owner approved him', () => {
    expect(i18n.rival('tito')).toMatchObject({
      from: 'Kiosquero, 58 años, de Villa Crespo',
      story: 'Atiende el mismo kiosco hace veinte años y todavía anota los fiados en un cuaderno. Viene al bodegón porque jugar no cuesta nada.',
      weak: 'Sacale ventaja temprano; cuando va perdiendo se pone lento y se le escapan más Chines.',
    });
  });

  it('counts the record in singular and plural', () => {
    expect(i18n.t.profileOf.record(2, 1)).toBe('2 ganadas, 1 perdida');
    expect(i18n.t.profileOf.record(1, 0)).toBe('1 ganada, 0 perdidas');
    i18n.lang = 'en';
    expect(i18n.t.profileOf.record(1, 2)).toBe('1 won, 2 lost');
  });

  it('writes every nickname with a capital letter', () => {
    for (const r of ALL_RIVALS) expect(r.nick).toMatch(/^((El|La) )?[A-ZÁÉÍÓÚÑ]/);
    expect(new Set(ALL_RIVALS.map((r) => r.nick)).size).toBe(ALL_RIVALS.length);
  });

  it('gives about half of the nicknames an "El" or "La", spread over every Región', () => {
    const withArticle = (rivals: { nick: string }[]) => rivals.filter((r) => /^(El|La) /.test(r.nick)).length;
    for (const { id } of REGIONS) {
      expect(withArticle(rivalsOf(id)), id).toBeGreaterThanOrEqual(3);
      expect(withArticle(rivalsOf(id)), id).toBeLessThanOrEqual(5);
    }
    expect(Math.abs(withArticle(ALL_RIVALS) - ALL_RIVALS.length / 2)).toBeLessThanOrEqual(4);
  });
});
