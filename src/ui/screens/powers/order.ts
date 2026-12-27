import { ALL_POWERS, POWER_KIND, POWER_KINDS, type PowerId } from '../../../engine/types';

/** The catalogue's order: every power up, grouped by kind (Ataque, Defensa, Ventaja). */
export const ORDER: readonly PowerId[] = [...ALL_POWERS].sort(
  (a, b) => POWER_KINDS.indexOf(POWER_KIND[a]) - POWER_KINDS.indexOf(POWER_KIND[b]),
);
