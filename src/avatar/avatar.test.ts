import { describe, expect, it } from 'vitest';
import { RIVALS } from '../bot/bot';
import { BACKDROPS, EXTRAS, HAIRS, HAIR_COLORS, HATS, SKINS, avatarSvg, cleanAvatar, randomAvatar } from './avatar';

describe('avatares', () => {
  it('la misma semilla da siempre el mismo avatar', () => {
    expect(randomAvatar('Roxy')).toEqual(randomAvatar('Roxy'));
  });

  it('semillas distintas recorren todas las piezas', () => {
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

  it('una receta rota o incompleta se completa con piezas válidas', () => {
    const r = cleanAvatar({ skin: 99, hair: 'rastas' as never, hat: 'galera' }, 'x');
    expect(r.hat).toBe('galera');
    expect(HAIRS).toContain(r.hair);
    expect(r.skin).toBeLessThan(SKINS.length);
    expect(cleanAvatar(null, 'x')).toEqual(randomAvatar('x'));
  });

  it('cada rival tiene un retrato válido y distinto', () => {
    const drawn = RIVALS.map((r) => {
      expect(cleanAvatar(r.avatar)).toEqual(r.avatar);
      return avatarSvg(r.avatar, r.name);
    });
    expect(new Set(drawn).size).toBe(RIVALS.length);
    expect(drawn[0]).toContain(`aria-label="${RIVALS[0].name}"`);
  });

  it('todas las combinaciones se dibujan sin números rotos', () => {
    for (const hair of HAIRS)
      for (const hat of HATS)
        for (const extra of EXTRAS) {
          const svg = avatarSvg({ skin: 0, hair, hairColor: 0, hat, extra, bg: 0 });
          expect(svg).not.toMatch(/NaN|undefined/);
        }
  });
});
