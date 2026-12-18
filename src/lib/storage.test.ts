import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadSettings } from './storage';

/** Simula lo que quedó guardado en el navegador. */
function stored(settings: unknown) {
  const raw = JSON.stringify(settings);
  vi.stubGlobal('localStorage', { getItem: () => raw, setItem: () => {} });
}

describe('ajustes guardados', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sin nada guardado, la partida es de 1 baraja', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
    expect(loadSettings().options).toEqual({ powerUps: true, refill: 'auto', decks: 1 });
  });

  it('ajustes de una versión sin barajas quedan en 1 y conservan lo demás', () => {
    stored({ name: 'Ana', options: { powerUps: false, refill: 'manual' } });
    const s = loadSettings();
    expect(s.name).toBe('Ana');
    expect(s.options).toEqual({ powerUps: false, refill: 'manual', decks: 1 });
  });

  it('respeta 2 o 3 barajas y vuelve a 1 ante un valor inválido', () => {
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

  it('sin apariencia guardada usa el tema Esmeralda con paño y tamaños normales', () => {
    stored({ name: 'Ana' });
    expect(loadSettings().look).toEqual({ theme: 'esmeralda', felt: 'pano', text: 0, num: 0, noColor: false, ambient: 'hotel' });
  });

  it('una apariencia rota se corrige campo por campo y conserva lo válido', () => {
    stored({ look: { theme: 'fucsia', felt: 'marmol', text: 9, num: 2, noColor: 'sí' } });
    expect(loadSettings().look).toEqual({ theme: 'esmeralda', felt: 'marmol', text: 0, num: 2, noColor: false, ambient: 'hotel' });
  });

  it('la ambientación bodegón guardada se conserva', () => {
    stored({ look: { theme: 'onix', felt: 'madera', text: 1, num: 0, noColor: true, ambient: 'bodegon' } });
    expect(loadSettings().look).toEqual({ theme: 'onix', felt: 'madera', text: 1, num: 0, noColor: true, ambient: 'bodegon' });
  });

  it('el jugador siempre tiene un avatar válido, y el mismo mientras no lo cambie', () => {
    stored({ name: 'Ana' });
    const first = loadSettings().avatar;
    expect(loadSettings().avatar).toEqual(first);
    stored({ avatar: { hat: 'galera', skin: 99 } });
    expect(loadSettings().avatar.hat).toBe('galera');
    expect(loadSettings().avatar.skin).toBeLessThan(6);
  });
});
