import { describe, expect, it } from 'vitest';
import { AMBIENTS, cleanLook, defaultLook } from './look';

describe('Ambientación de la apariencia', () => {
  it('por defecto es el hotel', () => {
    expect(defaultLook().ambient).toBe('hotel');
    expect(AMBIENTS).toEqual(['hotel', 'bodegon']);
  });

  it('una apariencia guardada sin ambientación queda en hotel y conserva lo demás', () => {
    const old = { theme: 'onix', felt: 'madera', text: 2, num: 1, noColor: true } as const;
    expect(cleanLook(old)).toEqual({ ...old, ambient: 'hotel' });
  });

  it('una ambientación desconocida vuelve a hotel', () => {
    for (const ambient of ['playa', 3, null, '', 'Bodegon']) {
      expect(cleanLook({ ambient } as never).ambient, String(ambient)).toBe('hotel');
    }
  });

  it('el bodegón se conserva al guardar y volver a leer', () => {
    const look = { ...defaultLook(), ambient: 'bodegon' as const };
    expect(cleanLook(JSON.parse(JSON.stringify(look)))).toEqual(look);
  });

  it('sin nada guardado devuelve la apariencia por defecto', () => {
    expect(cleanLook(null)).toEqual(defaultLook());
    expect(cleanLook(undefined)).toEqual(defaultLook());
  });
});
