import { describe, expect, it } from 'vitest';
import { ALL_POWERS, POWER_KIND, POWER_KINDS } from '../engine/types';
import { KIND_BADGES, RECOVER_MARK } from '../ui/icons';
import { clip } from '../ui/powerStrip';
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

  it('every power up has its icon in every state and its effect, and every kind a frame and a badge', () => {
    for (const id of ALL_POWERS) {
      for (const tag of ['ready', 'pick', 'spent', 'back']) {
        const { strip, ms } = clip(id, tag);
        expect([strip.w, strip.h], `${id} ${tag}`).toEqual([32, 32]);
        expect(ms.length, `${id} ${tag}`).toBeGreaterThan(0);
      }
      expect(clip(`${id}-fx`, 'use').ms.length, id).toBeGreaterThan(0);
    }
    const flat = (layers: { fill: string; d: string }[], what: string) => {
      expect(layers.length, what).toBeGreaterThan(0);
      for (const layer of layers) {
        expect(layer.fill, what).toMatch(/^#[0-9a-f]{6}$/);
        expect(layer.d, what).toMatch(/^(M\d+ \d+h\d+v1h-\d+z)+$/);
      }
    };
    for (const kind of POWER_KINDS) flat(KIND_BADGES[kind], kind);
    flat(RECOVER_MARK, 'recovered');
    const frames = [...POWER_KINDS, 'spent'].map((kind) => clip('frame', kind).first);
    expect(new Set(frames).size).toBe(POWER_KINDS.length + 1);
  });
});
