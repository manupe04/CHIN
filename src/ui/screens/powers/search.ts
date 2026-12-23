/** The catalogue's order and its search. */
import { ALL_POWERS, POWER_KIND, POWER_KINDS, type PowerId } from '../../../engine/types';
import { i18n } from '../../../lib/i18n.svelte';

/** Every power up, grouped by kind: Ataque, Defensa, Ventaja. */
export const ORDER: readonly PowerId[] = [...ALL_POWERS].sort(
  (a, b) => POWER_KINDS.indexOf(POWER_KIND[a]) - POWER_KINDS.indexOf(POWER_KIND[b]),
);

/** What a power up can be found by, in the current language: its name, its kind and what it does. */
export function powerWords(id: PowerId): string[] {
  const { name, short } = i18n.power(id);
  return [name, i18n.t.kinds[POWER_KIND[id]], short, i18n.t.catalog.sheets[id].what];
}

/** Lower case and without accents, so that "salon" finds "Salón". */
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** The power ups that have every word of the query, in catalogue order. An empty query keeps them all. */
export function searchPowers(query: string, words: (id: PowerId) => string[]): PowerId[] {
  const wanted = plain(query).split(/\s+/).filter(Boolean);
  return ORDER.filter((id) => {
    const text = plain(words(id).join(' '));
    return wanted.every((word) => text.includes(word));
  });
}
