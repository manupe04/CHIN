import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import ART from '../assets/pixel/avatars/pieces.json';
import { ALL_RIVALS as RIVALS } from '../bot/rivals';
import {
  BACKDROPS,
  BEARDS,
  BODIES,
  CLOTHS,
  EXTRAS,
  FACES,
  GLASSES,
  HAIRS,
  HAIR_COLORS,
  HATS,
  MOZO,
  PARROQUIANO,
  PATCHES,
  PRIZE_BACKDROPS,
  PRIZE_HATS,
  RECIPE_VERSION,
  SKINS,
  type AvatarRecipe,
  type Portrait,
  avatarPixels,
  cleanAvatar,
  migrateAvatar,
  randomAvatar,
} from './avatar';

const print = (r: Portrait) => createHash('sha1').update(avatarPixels(r)).digest('hex');
const kinds = (variants: Partial<Portrait>[], base: Portrait = PARROQUIANO) => new Set(variants.map((v) => print({ ...base, ...v }))).size;

describe('avatars', () => {
  it('the same seed always gives the same avatar', () => {
    expect(randomAvatar('Beba')).toEqual(randomAvatar('Beba'));
  });

  it('different seeds reach every piece, and never one that has to be won', () => {
    const seen: Record<string, Set<unknown>> = {};
    for (let i = 0; i < 3000; i++) for (const [k, v] of Object.entries(randomAvatar(`semilla-${i}`))) (seen[k] ??= new Set()).add(v);
    const all = { face: FACES, hair: HAIRS, beard: BEARDS, hat: HATS, glasses: GLASSES, extra: EXTRAS, body: BODIES, bg: BACKDROPS };
    for (const [k, list] of Object.entries(all)) expect([...seen[k]].sort(), k).toEqual([...list].sort());
    expect([seen.skin.size, seen.hairColor.size, seen.cloth.size]).toEqual([SKINS.length, HAIR_COLORS.length, CLOTHS.length]);
  });

  it('there are as many pieces as agreed, "Ninguno" aside', () => {
    const count = [FACES, HAIRS, HATS, GLASSES, BEARDS, EXTRAS, BODIES, BACKDROPS].map((l) => l.filter((p) => p !== 'ninguno').length);
    expect(count).toEqual([12, 16, 12, 6, 8, 10, 10, 12]);
    expect([SKINS, HAIR_COLORS, CLOTHS].map((l) => l.length)).toEqual([10, 10, 10]);
  });

  it('every piece of the art is in the lists, and every piece of the lists has art', () => {
    const p = ART.pieces;
    const none = (l: readonly string[]) => l.filter((x) => x !== 'ninguno');
    expect(Object.keys(p.rostros)).toEqual([...FACES]);
    expect(Object.keys(p.pelo)).toEqual([...HAIRS]);
    expect(Object.keys(p.barba)).toEqual(none(BEARDS));
    expect(Object.keys(p.sombreros)).toEqual([...none(HATS), ...PRIZE_HATS]);
    expect(Object.keys(p.anteojos)).toEqual(none(GLASSES));
    expect(Object.keys(p.accesorios).sort()).toEqual(none(EXTRAS).sort());
    expect(Object.keys(p.ropa)).toEqual([...BODIES, 'mozo']);
    expect(Object.keys(p.fondos)).toEqual([...BACKDROPS, ...PRIZE_BACKDROPS]);
    expect(Object.keys(p.campera)).toEqual(['campera', 'oro', ...PATCHES, 'estrella']);
  });

  it('every piece and every colour changes the drawing', () => {
    expect(kinds(FACES.map((face) => ({ face })))).toBe(FACES.length);
    expect(kinds(HAIRS.map((hair) => ({ hair })))).toBe(HAIRS.length);
    expect(kinds(BEARDS.map((beard) => ({ beard })))).toBe(BEARDS.length);
    expect(kinds([...HATS, ...PRIZE_HATS].map((hat) => ({ hat })))).toBe(HATS.length + PRIZE_HATS.length);
    expect(kinds(GLASSES.map((glasses) => ({ glasses })))).toBe(GLASSES.length);
    expect(kinds(EXTRAS.map((extra) => ({ extra })))).toBe(EXTRAS.length);
    expect(kinds([...BODIES, 'campera' as const, 'mozo' as const].map((body) => ({ body })))).toBe(BODIES.length + 2);
    expect(kinds([...BACKDROPS, ...PRIZE_BACKDROPS].map((bg) => ({ bg })))).toBe(BACKDROPS.length + PRIZE_BACKDROPS.length);
    expect(kinds(SKINS.map((_, skin) => ({ skin })))).toBe(SKINS.length);
    expect(kinds(HAIR_COLORS.map((_, hairColor) => ({ hairColor })))).toBe(HAIR_COLORS.length);
    expect(kinds(CLOTHS.map((_, cloth) => ({ cloth })))).toBe(CLOTHS.length);
  });

  it('the portrait covers its whole square, with no see-through pixel', () => {
    for (let i = 0; i < 60; i++) {
      const px = avatarPixels(randomAvatar(`seed-${i}`));
      expect(px).toHaveLength(64 * 64 * 4);
      expect(px.every((v, k) => k % 4 !== 3 || v === 255)).toBe(true);
    }
  });

  it('a closed hat hides the hair that would stick out above it, and an open one does not', () => {
    const above = (r: Partial<AvatarRecipe>) => avatarPixels({ ...PARROQUIANO, hair: 'afro', ...r }).slice(0, 64 * 4 * 2).join();
    const bare = above({ hair: 'calvo' });
    expect(above({})).not.toBe(bare);
    expect(above({ hat: 'gorra' })).toBe(above({ hair: 'calvo', hat: 'gorra' }));
    expect(above({ hat: 'vincha' })).toBe(above({}));
  });

  it('a broken or incomplete recipe is completed with valid pieces', () => {
    const r = cleanAvatar({ skin: 99, hair: 'rastas', hat: 'boina', cloth: 2.5, bg: 3 }, 'x');
    expect(r).toEqual({ ...randomAvatar('x'), hat: 'boina' });
    for (const junk of [null, undefined, 7, 'galera']) expect(cleanAvatar(junk, 'x')).toEqual(randomAvatar('x'));
  });

  it('a valid recipe passes through unchanged, prizes included', () => {
    const mine: AvatarRecipe = { ...randomAvatar('x'), hat: 'bombin', bg: 'islas', body: 'campera' };
    expect(cleanAvatar(mine, 'y')).toEqual(mine);
  });

  describe('Campera de La Vuelta', () => {
    const wearing = (patches: Portrait['patches']) => print({ ...PARROQUIANO, body: 'campera', patches });

    it('shows each Parche that was won, and nothing else changes it', () => {
      expect(new Set([wearing([]), ...PATCHES.map((p) => wearing([p]))]).size).toBe(PATCHES.length + 1);
      expect(wearing(undefined)).toBe(wearing([]));
      expect(wearing(['molino', 'obelisco'])).toBe(wearing(['obelisco', 'molino']));
    });

    it('turns to gold only with all of them', () => {
      const zip = (n: number) => avatarPixels({ ...PARROQUIANO, body: 'campera', patches: PATCHES.slice(0, n) }).slice((62 * 64 + 31) * 4, (62 * 64 + 31) * 4 + 3).join();
      expect(zip(PATCHES.length - 1)).toBe(zip(0));
      expect(zip(PATCHES.length)).not.toBe(zip(0));
    });

    it('the Parches are never part of what is saved', () => {
      expect(cleanAvatar({ ...PARROQUIANO, body: 'campera', patches: [...PATCHES] })).toEqual({ ...PARROQUIANO, body: 'campera' });
    });
  });

  describe('saved recipes from older versions', () => {
    const old = { skin: 2, hair: 'ondas', hairColor: 3, hat: 'gorra', extra: 'aros', bg: 5 };
    const now = (saved: object) => cleanAvatar(migrateAvatar(saved), 'x');

    it('every piece becomes its new version and nothing is taken at random', () => {
      expect(now(old)).toEqual({
        face: 'clasico', skin: 4, hair: 'ondas', hairColor: 4, beard: 'ninguno', hat: 'gorra', glasses: 'ninguno', extra: 'aros', body: 'camisa', cloth: 5, bg: 'pizarra',
      });
    });

    it.each([
      ['calvo', 'calvo'],
      ['engominado', 'engominado'],
      ['bob', 'carre'],
      ['ondas', 'ondas'],
      ['rodete', 'rodete'],
      ['largo', 'largo_lacio'],
    ])('hair %s becomes %s', (hair, then) => expect(now({ ...old, hair }).hair).toBe(then));

    it.each([
      ['ninguno', 'ninguno'],
      ['boina', 'boina'],
      ['vincha', 'vincha'],
      ['paja', 'paja'],
      ['galera', 'boina'],
      ['fedora', 'gorra'],
      ['cloche', 'gorro'],
      ['botones', 'paja'],
      ...PRIZE_HATS.map((h) => [h, h] as [string, string]),
    ])('hat %s becomes %s', (hat, then) => expect(now({ ...old, hat }).hat).toBe(then));

    it.each([
      ['ninguno', {}],
      ['anteojos', { glasses: 'redondos' }],
      ['monoculo', { glasses: 'redondos' }],
      ['bigote', { beard: 'bigoton' }],
      ['panuelo', { extra: 'panuelo' }],
      ['collar', { extra: 'panuelo' }],
      ['aros', { extra: 'aros' }],
      ['escarbadientes', { extra: 'escarbadientes' }],
      ['boquilla', { extra: 'escarbadientes' }],
    ])('the single Extra %s goes to its own place', (extra, then) => {
      const { beard, glasses, extra: worn } = now({ ...old, extra });
      expect({ beard, glasses, extra: worn }).toEqual({ beard: 'ninguno', glasses: 'ninguno', extra: 'ninguno', ...then });
    });

    it('keeps the face, and the shirt as it was seen: of its own colour or that of the backdrop', () => {
      expect(now({ ...old, face: 'femenino' }).face).toBe('serena');
      expect(now({ ...old, bg: 1 })).toMatchObject({ cloth: 1 + 0, bg: 'vino' });
      expect(now({ ...old, bg: 1, cloth: 4 })).toMatchObject({ cloth: 4, bg: 'vino' });
    });

    it('gives different skins and hair colours to those that were different', () => {
      expect(new Set([0, 1, 2, 3, 4, 5].map((skin) => now({ ...old, skin }).skin)).size).toBe(6);
      expect(new Set([0, 1, 2, 3, 4, 5].map((hairColor) => now({ ...old, hairColor }).hairColor)).size).toBe(6);
    });

    it('leaves a recipe of this version alone, even one whose Collar meant something else before', () => {
      const mine = { ...PARROQUIANO, skin: 1, extra: 'collar', v: RECIPE_VERSION };
      expect(migrateAvatar(mine)).toBe(mine);
      expect(cleanAvatar(migrateAvatar(mine))).toEqual({ ...PARROQUIANO, skin: 1, extra: 'collar' });
    });

    it('does not change the saved object and tolerates anything that is not a recipe', () => {
      const saved = { ...old };
      migrateAvatar(saved);
      expect(saved).toEqual(old);
      for (const junk of [null, undefined, 7, 'galera', []]) expect(migrateAvatar(junk)).toBe(junk);
      expect(now({ hat: 3, extra: null })).toMatchObject({ hat: randomAvatar('x').hat, extra: randomAvatar('x').extra });
    });
  });

  it('every Rival has a valid portrait, different from the others, and nobody wears what is the Mozo’s or the person’s', () => {
    for (const r of RIVALS) {
      expect(cleanAvatar(r.avatar), r.id).toEqual(r.avatar);
      expect(r.avatar.body, r.id).not.toBe('campera');
    }
    expect(new Set(RIVALS.map((r) => print(r.avatar))).size).toBe(RIVALS.length);
    for (const own of [MOZO, PARROQUIANO]) expect(cleanAvatar(own)).toEqual(own);
  });
});
