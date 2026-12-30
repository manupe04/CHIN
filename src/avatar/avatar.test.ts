import { describe, expect, it } from 'vitest';
import { ALL_RIVALS as RIVALS, rivalOf } from '../bot/rivals';
import mozoArt from '../assets/pixel/avatars/mozo.svg?raw';
import parroquianoArt from '../assets/pixel/avatars/parroquiano.svg?raw';
import bebaArt from '../assets/pixel/avatars/rival-beba.svg?raw';
import camiArt from '../assets/pixel/avatars/rival-cami.svg?raw';
import rufinoArt from '../assets/pixel/avatars/rival-rufino.svg?raw';
import {
  BACKDROPS,
  BODIES,
  CLOTHS,
  EXTRAS,
  FACES,
  HAIRS,
  HAIR_COLORS,
  HATS,
  PRIZE_HATS,
  MOZO,
  PARROQUIANO,
  SKINS,
  type Portrait,
  avatarSvg,
  cleanAvatar,
  migrateAvatar,
  randomAvatar,
} from './avatar';

/**
 * Paints an SVG made of `M x y h w v 1 h -w z` runs (the only shape the pixel art uses) onto a 32 x 32 grid,
 * so two drawings can be compared pixel by pixel whatever the order or grouping of their paths.
 */
function pixels(svg: string): string[] {
  const grid = Array.from({ length: 32 }, () => Array<string>(32).fill(''));
  for (const [, fill, d] of svg.matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)) {
    for (const [, x, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
      for (let i = 0; i < Number(w); i++) grid[Number(y)][Number(x) + i] = fill;
    }
  }
  return grid.map((row) => row.join(','));
}

describe('avatars', () => {
  it('the same seed always gives the same avatar', () => {
    expect(randomAvatar('Beba')).toEqual(randomAvatar('Beba'));
  });

  it('different seeds reach every piece', () => {
    const seen = { hair: new Set(), hat: new Set(), extra: new Set(), skin: new Set(), bg: new Set(), hairColor: new Set() };
    for (let i = 0; i < 400; i++) {
      const r = randomAvatar(`semilla-${i}`);
      for (const k of Object.keys(seen) as (keyof typeof seen)[]) seen[k].add(r[k]);
    }
    expect(seen.hair.size).toBe(HAIRS.length);
    expect(seen.hat.size).toBe(HATS.length);
    expect(seen.extra.size).toBe(EXTRAS.length);
    expect(seen.skin.size).toBe(SKINS.length);
    expect(seen.bg.size).toBe(BACKDROPS.length);
    expect(seen.hairColor.size).toBe(HAIR_COLORS.length);
  });

  it('a hat won in La Vuelta is never given at random, and stays when it was chosen', () => {
    for (let seed = 0; seed < 500; seed++) expect(PRIZE_HATS).not.toContain(randomAvatar(`seed-${seed}`).hat);
    for (const hat of PRIZE_HATS) expect(cleanAvatar({ ...randomAvatar('x'), hat }).hat).toBe(hat);
  });

  it('every builder category keeps six options', () => {
    for (const list of [SKINS, HAIRS, HAIR_COLORS, HATS, EXTRAS, BACKDROPS]) expect(list).toHaveLength(6);
  });

  it('a random avatar never carries clothes: those belong to the Rivals and the Mozo', () => {
    expect(Object.keys(randomAvatar('x')).sort()).toEqual(['bg', 'extra', 'face', 'hair', 'hairColor', 'hat', 'skin']);
  });

  it('a broken or incomplete recipe is completed with valid pieces', () => {
    const r = cleanAvatar({ skin: 99, hair: 'rastas' as never, hat: 'boina' }, 'x');
    expect(r.hat).toBe('boina');
    expect(HAIRS).toContain(r.hair);
    expect(r.skin).toBeLessThan(SKINS.length);
    expect(cleanAvatar(null, 'x')).toEqual(randomAvatar('x'));
  });

  it('a valid recipe passes through unchanged, with or without clothes', () => {
    const plain = { skin: 4, hair: 'rodete', hairColor: 5, hat: 'paja', extra: 'aros', bg: 3 } as const;
    expect(cleanAvatar(plain, 'x')).toEqual(plain);
    expect(migrateAvatar(plain)).toEqual(plain);
    const dressed = { ...plain, body: 'delantal', cloth: 2 } as const;
    expect(cleanAvatar(dressed, 'x')).toEqual(dressed);
  });

  it('invalid clothes are dropped instead of invented', () => {
    const r = cleanAvatar({ ...PARROQUIANO, body: 'frac' as never, cloth: 9 }, 'x');
    expect(r).not.toHaveProperty('body');
    expect(r).not.toHaveProperty('cloth');
  });

  describe('saved recipes from the art deco version', () => {
    it.each([
      ['ninguno', 'ninguno'],
      ['galera', 'boina'],
      ['fedora', 'gorra'],
      ['cloche', 'gorro'],
      ['vincha', 'vincha'],
      ['botones', 'paja'],
    ])('hat %s becomes %s', (old, now) => {
      const migrated = migrateAvatar({ hat: old });
      expect(migrated).toEqual({ hat: now });
      expect(cleanAvatar(migrated as Partial<Portrait>, 'x').hat).toBe(now);
    });

    it.each([
      ['ninguno', 'ninguno'],
      ['monoculo', 'anteojos'],
      ['anteojos', 'anteojos'],
      ['bigote', 'bigote'],
      ['collar', 'panuelo'],
      ['boquilla', 'escarbadientes'],
    ])('extra %s becomes %s', (old, now) => {
      const migrated = migrateAvatar({ extra: old });
      expect(migrated).toEqual({ extra: now });
      expect(cleanAvatar(migrated as Partial<Portrait>, 'x').extra).toBe(now);
    });

    it('keeps hair, colours and backdrop as they were saved', () => {
      const old = { skin: 2, hair: 'ondas', hairColor: 3, hat: 'galera', extra: 'collar', bg: 5 };
      expect(cleanAvatar(migrateAvatar(old) as Partial<Portrait>, 'x')).toEqual({ skin: 2, hair: 'ondas', hairColor: 3, hat: 'boina', extra: 'panuelo', bg: 5 });
    });

    it('is safe to run again on an already migrated recipe', () => {
      const once = migrateAvatar({ hat: 'botones', extra: 'boquilla' });
      expect(migrateAvatar(once)).toEqual(once);
    });

    it('does not change the saved object and tolerates anything that is not a recipe', () => {
      const saved = { hat: 'galera' };
      migrateAvatar(saved);
      expect(saved).toEqual({ hat: 'galera' });
      for (const junk of [null, undefined, 7, 'galera', []]) expect(migrateAvatar(junk)).toBe(junk);
      expect(migrateAvatar({ hat: 3, extra: null })).toEqual({ hat: 3, extra: null });
    });
  });

  it('every Rival has a valid portrait, different from the others', () => {
    const drawn = RIVALS.map((r) => {
      expect(cleanAvatar(r.avatar)).toEqual(r.avatar);
      return avatarSvg(r.avatar, r.name);
    });
    expect(new Set(drawn).size).toBe(RIVALS.length);
    expect(drawn[0]).toContain(`aria-label="${RIVALS[0].name}"`);
  });

  it('the Rivals, the Mozo and the Parroquiano are drawn exactly like the design portraits', () => {
    const art = { valentin: camiArt, roxy: bebaArt, alistair: rufinoArt };
    for (const id of ['valentin', 'roxy', 'alistair'] as const)
      expect(pixels(avatarSvg(rivalOf(id).avatar)), id).toEqual(pixels(art[id]));
    expect(pixels(avatarSvg(MOZO))).toEqual(pixels(mozoArt));
    expect(pixels(avatarSvg(PARROQUIANO))).toEqual(pixels(parroquianoArt));
  });

  it('the portrait is a 32 x 32 pixel grid with no gradients, curves or leftover variables', () => {
    for (const hair of HAIRS)
      for (const hat of [...HATS, ...PRIZE_HATS])
        for (const extra of EXTRAS) {
          const svg = avatarSvg({ skin: 0, hair, hairColor: 0, hat, extra, bg: 0 });
          expect(svg).not.toMatch(/NaN|undefined|var\(|Gradient|<circle|<ellipse|[QCA]\d/);
          expect(svg).toContain('viewBox="0 0 32 32"');
          expect(svg).toContain('shape-rendering="crispEdges"');
        }
  });

  it('every skin, hair colour, backdrop, body and cloth changes the drawing', () => {
    const base = { skin: 0, hair: 'largo', hairColor: 0, hat: 'ninguno', extra: 'ninguno', bg: 0 } as const;
    const count = (variants: object[]) => new Set(variants.map((v) => avatarSvg({ ...base, ...v }))).size;
    expect(count(SKINS.map((_, skin) => ({ skin })))).toBe(SKINS.length);
    expect(count(HAIR_COLORS.map((_, hairColor) => ({ hairColor })))).toBe(HAIR_COLORS.length);
    expect(count(BACKDROPS.map((_, bg) => ({ bg, cloth: 0 })))).toBe(BACKDROPS.length);
    expect(count(BODIES.map((body) => ({ body })))).toBe(BODIES.length);
    expect(count(CLOTHS.map((_, cloth) => ({ cloth })))).toBe(CLOTHS.length);
  });

  it('without clothes of its own the shirt takes the colour that goes with the backdrop', () => {
    expect(avatarSvg({ ...PARROQUIANO, cloth: undefined, bg: 2 })).toBe(avatarSvg({ ...PARROQUIANO, cloth: 2, bg: 2 }));
  });

  describe('Rostro', () => {
    /** A recipe saved before the face piece existed. */
    const saved = { skin: 4, hair: 'rodete', hairColor: 5, hat: 'paja', extra: 'aros', bg: 3 } as const;

    it('offers the current face and a feminine one', () => {
      expect(FACES).toEqual(['clasico', 'femenino']);
    });

    it('a saved recipe without a face loads as the current face, every other piece unchanged', () => {
      expect(cleanAvatar(migrateAvatar(saved), 'x')).toEqual(saved);
      expect(avatarSvg(saved)).toBe(avatarSvg({ ...saved, face: 'clasico' }));
      expect(avatarSvg(saved)).not.toBe(avatarSvg({ ...saved, face: 'femenino' }));
    });

    it('keeps a chosen face', () => {
      expect(cleanAvatar({ ...saved, face: 'femenino' }, 'x')).toEqual({ ...saved, face: 'femenino' });
    });

    it('an unknown face is replaced from the seed, like any other unknown piece', () => {
      const r = cleanAvatar({ ...saved, face: 'marciano' as never }, 'x');
      expect(r).toEqual({ ...saved, face: randomAvatar('x').face });
    });

    it('a random avatar reaches both faces', () => {
      const seen = new Set(Array.from({ length: 100 }, (_, i) => randomAvatar(`semilla-${i}`).face));
      expect([...seen].sort()).toEqual([...FACES].sort());
    });

    it('a seed still gives the pieces it gave before the face existed', () => {
      expect(randomAvatar('mine')).toMatchObject({ skin: 0, hair: 'calvo', hairColor: 1, hat: 'paja', extra: 'ninguno', bg: 5 });
      expect(randomAvatar('parroquiano')).toMatchObject({ skin: 4, hair: 'rodete', hairColor: 5, hat: 'vincha', extra: 'anteojos', bg: 4 });
    });

    it('the feminine face takes the skin tone and layers under every hair', () => {
      for (const hair of HAIRS) {
        const drawn = SKINS.map((_, skin) => avatarSvg({ ...saved, skin, hair, face: 'femenino' }));
        expect(new Set(drawn).size).toBe(SKINS.length);
        for (const svg of drawn) expect(svg).not.toMatch(/NaN|undefined|var\(/);
      }
    });
  });

  it('a title is escaped before it reaches the markup', () => {
    const svg = avatarSvg(PARROQUIANO, '"><script>');
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('aria-label="&quot;&gt;&lt;script&gt;"');
  });
});
