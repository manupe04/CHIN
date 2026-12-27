import { expect, it } from 'vitest';
import { ALL_POWERS, POWER_KIND, POWER_KINDS } from '../../../engine/types';
import { ORDER } from './order';

it('keeps the eight grouped Ataque, Defensa, Ventaja', () => {
  expect([...ORDER].sort()).toEqual([...ALL_POWERS].sort());
  const kinds = ORDER.map((id) => POWER_KINDS.indexOf(POWER_KIND[id]));
  expect(kinds).toEqual([...kinds].sort((a, b) => a - b));
});
