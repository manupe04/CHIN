import { describe, expect, it } from 'vitest';
import { ALL_POWERS, POWER_KIND, POWER_KINDS } from '../engine/types';
import { ICONS, KIND_BADGES, KIND_COLORS, RECOVER_MARK, STAGE_MD } from '../ui/icons';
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
    expect(searchPowers('humo salón', null, text)).toEqual(['niebla']);
    expect(searchPowers('humo campanada', null, text)).toEqual([]);
  });

  it('filtra por tipo y combina el tipo con la búsqueda', () => {
    expect(searchPowers('', 'defensa', text)).toEqual(['escudo']);
    expect(searchPowers('', 'ventaja', text)).toEqual(['ojo', 'servicio']);
    expect(searchPowers('cerrojo', 'defensa', text)).toEqual([]);
  });

  it('todo power up tiene un tipo conocido', () => {
    for (const id of ALL_POWERS) expect(POWER_KINDS).toContain(POWER_KIND[id]);
  });

  it('finds the power ups by their bodegón names and no longer by the hotel ones', () => {
    expect(searchPowers('timbero', null, text)).toEqual(['ojo']);
    expect(searchPowers('campanazo', null, text)).toEqual(['servicio']);
    expect(searchPowers('mozo', null, text)).toEqual(['escudo']);
    for (const old of ['croupier', 'express', 'conserje', 'lobby']) expect(searchPowers(old, null, text), old).toEqual([]);
  });

  it('every power up has a pixel icon made of flat pixel runs, and every kind a badge and a colour', () => {
    for (const id of ALL_POWERS) {
      expect(ICONS[id].length, id).toBeGreaterThan(0);
      for (const layer of ICONS[id]) {
        expect(layer.fill, id).toMatch(/^#[0-9a-f]{6}$/);
        expect(layer.d, id).toMatch(/^(M\d+ \d+h\d+v1h-\d+z)+$/);
      }
    }
    for (const kind of POWER_KINDS) {
      expect(KIND_BADGES[kind].length, kind).toBeGreaterThan(0);
      expect(KIND_COLORS[kind], kind).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(new Set(Object.values(KIND_COLORS)).size).toBe(POWER_KINDS.length);
    expect(RECOVER_MARK.length).toBeGreaterThan(0);
    expect(STAGE_MD.length).toBeGreaterThan(0);
  });
});
