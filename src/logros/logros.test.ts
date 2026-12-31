import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_RIVALS } from '../bot/rivals';
import { i18n } from '../lib/i18n.svelte';
import { REGIONS } from '../torneo/regions';
import { earned, LOGRO_IDS, logroOf, LOGROS, type Facts, type LogroId, type PlayedMatch } from './logros';

const MATCH: PlayedMatch = {
  won: true, ms: 200_000, chinOk: 2, chinBad: 0, powers: 2, powerUps: true, decks: 1, stars: 3,
  home: 'cuyo', foeLeft: 9, saved: 0, fooled: 0, hour: 21,
};
const NONE: Facts = { wins: 0, chinOk: 0, regions: 0, beaten: 0, match: null };
const by = (facts: Partial<Facts>) => earned({ ...NONE, ...facts }, []);
const after = (match: Partial<PlayedMatch>) => by({ match: { ...MATCH, ...match } });

describe('the rules of the Logros', () => {
  it('nothing is won before playing, nor by an ordinary Partida', () => {
    expect(by({})).toEqual([]);
    expect(after({})).toEqual([]);
  });

  it('those that add up are won at their goal and not before', () => {
    for (const [id, fact] of [
      ['primera', 'wins'], ['cliente', 'wins'], ['mesa', 'wins'], ['chin', 'chinOk'], ['garganta', 'chinOk'],
      ['bolso', 'regions'], ['entera', 'regions'], ['conocido', 'beaten'],
    ] as const) {
      const { goal } = LOGROS[id];
      expect(by({ [fact]: goal - 1 }), id).not.toContain(id);
      expect(by({ [fact]: goal }), id).toContain(id);
    }
  });

  it('those of La Vuelta can be reached', () => {
    expect(LOGROS.entera.goal).toBe(REGIONS.length);
    expect(LOGROS.conocido.goal).toBe(ALL_RIVALS.length / 2);
  });

  it.each<[LogroId, Partial<PlayedMatch>, Partial<PlayedMatch>]>([
    ['antigua', { powerUps: false, powers: 0 }, { powerUps: false, powers: 0, won: false }],
    ['larga', { decks: 3 }, { decks: 2 }],
    ['estrellas', { stars: 5 }, { stars: 5, won: false }],
    ['cortito', { ms: 119_999 }, { ms: 120_000 }],
    ['pelo', { foeLeft: 1 }, { foeLeft: 2 }],
    ['callado', { chinOk: 0 }, { chinOk: 0, chinBad: 1 }],
    ['limpias', { powers: 0 }, { powers: 0, powerUps: false }],
    ['humo', { fooled: 1, won: false }, { fooled: 0 }],
    ['bandeja', { saved: 1, won: false }, { saved: 0 }],
    ['pava', { chinBad: 3, won: false }, { chinBad: 2 }],
    ['te', { home: 'malvinas', hour: 17 }, { home: 'malvinas', hour: 18 }],
    ['cierre', { hour: 0 }, { hour: 5 }],
  ])('%s is won by its feat and not by one that falls short', (id, enough, short) => {
    expect(after(enough)).toEqual([id]);
    expect(after(short)).not.toContain(id);
  });

  it('one that was won is not won again', () => {
    expect(earned({ ...NONE, wins: 1 }, ['primera'])).toEqual([]);
  });
});

describe('what is shown of a Logro', () => {
  afterEach(() => {
    i18n.lang = 'es';
  });

  it('every one has its art, with its source for Pixelorama', () => {
    for (const id of [...LOGRO_IDS, 'oculto']) {
      expect(existsSync(`src/assets/pixel/logros/${id}.png`), id).toBe(true);
      expect(existsSync(`design/pixel/sources/logros/${id}.pxo`), id).toBe(true);
    }
  });

  it('every one has a name of its own and one short sentence, in both languages', () => {
    for (const lang of ['es', 'en'] as const) {
      i18n.lang = lang;
      const { of } = i18n.t.logros;
      expect(Object.keys(of)).toEqual(LOGRO_IDS);
      expect(new Set(LOGRO_IDS.map((id) => of[id].name)).size).toBe(LOGRO_IDS.length);
      for (const id of LOGRO_IDS) {
        expect(of[id].name.length, id).toBeLessThanOrEqual(28);
        expect(of[id].text, id).toMatch(/^[^.]+\.$/);
        expect(of[id].text.length, id).toBeLessThanOrEqual(80);
      }
    }
  });

  it('some are hidden', () => {
    expect(LOGRO_IDS.filter((id) => logroOf(id).hidden)).toHaveLength(8);
  });
});

describe('the Logros saved on the device', () => {
  afterEach(() => vi.unstubAllGlobals());

  async function open(data: Map<string, string>) {
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
      removeItem: (k: string) => data.delete(k),
    });
    vi.resetModules();
    return (await import('../game/logros.svelte')).logros;
  }
  const history = (w: number) => ({ rivals: { tito: { w, l: 0 } }, chinOk: 0, chinBad: 0, powers: 0, playMs: 0 });

  it('announces the ones of a Partida, and they are still there after closing the game', async () => {
    const data = new Map<string, string>();
    const l = await open(data);
    expect(l.count).toBe(0);
    l.record(history(1), { ...MATCH, decks: 3 });
    expect(l.news).toEqual(['primera', 'larga']);
    l.next();
    expect(l.news).toEqual(['larga']);
    const again = await open(data);
    expect([again.has('primera'), again.has('larga'), again.count]).toEqual([true, true, 2]);
    expect(again.news).toEqual([]);
  });

  it('gives what an old Historial is enough for, with no notice', async () => {
    const l = await open(new Map([['chin-grand-hotel:history', JSON.stringify(history(12))]]));
    expect(l.has('cliente')).toBe(true);
    expect(l.news).toEqual([]);
    expect(l.progress('mesa', history(12))).toBe(12);
  });

  it('drops what is not a Logro', async () => {
    const l = await open(new Map([['chin-grand-hotel:logros', JSON.stringify({ got: ['te', 'nada', 'te'] })]]));
    expect(l.count).toBe(1);
  });
});
