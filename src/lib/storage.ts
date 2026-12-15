import { deckCount } from '../engine/rules';
import type { Options } from '../engine/types';

export interface Settings {
  lang: 'es' | 'en';
  volume: number;
  name: string;
  options: Options;
}

export interface History {
  rivals: Record<string, { w: number; l: number }>;
  chinOk: number;
  chinBad: number;
  powers: number;
  playMs: number;
}

const KEY = 'chin-grand-hotel';

function load<T>(part: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${KEY}:${part}`);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function save(part: string, value: unknown) {
  try {
    localStorage.setItem(`${KEY}:${part}`, JSON.stringify(value));
  } catch {
    // Sin almacenamiento (modo privado): el juego sigue, solo no recuerda.
  }
}

const browserLang = (): 'es' | 'en' =>
  typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';

const defaultOptions = (): Options => ({ powerUps: true, refill: 'auto', decks: 1 });

export function loadSettings(): Settings {
  const s = load<Settings>('settings', { lang: browserLang(), volume: 0.7, name: '', options: defaultOptions() });
  // Lo guardado puede ser de una versión anterior: se completan las opciones que falten.
  s.options = { ...defaultOptions(), ...s.options };
  s.options.decks = deckCount(s.options.decks);
  return s;
}
export const saveSettings = (s: Settings) => save('settings', s);

export const emptyHistory = (): History => ({ rivals: {}, chinOk: 0, chinBad: 0, powers: 0, playMs: 0 });
export const loadHistory = () => load<History>('history', emptyHistory());
export const saveHistory = (h: History) => save('history', h);
