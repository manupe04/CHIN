import { ALL_POWERS, POWER_KIND, type PowerId, type PowerKind } from '../engine/types';

/** Minúsculas y sin tildes, para que "cerrojo" encuentre "Cerrojo" y "croupier" encuentre "Croupiér". */
const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/**
 * Los power ups que coinciden con lo buscado y con el tipo elegido, en el orden del catálogo.
 * Cada palabra de la búsqueda tiene que aparecer en el nombre o en alguna de las descripciones.
 */
export function searchPowers(
  query: string,
  kind: PowerKind | null,
  text: (id: PowerId) => { name: string; short: string; long: string },
): PowerId[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return ALL_POWERS.filter((id) => {
    if (kind && POWER_KIND[id] !== kind) return false;
    const { name, short, long } = text(id);
    const hay = plain(`${name} ${short} ${long}`);
    return words.every((w) => hay.includes(w));
  });
}
