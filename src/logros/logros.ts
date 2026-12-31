/**
 * The Logros, pure: what each one asks for and how far the person is. It knows nothing about the screen or where
 * they are saved. Their names and texts are in `lib/i18n.svelte.ts` and their art in `assets/pixel/logros/`.
 */
import type { RegionId } from '../torneo/regions';

/** A finished Partida, as the Logros see it. */
export interface PlayedMatch {
  won: boolean;
  ms: number;
  chinOk: number;
  chinBad: number;
  /** Power ups the person used. */
  powers: number;
  powerUps: boolean;
  decks: number;
  /** The level of the Rival. */
  stars: number;
  /** The Región the Rival is from. */
  home: RegionId;
  /** Cards the Rival had left. */
  foeLeft: number;
  /** Times the Escudo del Mozo of the person stopped something. */
  saved: number;
  /** Times the Rival sang a Chin mal cantado under an Espejismo of the person. */
  fooled: number;
  /** The hour of the day it ended, from 0 to 23. */
  hour: number;
}

/** Everything a Logro can depend on. `match` is the Partida that has just ended, if any. */
export interface Facts {
  wins: number;
  chinOk: number;
  /** Regiones won, and Rivales beaten in La Vuelta. */
  regions: number;
  beaten: number;
  match: PlayedMatch | null;
}

interface Logro {
  /** Kept secret until it is won. */
  hidden?: true;
  /** What `have` has to reach. Above 1 the progress is shown. */
  goal: number;
  have: (f: Facts) => number;
}

/** Won in a single Partida. */
const once = (test: (m: PlayedMatch) => boolean, hidden?: true): Logro => ({
  hidden,
  goal: 1,
  have: ({ match }) => (match && test(match) ? 1 : 0),
});
/** Won by adding up. */
const total = (goal: number, have: Logro['have']): Logro => ({ goal, have });

export const LOGROS = {
  primera: total(1, (f) => f.wins),
  cliente: total(10, (f) => f.wins),
  mesa: total(50, (f) => f.wins),
  chin: total(1, (f) => f.chinOk),
  garganta: total(100, (f) => f.chinOk),
  bolso: total(1, (f) => f.regions),
  entera: total(7, (f) => f.regions),
  conocido: total(28, (f) => f.beaten),
  antigua: once((m) => m.won && !m.powerUps),
  larga: once((m) => m.won && m.decks === 3),
  estrellas: once((m) => m.won && m.stars === 5),
  cortito: once((m) => m.won && m.ms < 120_000),
  pelo: once((m) => m.won && m.foeLeft === 1, true),
  callado: once((m) => m.won && m.chinOk + m.chinBad === 0, true),
  limpias: once((m) => m.won && m.powerUps && m.powers === 0, true),
  humo: once((m) => m.fooled > 0, true),
  bandeja: once((m) => m.saved > 0, true),
  pava: once((m) => m.chinBad >= 3, true),
  te: once((m) => m.won && m.home === 'malvinas' && m.hour === 17, true),
  cierre: once((m) => m.won && m.hour < 5, true),
} satisfies Record<string, Logro>;

export type LogroId = keyof typeof LOGROS;
export const LOGRO_IDS = Object.keys(LOGROS) as LogroId[];

export const logroOf = (id: LogroId): Logro => LOGROS[id];

/** The Logros these facts are enough for, that were not won before. */
export const earned = (facts: Facts, got: readonly LogroId[]): LogroId[] =>
  LOGRO_IDS.filter((id) => !got.includes(id) && LOGROS[id].have(facts) >= LOGROS[id].goal);
