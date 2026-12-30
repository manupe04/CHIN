import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { PRIZE_HATS } from '../avatar/avatar';
import { i18n } from '../lib/i18n.svelte';
import { GAME_BACKS } from '../lib/storage';
import { PRIZES } from './prizes';
import { REGIONS } from './regions';

const all = REGIONS.map((r) => PRIZES[r.id]);

describe('the prizes of La Vuelta', () => {
  afterEach(() => {
    i18n.lang = 'es';
  });

  it('every Región gives a hat, a Dorso and a picture that no other gives', () => {
    expect(all.map((p) => p.hat)).toEqual([...PRIZE_HATS]);
    expect(['rojo', ...all.map((p) => p.back)]).toEqual([...GAME_BACKS]);
    expect(new Set(all.map((p) => p.wall)).size).toBe(REGIONS.length);
  });

  it('every picture is drawn', () => {
    for (const { wall } of all) expect(existsSync(`src/assets/pixel/scenery/wall/${wall}.png`), wall).toBe(true);
  });

  it('the Mozo calls them what Personalización calls them, in both languages', () => {
    for (const lang of ['es', 'en'] as const) {
      i18n.lang = lang;
      const t = i18n.t;
      for (const { id } of REGIONS) {
        const said = t.vuelta.prize[id];
        expect(said.hat.toLowerCase()).toContain(t.hats[PRIZES[id].hat].toLowerCase());
        expect(said.back).toContain(t.custom.backs[PRIZES[id].back]);
        expect(said.wall.length).toBeGreaterThan(8);
      }
    }
  });
});
