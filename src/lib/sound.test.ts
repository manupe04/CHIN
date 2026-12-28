import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALL_POWERS } from '../engine/types';
import { MURMUR, POWER_SFX, SFX, chinTakes, pick } from './sound';

const DIR = 'src/assets/sound';
const files = readdirSync(DIR).filter((f) => f.endsWith('.mp3')).map((f) => f.replace('.mp3', ''));
const takes = [...Object.values(SFX), ...Object.values(POWER_SFX), chinTakes(true, true), chinTakes(false, false)].flat();
const used = new Set([...takes.flatMap((t) => t.of), MURMUR.file]);

describe('sound', () => {
  it('every recording a sound names is there, and none is left unused', () => {
    expect([...used].sort()).toEqual([...files].sort());
  });

  it('every recording says where it comes from', () => {
    const licences = readFileSync(`${DIR}/LICENCES.md`, 'utf8');
    for (const f of files) expect(licences, f).toContain(`\`${f}\``);
  });

  it('every power up has its own sound', () => {
    const own = ALL_POWERS.map((id) => POWER_SFX[id].flatMap((t) => t.of).join());
    expect(new Set(own).size).toBe(ALL_POWERS.length);
  });

  it('a right Chin clinks, a wrong one breaks a glass, and the notes say how it went for the person', () => {
    const names = (ok: boolean, good: boolean) => chinTakes(ok, good).flatMap((t) => t.of);
    expect(names(true, true)).toEqual(['clink', 'up']);
    expect(names(true, false)).toEqual(['clink', 'down']);
    expect(names(false, true)).toEqual(['break', 'up']);
    expect(names(false, false)).toEqual(['break', 'down']);
  });

  it('never plays the same recording of a card twice in a row', () => {
    let last = '';
    for (let i = 0; i < 50; i++) {
      const name = pick(SFX.card[0].of);
      expect(name).not.toBe(last);
      last = name;
    }
  });
});
