import { describe, expect, it } from 'vitest';
import { ALL_POWERS, POWER_KIND, POWER_KINDS } from '../engine/types';
import { ICONS, KIND_BADGES, KIND_COLORS, RECOVER_MARK, STAGE_MD } from '../ui/icons';
import { i18n } from './i18n.svelte';

const text = (id: (typeof ALL_POWERS)[number]) => i18n.power(id);

describe('catálogo de power ups', () => {
  it('todo power up tiene un tipo conocido', () => {
    for (const id of ALL_POWERS) expect(POWER_KINDS).toContain(POWER_KIND[id]);
  });

  it('names the power ups after the bodegón and no longer after the hotel', () => {
    const naming = (word: string) =>
      ALL_POWERS.filter((id) => {
        const { name, short, long } = text(id);
        return `${name} ${short} ${long}`.toLowerCase().includes(word);
      });
    expect(naming('timbero')).toEqual(['ojo']);
    expect(naming('campanazo')).toEqual(['servicio']);
    expect(naming('mozo')).toEqual(['escudo']);
    for (const old of ['croupier', 'express', 'conserje', 'lobby']) expect(naming(old), old).toEqual([]);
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
