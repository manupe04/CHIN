import { afterEach, describe, expect, it, vi } from 'vitest';
import { PARROQUIANO, randomAvatar } from '../avatar/avatar';
import { loadHistory, loadPhoto, loadSettings, savePhoto, saveSettings } from './storage';

/** A fake browser store that records every write, so a test can tell what loading touched. */
function store(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const writes: string[] = [];
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      writes.push(k);
      data.set(k, v);
    },
    removeItem: (k: string) => {
      writes.push(k);
      data.delete(k);
    },
  });
  return { data, writes };
}

/** Simulates what was left saved in the browser as settings. */
const stored = (settings: unknown) => store({ 'chin-grand-hotel:settings': JSON.stringify(settings) });

/** A save written by the art deco version: theme, felt, old avatar pieces, a name. */
const OLD_SAVE = {
  lang: 'es',
  volume: 0.4,
  name: 'Ana',
  options: { powerUps: false, refill: 'manual', decks: 2 },
  look: { theme: 'borgona', felt: 'marmol', text: 2, noColor: true },
  avatar: { skin: 3, hair: 'rodete', hairColor: 5, hat: 'galera', extra: 'boquilla', bg: 1 },
  tutorialSeen: true,
};

describe('saved settings', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('with nothing saved, the match uses 1 deck', () => {
    store();
    expect(loadSettings().options).toEqual({ powerUps: true, refill: 'auto', decks: 1 });
  });

  it('settings from a version without decks get 1 and keep the rest', () => {
    stored({ name: 'Ana', options: { powerUps: false, refill: 'manual' } });
    const s = loadSettings();
    expect(s.name).toBe('Ana');
    expect(s.options).toEqual({ powerUps: false, refill: 'manual', decks: 1 });
  });

  it('respects 2 or 3 decks and falls back to 1 on an invalid value', () => {
    for (const decks of [2, 3]) {
      stored({ options: { powerUps: true, refill: 'auto', decks } });
      expect(loadSettings().options.decks).toBe(decks);
    }
    for (const decks of [0, 7, '3', null, 2.5]) {
      stored({ options: { powerUps: true, refill: 'auto', decks } });
      expect(loadSettings().options.decks, String(decks)).toBe(1);
    }
    stored({ options: null });
    expect(loadSettings().options).toEqual({ powerUps: true, refill: 'auto', decks: 1 });
  });

  it('without a saved look, colour is relied on', () => {
    stored({ name: 'Ana' });
    expect(loadSettings().look).toEqual({ noColor: false });
  });

  it('a broken look is fixed field by field', () => {
    stored({ look: { num: 2, noColor: 'sí' } });
    expect(loadSettings().look).toEqual({ noColor: false });
  });

  it('a saved text size is ignored without error, and is gone the next time it is saved', () => {
    for (const text of [0, 1, 2, 9, 'large']) {
      const { data } = stored({ name: 'Ana', look: { text, noColor: true } });
      const s = loadSettings();
      expect(s.look, String(text)).toEqual({ noColor: true });
      expect(s.name).toBe('Ana');
      saveSettings(s);
      expect(JSON.parse(data.get('chin-grand-hotel:settings')!).look).toEqual({ noColor: true });
    }
  });

  it('a saved theme and felt are ignored without error, and the rest of the look survives', () => {
    stored(OLD_SAVE);
    expect(loadSettings().look).toEqual({ noColor: true });
    stored({ look: { theme: 'fucsia', felt: 42 } });
    expect(loadSettings().look).toEqual({ noColor: false });
  });

  it('a saved avatar from the art deco version is migrated by meaning, not replaced by a random one', () => {
    stored(OLD_SAVE);
    expect(loadSettings().avatar).toEqual({
      face: 'clasico', skin: 7, hair: 'rodete', hairColor: 8, beard: 'ninguno', hat: 'boina', glasses: 'ninguno', extra: 'escarbadientes', body: 'camisa', cloth: 1, bg: 'vino',
    });
  });

  it('a returning player keeps name, language, volume, options and the tutorial mark', () => {
    stored(OLD_SAVE);
    const s = loadSettings();
    expect(s.name).toBe('Ana');
    expect(s.lang).toBe('es');
    expect(s.volume).toBe(0.4);
    // It was saved before the bar had a murmur.
    expect(s.ambience).toBe(0.4);
    expect(s.options).toEqual({ powerUps: false, refill: 'manual', decks: 2 });
    expect(s.tutorialSeen).toBe(true);
  });

  it('a name saved as Huésped stays as the player wrote it', () => {
    stored({ name: 'Huésped' });
    expect(loadSettings().name).toBe('Huésped');
  });

  it('loading never writes to the store, and settings go back under the same key', () => {
    const { data, writes } = stored(OLD_SAVE);
    const s = loadSettings();
    loadHistory();
    loadPhoto();
    expect(writes).toEqual([]);
    saveSettings(s);
    expect(writes).toEqual(['chin-grand-hotel:settings']);
    expect(JSON.parse(data.get('chin-grand-hotel:settings')!)).toEqual({ ...s, avatar: OLD_SAVE.avatar, avatar64: s.avatar });
    expect(loadSettings()).toEqual(s);
  });

  it('a fresh player starts as the Parroquiano, with no name and valid defaults', () => {
    store();
    const s = loadSettings();
    expect(s.avatar).toEqual(PARROQUIANO);
    expect(s.name).toBe('');
    expect(s.look).toEqual({ noColor: false });
    expect(s.volume).toBe(0.7);
    expect(s.tutorialSeen).toBe(false);
  });

  it('a corrupt store behaves like an empty one', () => {
    store({ 'chin-grand-hotel:settings': '{not json', 'chin-grand-hotel:history': '[[' });
    expect(loadSettings().avatar).toEqual(PARROQUIANO);
    expect(loadHistory()).toEqual({ rivals: {}, chinOk: 0, chinBad: 0, powers: 0, playMs: 0 });
  });

  it('the player always has a valid avatar, and the same one until they change it', () => {
    stored({ name: 'Ana' });
    const first = loadSettings().avatar;
    expect(loadSettings().avatar).toEqual(first);
    stored({ avatar: { hat: 'boina', skin: 99 } });
    expect(loadSettings().avatar.hat).toBe('boina');
    expect(loadSettings().avatar.skin).toBeLessThan(10);
  });

  it('an avatar saved at 32 x 32 loads with its new pieces, and loading writes nothing', () => {
    const before = { skin: 1, hair: 'largo', hairColor: 3, hat: 'gorro', extra: 'anteojos', bg: 2 };
    const { writes } = stored({ avatar: before });
    const now = {
      face: 'clasico', skin: 2, hair: 'largo_lacio', hairColor: 4, beard: 'ninguno', hat: 'gorro', glasses: 'redondos', extra: 'ninguno', body: 'camisa', cloth: 2, bg: 'verde',
    };
    expect(loadSettings().avatar).toEqual(now);
    expect(writes).toEqual([]);
    saveSettings(loadSettings());
    expect(loadSettings().avatar).toEqual(now);
  });

  it('a chosen face survives saving and loading', () => {
    store();
    const s = loadSettings();
    saveSettings({ ...s, avatar: { ...s.avatar, face: 'decidida' } });
    expect(loadSettings().avatar.face).toBe('decidida');
  });

  it('a saved avatar that is already in the new shape is not touched', () => {
    const mine = randomAvatar('mine');
    stored({ avatar64: mine });
    expect(loadSettings().avatar).toEqual(mine);
  });

  it('the version before this one, which shares the browser with it, keeps its Avatar and does not break the new one', () => {
    const before = { skin: 1, hair: 'largo', hairColor: 3, hat: 'gorro', extra: 'anteojos', bg: 2 };
    const { data } = stored({ name: 'Ana', avatar: before });
    const saved = () => JSON.parse(data.get('chin-grand-hotel:settings')!);
    const mine = randomAvatar('mine');
    saveSettings({ ...loadSettings(), avatar: mine });
    expect(saved().avatar).toEqual(before);
    // That version writes back everything it read, with its own Avatar changed.
    data.set('chin-grand-hotel:settings', JSON.stringify({ ...saved(), avatar: { ...before, hat: 'boina' } }));
    expect(loadSettings().avatar).toEqual(mine);
  });
});

describe('own picture', () => {
  afterEach(() => vi.unstubAllGlobals());

  /** A picture as the art deco version stored it: a 256 px JPEG data URL. */
  const PHOTO = `data:image/jpeg;base64,${'A'.repeat(4096)}`;

  it('a stored picture is returned as it was saved and loading the settings leaves it alone', () => {
    const { data, writes } = store({ 'chin-grand-hotel:photo': PHOTO, 'chin-grand-hotel:settings': JSON.stringify(OLD_SAVE) });
    loadSettings();
    expect(loadPhoto()).toBe(PHOTO);
    expect(data.get('chin-grand-hotel:photo')).toBe(PHOTO);
    expect(writes).toEqual([]);
  });

  it('saving and removing a picture uses the same key as before', () => {
    const { data } = store();
    expect(savePhoto(PHOTO)).toBe(true);
    expect(data.get('chin-grand-hotel:photo')).toBe(PHOTO);
    expect(savePhoto(null)).toBe(true);
    expect(data.has('chin-grand-hotel:photo')).toBe(false);
  });

  it('something that is not a picture is not returned', () => {
    store({ 'chin-grand-hotel:photo': 'javascript:alert(1)' });
    expect(loadPhoto()).toBeNull();
  });
});

describe('the power ups chosen', () => {
  it('none is chosen until the person does, also for saves from before there was a choice', () => {
    store();
    expect(loadSettings().loadout).toEqual([]);
    stored(OLD_SAVE);
    expect(loadSettings().loadout).toEqual([]);
  });

  it('keeps up to three that exist, without repeating', () => {
    stored({ ...OLD_SAVE, loadout: ['ojo', 'ojo', 'galera', 'barajar'] });
    expect(loadSettings().loadout).toEqual(['ojo', 'barajar']);
    stored({ ...OLD_SAVE, loadout: ['barajar', 'ojo', 'escudo', 'niebla'] });
    expect(loadSettings().loadout).toHaveLength(3);
    stored({ ...OLD_SAVE, loadout: 'ojo' });
    expect(loadSettings().loadout).toEqual([]);
  });
});

describe('the Dorso of the cards', () => {
  it('is red until another one is chosen, also for saves from before there was a choice', () => {
    store();
    expect(loadSettings().back).toBe('rojo');
    stored(OLD_SAVE);
    expect(loadSettings().back).toBe('rojo');
  });

  it('keeps every colour of La Vuelta and drops one that does not exist', () => {
    for (const back of ['verde', 'mostaza', 'turquesa', 'violeta', 'terracota', 'azul', 'celeste']) {
      stored({ ...OLD_SAVE, back });
      expect(loadSettings().back).toBe(back);
    }
    stored({ ...OLD_SAVE, back: 'dorado' });
    expect(loadSettings().back).toBe('rojo');
  });
});
