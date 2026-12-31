import { afterEach, describe, expect, it } from 'vitest';
import { ALL_RIVALS } from '../bot/rivals';
import { ALL_POWERS } from '../engine/types';
import tutorial from '../game/tutorial-text.json';
import { BACKDROPS, BEARDS, BODIES, CLOTHS, EXTRAS, FACES, GLASSES, HAIRS, HAIR_COLORS, HATS, PRIZE_BACKDROPS, PRIZE_HATS, SPECIAL_BODIES } from '../avatar/avatar';
import { i18n } from './i18n.svelte';

/** Every piece of text under a value: strings, lists and nested groups. Functions are called with sample arguments. */
function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') return texts(value('Ana', 'Cerrojo'));
  if (value && typeof value === 'object') return Object.values(value).flatMap(texts);
  return [];
}

const all = (lang: 'es' | 'en') => {
  i18n.lang = lang;
  return [...texts(i18n.t), ...ALL_RIVALS.flatMap((r) => texts(i18n.rival(r.id))), ...ALL_POWERS.flatMap((id) => texts(i18n.power(id))), ...texts(tutorial[lang])];
};

describe('bodegón vocabulary', () => {
  afterEach(() => {
    i18n.lang = 'es';
  });

  it('no Spanish text mentions the hotel world any more', () => {
    for (const s of all('es')) expect(s).not.toMatch(/hotel|conserje|huésped|croupier|lobby|servicio express|niebla/i);
  });

  it('no English text mentions the hotel world any more', () => {
    for (const s of all('en')) expect(s).not.toMatch(/hotel|concierge|guest|croupier|lobby|express service|\bfog\b/i);
  });

  it('the game is CHIN CHIN in both languages', () => {
    i18n.lang = 'es';
    expect(i18n.t.title).toBe('CHIN CHIN');
    i18n.lang = 'en';
    expect(i18n.t.title).toBe('CHIN CHIN');
  });

  it('the nameless player is the Parroquiano and the tutorial is offered at the bodegón', () => {
    i18n.lang = 'es';
    expect(i18n.t.guest).toBe('Parroquiano');
    expect(i18n.t.tutOffer).toBe('¿Primera vez en el bodegón?');
    expect(tutorial.es.intro).toContain('Soy el Mozo');
  });

  it('the tag of a Comodín joins its two values with a word', () => {
    i18n.lang = 'es';
    expect(i18n.t.needs(6, 10)).toBe('pide 6 o 10');
    expect(i18n.t.needs(6, 8)).toBe('pide 6 u 8');
    expect(i18n.t.needs(7, 11)).toBe('pide 7 u 11');
    expect(i18n.t.needs(6)).toBe('pide 6');
    i18n.lang = 'en';
    expect(i18n.t.needs(6, 8)).toBe('needs 6 or 8');
    expect(i18n.t.needs(6)).toBe('needs 6');
  });

  it('the power ups carry their bodegón names and keep their ids', () => {
    i18n.lang = 'es';
    expect(ALL_POWERS.map((id) => i18n.power(id).name)).toEqual([
      'Estocada',
      'Escudo del Mozo',
      'Ojo del Timbero',
      'Cerrojo',
      'Campanazo',
      'Humo del Salón',
      'Espejismo',
      'Barajar',
    ]);
  });

  it('every power up has a name, a one-liner and a description in both languages', () => {
    for (const lang of ['es', 'en'] as const) {
      i18n.lang = lang;
      for (const id of ALL_POWERS) for (const s of texts(i18n.power(id))) expect(s.length, `${lang} ${id}`).toBeGreaterThan(3);
    }
  });

  it('both languages name every avatar piece and no theme or felt is left', () => {
    for (const lang of ['es', 'en'] as const) {
      i18n.lang = lang;
      const t = i18n.t;
      expect(Object.keys(t.faces)).toEqual([...FACES]);
      expect(Object.keys(t.hairs)).toEqual([...HAIRS]);
      expect(Object.keys(t.beards)).toEqual([...BEARDS]);
      expect(Object.keys(t.hats)).toEqual([...HATS, ...PRIZE_HATS]);
      expect(Object.keys(t.glasses)).toEqual([...GLASSES]);
      expect(Object.keys(t.extras)).toEqual([...EXTRAS]);
      expect(Object.keys(t.bodies)).toEqual([...BODIES, ...SPECIAL_BODIES]);
      expect(Object.keys(t.backdrops)).toEqual([...BACKDROPS, ...PRIZE_BACKDROPS]);
      expect([t.custom.hairColors.length, t.custom.cloths.length]).toEqual([HAIR_COLORS.length, CLOTHS.length]);
      for (const gone of ['theme', 'themes', 'felt', 'felts']) expect(i18n.t).not.toHaveProperty(gone);
    }
  });
});
