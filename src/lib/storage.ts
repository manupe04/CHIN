import { deckCount } from '../engine/rules';
import { PARROQUIANO, cleanAvatar, migrateAvatar, type AvatarRecipe } from '../avatar/avatar';
import { ALL_RIVALS, type RivalId } from '../bot/rivals';
import { ALL_POWERS, POWERS_DEALT, type Options, type PowerId } from '../engine/types';
import { LOGRO_IDS, type LogroId } from '../logros/logros';
import { REGIONS, type RegionId } from '../torneo/regions';
import { cleanTorneo, type Torneo } from '../torneo/torneo';
import { cleanLook, defaultLook, type Look } from './look';

/** The Dorsos a person can play with. */
export const GAME_BACKS = ['rojo', 'verde', 'mostaza', 'turquesa', 'violeta', 'terracota', 'azul', 'celeste'] as const;
export type GameBack = (typeof GAME_BACKS)[number];

export interface Settings {
  lang: 'es' | 'en';
  volume: number;
  /** How loud the murmur of the bar is, inside `volume`. */
  ambience: number;
  name: string;
  options: Options;
  /** The power ups the person chose to play with, up to three. Those missing are dealt at random. */
  loadout: PowerId[];
  look: Look;
  /** El retrato armado del jugador. Se conserva aunque use una imagen propia. */
  avatar: AvatarRecipe;
  /** The colour of the Dorso. All but red are won in La Vuelta. */
  back: GameBack;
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

/**
 * The prefix of everything the game saves. It keeps the name of the art deco version on purpose: renaming it
 * would leave every returning player without settings, history and picture.
 */
const KEY = 'chin-grand-hotel';

/**
 * How the settings are kept. `avatar` is the one the 32 x 32 version left: it stays as it was, because that version may
 * be open in the same browser (production and tests share it) and would swap the pieces it does not know for random
 * ones. The Avatar of now goes in `avatar64`, which that version writes back without looking at it.
 */
type SavedSettings = Omit<Settings, 'avatar'> & { avatar?: unknown; avatar64?: unknown };

/** Seed for the pieces a damaged saved avatar is missing. */
const AVATAR_SEED = 'parroquiano';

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
  const { avatar64, ...s } = load<SavedSettings>('settings', {
    lang: browserLang(),
    volume: 0.7,
    ambience: 0.4,
    name: '',
    options: defaultOptions(),
    loadout: [],
    look: defaultLook(),
    back: 'rojo',
    tutorialSeen: false,
  });
  // Lo guardado puede ser de una versión anterior: se completan las opciones que falten.
  s.options = { ...defaultOptions(), ...s.options };
  s.options.decks = deckCount(s.options.decks);
  s.loadout = Array.isArray(s.loadout) ? ALL_POWERS.filter((id) => s.loadout.includes(id)).slice(0, POWERS_DEALT) : [];
  s.look = cleanLook(s.look);
  if (!GAME_BACKS.includes(s.back)) s.back = 'rojo';
  // An older save names pieces that no longer exist: translate them by meaning first,
  // or cleaning would swap each one for a random piece.
  const avatar = cleanAvatar(avatar64 ?? (s.avatar === undefined ? PARROQUIANO : migrateAvatar(s.avatar)), AVATAR_SEED);
  s.tutorialSeen = s.tutorialSeen === true;
  return { ...s, avatar };
}
export function saveSettings(s: Settings) {
  const { avatar } = load<Pick<SavedSettings, 'avatar'>>('settings', {});
  save('settings', { ...s, avatar, avatar64: s.avatar } satisfies SavedSettings);
}

export const emptyHistory = (): History => ({ rivals: {}, chinOk: 0, chinBad: 0, powers: 0, playMs: 0 });
export const loadHistory = () => load<History>('history', emptyHistory());
export const saveHistory = (h: History) => save('history', h);

/** The Logros won, in the order of the list. One that does not exist any more is dropped. */
export function loadLogros(): LogroId[] {
  const { got } = load<{ got: unknown }>('logros', { got: [] });
  return Array.isArray(got) ? LOGRO_IDS.filter((id) => got.includes(id)) : [];
}
export const saveLogros = (got: LogroId[]) => save('logros', { got });

/** The progress in La Vuelta. */
export interface VueltaSave {
  /** The Torneo being played, or the last one played, in each Región. */
  torneos: Partial<Record<RegionId, Torneo>>;
  won: RegionId[];
  /** Rivales beaten in La Vuelta. */
  beaten: RivalId[];
  /** What the Mozo already told: `región:open` and `región:close`. */
  heard: string[];
}

/** Loads the progress, checked: what does not make sense is dropped and the rest stays. */
export function loadVuelta(): VueltaSave {
  const raw = load<Partial<Record<keyof VueltaSave, unknown>>>('vuelta', {});
  const list = (v: unknown): unknown[] => (Array.isArray(v) ? [...new Set(v)] : []);
  const torneos: VueltaSave['torneos'] = {};
  for (const { id, play } of REGIONS) {
    const t = cleanTorneo((raw.torneos as Record<string, unknown> | undefined)?.[id], play.table);
    if (t) torneos[id] = t;
  }
  return {
    torneos,
    won: REGIONS.map((r) => r.id).filter((id) => list(raw.won).includes(id)),
    beaten: ALL_RIVALS.map((r) => r.id).filter((id) => list(raw.beaten).includes(id)),
    heard: list(raw.heard).filter((h): h is string => typeof h === 'string'),
  };
}
export const saveVuelta = (v: VueltaSave) => save('vuelta', v);

/**
 * La imagen propia del jugador, ya recortada y achicada. Vive solo en este dispositivo (ADR 0003)
 * y se guarda aparte de los ajustes porque pesa mucho más que ellos.
 * It is stored at `PHOTO_SIDE` and never rewritten on load: the 32 x 32 pixel look is made when it is drawn.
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
