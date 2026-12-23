/** The order and the movement of the catalogue, one power up per page. */
import { ALL_POWERS, POWER_KIND, POWER_KINDS, type PowerId, type PowerKind } from '../../../engine/types';

/** Every power up, grouped by kind: Ataque, Defensa, Ventaja. */
export const PAGES: readonly PowerId[] = [...ALL_POWERS].sort(
  (a, b) => POWER_KINDS.indexOf(POWER_KIND[a]) - POWER_KINDS.indexOf(POWER_KIND[b]),
);

/** Page number of a power up, counted from 1. */
export const positionOf = (id: PowerId): number => PAGES.indexOf(id) + 1;

/** The page before (-1) or after (1), going round. */
export const step = (id: PowerId, by: 1 | -1): PowerId => PAGES[(PAGES.indexOf(id) + by + PAGES.length) % PAGES.length];

/** The first page of a kind. */
export const firstOfKind = (kind: PowerKind): PowerId => PAGES.find((id) => POWER_KIND[id] === kind)!;
