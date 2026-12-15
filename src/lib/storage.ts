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

export const loadSettings = () =>
  load<Settings>('settings', {
    lang: browserLang(),
    volume: 0.7,
    name: '',
    options: { powerUps: true, refill: 'auto' },
  });
export const saveSettings = (s: Settings) => save('settings', s);

export const emptyHistory = (): History => ({ rivals: {}, chinOk: 0, chinBad: 0, powers: 0, playMs: 0 });
export const loadHistory = () => load<History>('history', emptyHistory());
export const saveHistory = (h: History) => save('history', h);
