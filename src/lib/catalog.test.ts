import { describe, expect, it } from 'vitest';
import { ALL_POWERS, POWER_KIND, POWER_KINDS } from '../engine/types';
import { searchPowers } from './catalog';
import { i18n } from './i18n.svelte';

const text = (id: (typeof ALL_POWERS)[number]) => i18n.power(id);

describe('catálogo de power ups', () => {
  it('sin búsqueda ni tipo muestra todos, en el orden del catálogo', () => {
    expect(searchPowers('', null, text)).toEqual(ALL_POWERS);
    expect(searchPowers('   ', null, text)).toEqual(ALL_POWERS);
  });

  it('busca por nombre sin importar mayúsculas ni tildes', () => {
    expect(searchPowers('CERROJO', null, text)).toEqual(['cerrojo']);
    expect(searchPowers('espejísmo', null, text)).toContain('espejismo');
  });

  it('busca también en las descripciones', () => {
    expect(searchPowers('campanada', null, text)).toEqual(['servicio']);
  });

  it('con varias palabras tienen que estar todas', () => {
    expect(searchPowers('niebla lobby', null, text)).toEqual(['niebla']);
    expect(searchPowers('niebla campanada', null, text)).toEqual([]);
  });

  it('filtra por tipo y combina el tipo con la búsqueda', () => {
    expect(searchPowers('', 'defensa', text)).toEqual(['escudo']);
    expect(searchPowers('', 'ventaja', text)).toEqual(['ojo', 'servicio']);
    expect(searchPowers('cerrojo', 'defensa', text)).toEqual([]);
  });

  it('todo power up tiene un tipo conocido', () => {
    for (const id of ALL_POWERS) expect(POWER_KINDS).toContain(POWER_KIND[id]);
  });
});
