import { afterEach, describe, expect, it } from 'vitest';
import { ALL_POWERS, POWER_KIND, POWER_KINDS } from '../../../engine/types';
import { i18n } from '../../../lib/i18n.svelte';
import { ORDER, powerWords, searchPowers } from './search';

const find = (query: string, lang: 'es' | 'en' = 'es') => {
  i18n.lang = lang;
  return searchPowers(query, powerWords);
};

describe('catalogue search', () => {
  afterEach(() => {
    i18n.lang = 'es';
  });

  it('keeps the eight grouped Ataque, Defensa, Ventaja', () => {
    expect([...ORDER].sort()).toEqual([...ALL_POWERS].sort());
    const kinds = ORDER.map((id) => POWER_KINDS.indexOf(POWER_KIND[id]));
    expect(kinds).toEqual([...kinds].sort((a, b) => a - b));
  });

  it('returns all of them, in that order, for an empty or blank query', () => {
    expect(find('')).toEqual(ORDER);
    expect(find('   ')).toEqual(ORDER);
  });

  it('ignores case and accents', () => {
    expect(find('salon')).toEqual(['niebla']);
    expect(find('SALÓN')).toEqual(['niebla']);
    expect(find('monton mas grande')).toEqual(['estocada']);
  });

  it('finds by name in the current language only', () => {
    expect(find('cerrojo')).toEqual(['cerrojo']);
    expect(find('deadbolt', 'en')).toEqual(['cerrojo']);
    expect(find('deadbolt')).toEqual([]);
    expect(find('cerrojo', 'en')).toEqual([]);
  });

  it('finds by kind', () => {
    for (const lang of ['es', 'en'] as const) {
      i18n.lang = lang;
      for (const kind of POWER_KINDS)
        expect(find(i18n.t.kinds[kind], lang), `${lang} ${kind}`).toEqual(ORDER.filter((id) => POWER_KIND[id] === kind));
    }
  });

  it('finds by what the power up does', () => {
    expect(find('boca abajo')).toEqual(['niebla']);
    expect(find('face down', 'en')).toEqual(['niebla']);
    expect(find('huecos')).toEqual(['servicio']);
  });

  it('needs every word', () => {
    expect(find('rival 3 segundos boca')).toEqual(['niebla']);
    expect(find('cerrojo huecos')).toEqual([]);
  });

  it('returns nothing when nothing matches', () => {
    expect(find('xyz')).toEqual([]);
  });
});
