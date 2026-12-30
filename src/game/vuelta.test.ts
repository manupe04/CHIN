import { afterEach, describe, expect, it, vi } from 'vitest';
import { BUENOS_AIRES, RIVALS } from '../bot/rivals';
import { REGIONS } from '../torneo/regions';
import { PRIZES } from '../torneo/prizes';

const KEY = 'chin-grand-hotel:vuelta';
const WIN = { won: true, left: 0 };
const LOSS = { won: false, left: 40 };

/** The progress as it is after opening the game with `saved` in the browser. */
async function open(data: Map<string, string>) {
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
    removeItem: (k: string) => data.delete(k),
  });
  vi.resetModules();
  return (await import('./vuelta.svelte')).vuelta;
}

describe('progress in La Vuelta', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('starts at the first round of Buenos Aires, with the other Regiones closed', async () => {
    const v = await open(new Map());
    expect(v.current).toBe('buenos-aires');
    expect(v.next('buenos-aires')).toEqual({ rival: BUENOS_AIRES.table[0], round: 1 });
    expect(v.isOpen('pampa-centro')).toBe(false);
    expect(v.next('pampa-centro')).toBeNull();
  });

  it('is still there after closing the game, and a loss cannot be played again', async () => {
    const data = new Map<string, string>();
    const v = await open(data);
    v.record('buenos-aires', WIN);
    v.record('buenos-aires', LOSS);
    const again = await open(data);
    expect(again.next('buenos-aires')).toEqual({ rival: BUENOS_AIRES.table[2], round: 3 });
    expect(again.table('buenos-aires')).toEqual(v.table('buenos-aires'));
    expect(again.hasBeaten(BUENOS_AIRES.table[0].id)).toBe(true);
    expect(again.hasBeaten(BUENOS_AIRES.table[1].id)).toBe(false);
  });

  it('winning a Región opens the next one, all the way to Patagonia', async () => {
    const v = await open(new Map());
    for (const { id, play } of REGIONS) {
      expect(v.current).toBe(id);
      expect(v.next(id)).toEqual({ rival: play.table[0], round: 1 });
      for (let i = 0; i < 8; i++) v.record(id, WIN);
      expect(v.isWon(id)).toBe(true);
      expect(v.canChallenge(play.champion.id)).toBe(true);
    }
  });

  it('lets the five of the Partida suelta be challenged from the start, and the others once beaten', async () => {
    const v = await open(new Map());
    expect(RIVALS.every((r) => v.canChallenge(r.id))).toBe(true);
    const pocho = BUENOS_AIRES.table[1].id;
    expect(v.canChallenge(pocho)).toBe(false);
    v.record('buenos-aires', WIN);
    v.record('buenos-aires', LOSS);
    expect(v.canChallenge(pocho)).toBe(false);
    v.start('buenos-aires');
    v.record('buenos-aires', WIN);
    v.record('buenos-aires', WIN);
    expect(v.canChallenge(pocho)).toBe(true);
  });

  it('goes from the Tabla to the Final and wins the Región; losing the Final keeps it open', async () => {
    const data = new Map<string, string>();
    const v = await open(data);
    expect(v.prizes).toEqual([]);
    for (let i = 0; i < 7; i++) v.record('buenos-aires', WIN);
    expect(v.next('buenos-aires')).toEqual({ rival: BUENOS_AIRES.champion, round: 0 });
    v.record('buenos-aires', LOSS);
    expect(v.next('buenos-aires')).toEqual({ rival: BUENOS_AIRES.champion, round: 0 });
    v.record('buenos-aires', WIN);
    expect(v.isWon('buenos-aires')).toBe(true);
    expect(v.prizes).toEqual([PRIZES['buenos-aires']]);
    expect(v.next('buenos-aires')).toBeNull();
    // Playing it again does not take away what was won.
    v.start('buenos-aires');
    expect((await open(data)).isWon('buenos-aires')).toBe(true);
  });

  it('missing the Final leaves nothing to play until the Torneo starts again', async () => {
    const v = await open(new Map());
    for (let i = 0; i < 7; i++) v.record('buenos-aires', LOSS);
    expect(v.stage('buenos-aires')).toBe('missed');
    expect(v.next('buenos-aires')).toBeNull();
    v.start('buenos-aires');
    expect(v.next('buenos-aires')?.round).toBe(1);
  });

  it('the Mozo tells each part once', async () => {
    const data = new Map<string, string>();
    const v = await open(data);
    expect(v.heard('buenos-aires', 'open')).toBe(false);
    v.hear('buenos-aires', 'open');
    expect((await open(data)).heard('buenos-aires', 'open')).toBe(true);
    expect(v.heard('buenos-aires', 'close')).toBe(false);
  });

  it('a damaged save starts over instead of breaking the game', async () => {
    for (const junk of ['{', '7', 'null', '{"torneos":{"buenos-aires":{"seed":1,"played":"x"}},"won":["narnia"],"beaten":3}']) {
      const v = await open(new Map([[KEY, junk]]));
      expect(v.next('buenos-aires')?.round, junk).toBe(1);
      expect(v.isWon('buenos-aires')).toBe(false);
    }
  });
});
