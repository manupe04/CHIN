import { describe, expect, it } from 'vitest';
import { BUENOS_AIRES } from '../bot/rivals';
import { REGIONS } from './regions';
import { cleanTorneo, newTorneo, pairs, placeOf, pointsFor, record, stage, standings, type Outcome, type Torneo } from './torneo';

const cast = BUENOS_AIRES.table;
const WIN: Outcome = { won: true, left: 0 };
const LOSS: Outcome = { won: false, left: 30 };
const CLOSE: Outcome = { won: false, left: 10 };
const run = (outcomes: Outcome[], seed = 1): Torneo => outcomes.reduce((t, o) => record(t, cast, o), newTorneo(seed));
const me = (t: Torneo) => standings(t, cast).find((r) => r.rival === null)!;
const seven = (...o: Outcome[]) => [...o, ...Array<Outcome>(7 - o.length).fill(WIN)];
const seeds = Array.from({ length: 300 }, (_, i) => i * 977 + 5);

describe('puntos', () => {
  it('winning gives 3, losing 0, and losing with 10 cards or fewer gives 1', () => {
    expect([WIN, LOSS, CLOSE, { won: false, left: 11 }].map(pointsFor)).toEqual([3, 0, 1, 0]);
    expect(me(run([WIN, CLOSE, LOSS]))).toMatchObject({ points: 4, won: 1, lost: 2 });
  });
});

describe('fixture', () => {
  it('every Rival meets every other exactly once, and plays once per round', () => {
    const met = new Set<string>();
    for (let round = 0; round < 7; round++) {
      const day = pairs(round);
      expect(new Set([round, ...day.flat()]).size).toBe(7);
      for (const p of day) met.add([...p].sort().join('-'));
    }
    expect(met.size).toBe(21);
  });
});

describe('tabla', () => {
  it('starts at zero with the eight Jugadores', () => {
    const rows = standings(newTorneo(1), cast);
    expect(rows).toHaveLength(8);
    expect(rows.every((r) => r.points === 0)).toBe(true);
  });

  it('after each round everyone has played the same number of Partidas', () => {
    for (let n = 1; n <= 7; n++)
      for (const r of standings(run(Array(n).fill(WIN)), cast)) expect(r.won + r.lost).toBe(n);
  });

  it('tells the same story for the same seed, and past rounds never change', () => {
    const three = run([WIN, LOSS, CLOSE]);
    expect(standings(three, cast)).toEqual(standings(run([WIN, LOSS, CLOSE]), cast));
    // What a Rival had after three rounds only grows with the fourth.
    const before = new Map(standings(three, cast).map((r) => [r.rival, r.points]));
    for (const r of standings(record(three, cast, WIN), cast)) expect(r.points).toBeGreaterThanOrEqual(before.get(r.rival)!);
  });

  it('a tie on points is settled by the Partida between the two', () => {
    let checked = 0;
    for (const seed of seeds) {
      const t = run([LOSS, WIN, WIN, LOSS, WIN, WIN, LOSS], seed);
      const rows = standings(t, cast);
      const mine = rows.find((r) => r.rival === null)!;
      const tied = rows.filter((r) => r !== mine && r.points === mine.points);
      if (tied.length !== 1) continue;
      checked++;
      const beaten = t.played[tied[0].rival!].won;
      expect(rows.findIndex((r) => r.rival === null) < rows.indexOf(tied[0])).toBe(beaten);
    }
    expect(checked).toBeGreaterThan(20);
  });
});

describe('torneo', () => {
  it('winning every Partida leads to the Final, and winning it wins the Región', () => {
    const t = run(seven());
    expect(stage(run([WIN]), cast)).toBe('table');
    expect(stage(t, cast)).toBe('final');
    expect(stage(record(t, cast, WIN), cast)).toBe('won');
  });

  it('losing the Final leaves it open to try again, with the Tabla as it was', () => {
    const t = run(seven());
    expect(record(t, cast, LOSS)).toEqual(t);
    expect(stage(record(t, cast, LOSS), cast)).toBe('final');
  });

  it('losing everything misses the Final, and nothing more is counted', () => {
    const t = run(Array(7).fill(LOSS));
    expect(stage(t, cast)).toBe('missed');
    expect(record(t, cast, WIN)).toBe(t);
  });

  it.each(REGIONS.map((r) => [r.id, r.play.table] as const))('%s: one loss nearly always still reaches the Final, two often do, four hardly ever', (_id, cast) => {
    const share = (...o: Outcome[]) =>
      seeds.filter((seed) => placeOf(standings({ seed, played: seven(...o), champion: false }, cast)) === 1).length / seeds.length;
    expect(share(LOSS)).toBeGreaterThan(0.85);
    expect(share(LOSS, LOSS)).toBeGreaterThan(0.5);
    expect(share(LOSS, LOSS, LOSS, LOSS)).toBeLessThan(0.1);
  });
});

describe('cleanTorneo', () => {
  it('gives back a good one', () => {
    const won = record(run(seven()), cast, WIN);
    for (const t of [newTorneo(4), run([WIN, CLOSE]), won]) expect(cleanTorneo(JSON.parse(JSON.stringify(t)), cast)).toEqual(t);
  });

  it('drops what does not add up', () => {
    for (const junk of [null, 7, 'x', {}, { seed: 1 }, { seed: 'a', played: [] }, { seed: 1, played: [{ won: 'yes', left: 1 }] }, { seed: 1, played: Array(8).fill(WIN) }])
      expect(cleanTorneo(junk, cast)).toBeNull();
    // A Final cannot be won without reaching it.
    expect(cleanTorneo({ ...run([WIN]), champion: true }, cast)).toMatchObject({ champion: false });
  });
});
