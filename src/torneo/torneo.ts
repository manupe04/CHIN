/**
 * The rules of a Torneo, pure: the fixture, the results between Rivales, the Tabla and the Final. It knows nothing
 * about the screen, the clock or where the progress is saved.
 *
 * Eight Jugadores, seven rounds (fechas). The person plays the Rivales in the order of the Región; the other three
 * Partidas of each round are drawn from the seed of the Torneo, so the same Torneo always tells the same story.
 */
import type { RivalProfile } from '../bot/rivals';

export const POINTS = { win: 3, close: 1 } as const;
/** With this many cards left or fewer, losing still gives a point. */
export const CLOSE_LOSS = 10;

/** One Partida of the person: whether it was won, and the cards left when it was not. */
export interface Outcome {
  won: boolean;
  left: number;
}

export interface Torneo {
  seed: number;
  /** The person's Partidas, one per round, in order. */
  played: Outcome[];
  /** The Final was won: the Región is won. */
  champion: boolean;
}

/** A row of the Tabla. `rival` is the index in the cast of the Región, or `null` for the person. */
export interface Row {
  rival: number | null;
  points: number;
  won: number;
  lost: number;
}

export type Stage = 'table' | 'final' | 'missed' | 'won';

export const newTorneo = (seed: number): Torneo => ({ seed: seed >>> 0, played: [], champion: false });

export const pointsFor = (o: Outcome) => (o.won ? POINTS.win : o.left <= CLOSE_LOSS ? POINTS.close : 0);

/** A number from 0 to 1 that depends only on what it is asked for. */
function draw(...keys: number[]): number {
  let h = 2166136261;
  for (const k of keys) h = Math.imul(h ^ (k + 0x9e37), 16777619) ^ (h >>> 13);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The Partidas between Rivales of a round: everyone but the one who plays the person, whose index is the round's. */
export function pairs(round: number, count = 7): [number, number][] {
  return Array.from({ length: (count - 1) / 2 }, (_, k) => [(round + k + 1) % count, (round - k - 1 + count) % count]);
}

interface Match {
  winner: number | null;
  loser: number | null;
  close: boolean;
}

/**
 * Every Partida so far. Between two Rivales the level counts, and so does the Tabla: whoever is ahead stumbles more
 * often. It keeps the top close, so a person who loses one or two Partidas is still in the race.
 */
function matches(t: Torneo, cast: RivalProfile[]): Match[] {
  const wins = cast.map(() => 0);
  return t.played.flatMap((o, round) => {
    const day: Match[] = pairs(round, cast.length).map(([a, b]) => {
      const edge = (cast[a].stars - cast[b].stars) / 4 - (wins[a] - wins[b]) / 2.5;
      const first = draw(t.seed, round, a, b, 1) < 1 / (1 + 10 ** -edge);
      return { winner: first ? a : b, loser: first ? b : a, close: draw(t.seed, round, a, b, 2) < 0.3 };
    });
    day.push({ winner: o.won ? null : round, loser: o.won ? round : null, close: !o.won && o.left <= CLOSE_LOSS });
    for (const m of day) if (m.winner !== null) wins[m.winner]++;
    return day;
  });
}

/**
 * The Tabla after the rounds played so far. Equal points are settled by the Partidas between those who are tied;
 * if that does not settle it, the person goes first and then the Rival of the higher level.
 */
export function standings(t: Torneo, cast: RivalProfile[]): Row[] {
  const all = matches(t, cast);
  const rows: Row[] = [null, ...cast.keys()].map((rival) => ({ rival, points: 0, won: 0, lost: 0 }));
  const row = (rival: number | null) => rows.find((r) => r.rival === rival)!;
  for (const m of all) {
    row(m.winner).won++;
    row(m.winner).points += POINTS.win;
    row(m.loser).lost++;
    if (m.close) row(m.loser).points += POINTS.close;
  }
  /** Wins of a row against the others with the same points. */
  const among = new Map(
    rows.map((r) => {
      const tied = new Set(rows.filter((o) => o !== r && o.points === r.points).map((o) => o.rival));
      return [r, all.filter((m) => m.winner === r.rival && tied.has(m.loser)).length];
    }),
  );
  const level = (r: Row) => (r.rival === null ? Infinity : cast[r.rival].stars);
  return rows.sort((a, b) => b.points - a.points || among.get(b)! - among.get(a)! || (level(b) === level(a) ? 0 : level(b) - level(a)));
}

export const placeOf = (rows: Row[]) => rows.findIndex((r) => r.rival === null) + 1;

/** Where the Torneo is: playing the Tabla, at the Final, out of it, or won. */
export function stage(t: Torneo, cast: RivalProfile[]): Stage {
  if (t.champion) return 'won';
  if (t.played.length < cast.length) return 'table';
  return placeOf(standings(t, cast)) === 1 ? 'final' : 'missed';
}

/** The Torneo after a Partida of the person: the next one of the Tabla, or the Final. Losing the Final changes nothing. */
export function record(t: Torneo, cast: RivalProfile[], outcome: Outcome): Torneo {
  switch (stage(t, cast)) {
    case 'table':
      return { ...t, played: [...t.played, outcome] };
    case 'final':
      return outcome.won ? { ...t, champion: true } : t;
    default:
      return t;
  }
}

/** A saved Torneo, checked: anything that does not add up is dropped, and a broken one gives nothing. */
export function cleanTorneo(saved: unknown, cast: RivalProfile[]): Torneo | null {
  const s = saved as Partial<Torneo> | null;
  if (!s || typeof s !== 'object' || !Number.isFinite(s.seed) || !Array.isArray(s.played)) return null;
  const ok = (o: Partial<Outcome> | null) => !!o && typeof o.won === 'boolean' && Number.isFinite(o.left) && o.left! >= 0;
  if (s.played.length > cast.length || !s.played.every(ok)) return null;
  const t: Torneo = { seed: s.seed! >>> 0, played: s.played.map(({ won, left }) => ({ won, left })), champion: false };
  t.champion = s.champion === true && stage(t, cast) === 'final';
  return t;
}
