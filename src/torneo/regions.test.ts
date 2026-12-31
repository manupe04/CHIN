import { describe, expect, it } from 'vitest';
import { ALL_RIVALS, BUENOS_AIRES } from '../bot/rivals';
import { homeOf, REGIONS, rivalsOf } from './regions';

describe('the Rivales of each Región', () => {
  it('are the seven of the Tabla in order, and then the Campeón', () => {
    expect(rivalsOf('buenos-aires')).toEqual([...BUENOS_AIRES.table, BUENOS_AIRES.champion]);
  });

  it.each(REGIONS.map((r) => [r.id, r.play] as const))('%s has seven in the Tabla, getting harder, and a Campeón above all of them', (_id, play) => {
    const stars = play.table.map((r) => r.stars);
    expect(stars).toHaveLength(7);
    expect(stars).toEqual([...stars].sort((a, b) => a - b));
    expect(play.champion.stars).toBeGreaterThan(stars.at(-1)!);
  });

  it('Nélida and Aurelio are the Campeones of Noroeste and Patagonia', () => {
    expect(rivalsOf('noroeste').at(-1)!.id).toBe('nelida');
    expect(rivalsOf('patagonia').at(-1)!.id).toBe('aurelio');
  });

  it('Malvinas is the last one, after Patagonia', () => {
    expect(REGIONS.map((r) => r.id).slice(-2)).toEqual(['patagonia', 'malvinas']);
    expect(rivalsOf('malvinas').at(-1)!.id).toBe('reginaldo');
  });

  it('most of the 56 Rivales are of a middle level, with few at both ends', () => {
    const of = (from: number, to: number) => ALL_RIVALS.filter((r) => r.stars >= from && r.stars <= to).length;
    expect(ALL_RIVALS).toHaveLength(56);
    expect(of(2, 3.5)).toBeGreaterThan(56 * 0.7);
    expect(of(1, 1.5)).toBeLessThanOrEqual(5);
    expect(of(4, 5)).toBeLessThanOrEqual(10);
    expect(of(3, 3)).toBeGreaterThanOrEqual(Math.max(of(2, 2), of(2.5, 2.5), of(3.5, 3.5)));
    // After the first one, every Región has somebody of 4 stars or more.
    for (const r of REGIONS.slice(1)) expect(Math.max(...rivalsOf(r.id).map((p) => p.stars))).toBeGreaterThanOrEqual(4);
  });

  it('every Rival belongs to one Región and only one', () => {
    const all = REGIONS.flatMap((r) => rivalsOf(r.id));
    expect(all.map((r) => r.id).sort()).toEqual(ALL_RIVALS.map((r) => r.id).sort());
    for (const r of all) expect(rivalsOf(homeOf(r.id))).toContain(r);
  });
});
