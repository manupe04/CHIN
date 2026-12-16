import { deckCount } from '../engine/rules';
import { cleanAvatar, randomAvatar, type AvatarRecipe } from '../avatar/avatar';
import type { Options } from '../engine/types';
import { cleanLook, defaultLook, type Look } from './look';

export interface Settings {
  lang: 'es' | 'en';
  volume: number;
  name: string;
  options: Options;
  look: Look;
  /** El retrato generado del jugador. Se conserva aunque use una imagen propia. */
  avatar: AvatarRecipe;
  /** Si el Conserje habla durante el tutorial. */
  voice: boolean;
  /** Si ya se le ofreció el tutorial a esta persona. */
  tutorialSeen: boolean;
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
  const s = load<Settings>('settings', {
    lang: browserLang(),
    volume: 0.7,
    name: '',
    options: defaultOptions(),
    look: defaultLook(),
    avatar: randomAvatar('huesped'),
    voice: true,
    tutorialSeen: false,
  });
  // Lo guardado puede ser de una versión anterior: se completan las opciones que falten.
  s.options = { ...defaultOptions(), ...s.options };
  s.options.decks = deckCount(s.options.decks);
  s.look = cleanLook(s.look);
  s.avatar = cleanAvatar(s.avatar, 'huesped');
  s.voice = s.voice !== false;
  s.tutorialSeen = s.tutorialSeen === true;
  return s;
}
export const saveSettings = (s: Settings) => save('settings', s);

export const emptyHistory = (): History => ({ rivals: {}, chinOk: 0, chinBad: 0, powers: 0, playMs: 0 });
export const loadHistory = () => load<History>('history', emptyHistory());
export const saveHistory = (h: History) => save('history', h);

/**
 * La imagen propia del jugador, ya recortada y achicada. Vive solo en este dispositivo (ADR 0003)
 * y se guarda aparte de los ajustes porque pesa mucho más que ellos.
 */
export function loadPhoto(): string | null {
  try {
    const raw = localStorage.getItem(`${KEY}:photo`);
    return raw && raw.startsWith('data:image/') ? raw : null;
  } catch {
    return null;
  }
}
export function savePhoto(photo: string | null) {
  try {
    if (photo) localStorage.setItem(`${KEY}:photo`, photo);
    else localStorage.removeItem(`${KEY}:photo`);
    return true;
  } catch {
    return false;
  }
}
