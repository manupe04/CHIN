import { afterEach, describe, expect, it, vi } from 'vitest';
import { REGIONS } from '../torneo/regions';
import { PRIZES } from '../torneo/prizes';

describe('the Avatar of the person', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('has the Parches of the Regiones won, in order, and they are never saved', async () => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
      removeItem: (k: string) => data.delete(k),
    });
    vi.resetModules();
    const { app } = await import('./session.svelte');
    const { vuelta } = await import('./vuelta.svelte');
    expect(app.avatar.patches).toEqual([]);
    const won: string[] = [];
    for (const { id } of REGIONS) {
      for (let i = 0; i < 8; i++) vuelta.record(id, { won: true, left: 0 });
      won.push(PRIZES[id].patch);
      expect(app.avatar.patches).toEqual(won);
    }
    app.save();
    expect(JSON.parse(data.get('chin-grand-hotel:settings')!).avatar64).toEqual(app.settings.avatar);
    expect(app.settings.avatar).not.toHaveProperty('patches');
  }, 20_000);
});
