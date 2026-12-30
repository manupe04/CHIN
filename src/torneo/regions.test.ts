import { describe, expect, it } from 'vitest';
import { ALL_RIVALS, BUENOS_AIRES } from '../bot/rivals';
import { homeOf, REGIONS, rivalsOf } from './regions';

describe('the Rivales of each Región', () => {
  it('are the seven of the Tabla in order, and then the Campeón', () => {
    expect(rivalsOf('buenos-aires')).toEqual([...BUENOS_AIRES.table, BUENOS_AIRES.champion]);
  });

  it('are only the Campeón where the Región is still being made and they can already be played', () => {
    expect(rivalsOf('noroeste').map((r) => r.id)).toEqual(['nelida']);
    expect(rivalsOf('patagonia').map((r) => r.id)).toEqual(['aurelio']);
    expect(rivalsOf('cuyo')).toEqual([]);
  });

  it('every Rival belongs to one Región and only one', () => {
    const all = REGIONS.flatMap((r) => rivalsOf(r.id));
    expect(all.map((r) => r.id).sort()).toEqual(ALL_RIVALS.map((r) => r.id).sort());
    for (const r of all) expect(rivalsOf(homeOf(r.id))).toContain(r);
  });
});
