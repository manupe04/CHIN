/**
 * Avatares art déco armados con piezas. Una receta dice qué pieza va en cada lugar y
 * `avatarSvg` la dibuja como SVG sobre un lienzo de 100 x 100. No depende del navegador:
 * sirve igual para la pantalla, para las pruebas y para exportar a Figma.
 */

export const HAIRS = ['calvo', 'engominado', 'bob', 'ondas', 'rodete', 'largo'] as const;
export const HATS = ['ninguno', 'galera', 'fedora', 'cloche', 'vincha', 'botones'] as const;
export const EXTRAS = ['ninguno', 'monoculo', 'anteojos', 'bigote', 'collar', 'boquilla'] as const;

export type Hair = (typeof HAIRS)[number];
export type Hat = (typeof HATS)[number];
export type Extra = (typeof EXTRAS)[number];

/** Tonos de piel: [luz, sombra]. */
export const SKINS: [string, string][] = [
  ['#f6dcc0', '#dcb794'],
  ['#ecc39a', '#cf9f74'],
  ['#d7a676', '#b88455'],
  ['#b9814f', '#986339'],
  ['#8f5d38', '#724526'],
  ['#653f25', '#4c2d18'],
];

/** Colores de pelo: [base, brillo]. */
export const HAIR_COLORS: [string, string][] = [
  ['#1d1a17', '#4a443c'],
  ['#4a2e1c', '#7a5236'],
  ['#8a4422', '#bb6e3f'],
  ['#c9a24a', '#ecd28a'],
  ['#b9b6ae', '#e6e3da'],
  ['#8e2a44', '#c05a72'],
];

/** Fondos: [centro, borde]. */
export const BACKDROPS: [string, string][] = [
  ['#2f7a6c', '#17443e'],
  ['#a8324e', '#5e1a2c'],
  ['#35508f', '#1a2a52'],
  ['#c08a3a', '#7a5320'],
  ['#3d8f96', '#1f5258'],
  ['#74488a', '#3f2450'],
];

export interface AvatarRecipe {
  skin: number;
  hair: Hair;
  hairColor: number;
  hat: Hat;
  extra: Extra;
  bg: number;
}

const GOLD = '#f3d88c';
const GOLD_DIM = '#aa9762';
const INK = '#1f1d19';
const CREAM = '#f5ffd4';
const WINE = '#a8324e';

/** Generador de números al azar con semilla, para que la misma semilla dé siempre el mismo Avatar. */
function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomAvatar(seed: string): AvatarRecipe {
  const rnd = seeded(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(rnd() * list.length)];
  const index = (list: readonly unknown[]) => Math.floor(rnd() * list.length);
  return {
    skin: index(SKINS),
    hair: pick(HAIRS),
    hairColor: index(HAIR_COLORS),
    hat: pick(HATS),
    extra: pick(EXTRAS),
    bg: index(BACKDROPS),
  };
}

/** Completa y corrige una receta que puede venir incompleta o de otra versión. */
export function cleanAvatar(r: Partial<AvatarRecipe> | null | undefined, seed = 'chin'): AvatarRecipe {
  const base = randomAvatar(seed);
  const inRange = (n: unknown, list: readonly unknown[], fallback: number) =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < list.length ? n : fallback;
  const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T) =>
    list.includes(v as T) ? (v as T) : fallback;
  return {
    skin: inRange(r?.skin, SKINS, base.skin),
    hair: oneOf(r?.hair, HAIRS, base.hair),
    hairColor: inRange(r?.hairColor, HAIR_COLORS, base.hairColor),
    hat: oneOf(r?.hat, HATS, base.hat),
    extra: oneOf(r?.extra, EXTRAS, base.extra),
    bg: inRange(r?.bg, BACKDROPS, base.bg),
  };
}

function rays(): string {
  let out = '';
  for (let a = -75; a <= 75; a += 25) {
    const p = (deg: number) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return `${(50 + Math.cos(rad) * 130).toFixed(1)} ${(104 + Math.sin(rad) * 130).toFixed(1)}`;
    };
    out += `<path d="M50 104L${p(a - 5.5)}L${p(a + 5.5)}Z" fill="#fff" opacity=".09"/>`;
  }
  return out;
}

function hairBack(hair: Hair, [base]: [string, string]): string {
  if (hair === 'largo') return `<path d="M29 84Q24 20 50 18Q76 20 71 84L61 78V40H39V78Z" fill="${base}"/>`;
  if (hair === 'bob') return `<path d="M30.5 63Q27 19 50 18Q73 19 69.5 63L63 64V38H37V64Z" fill="${base}"/>`;
  if (hair === 'rodete') return `<circle cx="50" cy="16.5" r="7" fill="${base}"/>`;
  return '';
}

function hairFront(hair: Hair, [base, shine]: [string, string]): string {
  const line = (d: string) => `<path d="${d}" fill="none" stroke="${shine}" stroke-width=".7" stroke-linecap="round"/>`;
  switch (hair) {
    case 'engominado':
      return (
        `<path d="M34.3 43Q32.5 20 50 20Q67.5 20 65.7 43L63.5 35Q56 27 44 30Q38 32 34.3 43Z" fill="${base}"/>` +
        line('M41 25Q50 21.5 60 27') +
        line('M44 28Q52 25 61 31')
      );
    case 'bob':
      return (
        `<path d="M34.5 41V32Q50 22 65.5 32V41Q50 33.5 34.5 41Z" fill="${base}"/>` +
        line('M38 33Q50 26 62 33') +
        `<path d="M30.8 62.6L37 63.6" stroke="${shine}" stroke-width=".7"/><path d="M63 63.6L69.2 62.6" stroke="${shine}" stroke-width=".7"/>`
      );
    case 'ondas':
      return (
        `<path d="M34 45Q31.5 20 50 20Q68.5 20 66 45Q64.5 38 61.5 40Q58.5 32.5 54 36Q50 29 45.5 34Q41.5 30.5 39 37Q35.8 37 34 45Z" fill="${base}"/>` +
        line('M38 30Q42 24 47 27Q52 22 57 26Q61 24 63 30') +
        line('M40 26Q45 21.5 50 23.5Q55 21.5 60 25')
      );
    case 'rodete':
      return (
        `<path d="M34.3 43Q32.5 21 50 21Q67.5 21 65.7 43Q62 31.5 50 28Q38 31.5 34.3 43Z" fill="${base}"/>` +
        line('M50 21.5V28') +
        line('M45.5 13.5Q50 11 54.5 13.5')
      );
    case 'largo':
      return (
        `<path d="M34.3 44Q35 25 50 24Q65 25 65.7 44Q60.5 31 50 28Q39.5 31 34.3 44Z" fill="${base}"/>` +
        line('M50 24.5V28') +
        line('M32 50Q31 64 33.5 78') +
        line('M68 50Q69 64 66.5 78')
      );
    default:
      return '';
  }
}

function hat(kind: Hat): string {
  switch (kind) {
    case 'galera':
      return (
        `<path d="M36.5 26L37.5 8.5H62.5L63.5 26Z" fill="${INK}"/>` +
        `<path d="M50 8.5H62.5L63.5 26H50Z" fill="#000" opacity=".28"/>` +
        `<path d="M36.8 20.5H63.2L63.5 25.5H36.5Z" fill="${WINE}"/>` +
        `<rect x="29" y="25" width="42" height="3.6" rx="1.6" fill="${INK}"/>` +
        `<path d="M29.8 25.4H70.2" stroke="${GOLD_DIM}" stroke-width=".6"/>`
      );
    case 'fedora':
      return (
        `<path d="M36 27Q34.5 12.5 44 11Q50 14.5 56 11Q65.5 12.5 64 27Z" fill="#4a4338"/>` +
        `<path d="M50 13Q53 12.6 56 11Q65.5 12.5 64 27H50Z" fill="#000" opacity=".22"/>` +
        `<path d="M35.8 22H64.2L64 27H36Z" fill="${INK}"/>` +
        `<ellipse cx="50" cy="27.6" rx="25" ry="3.7" fill="#4a4338"/>` +
        `<path d="M26 27.4Q50 32.6 74 27.4" fill="none" stroke="${GOLD_DIM}" stroke-width=".6"/>`
      );
    case 'cloche':
      return (
        `<path d="M31.5 41Q29 13 50 12.5Q71 13 68.5 41Q60 34.5 50 34.5Q40 34.5 31.5 41Z" fill="#33323f"/>` +
        `<path d="M50 12.5Q71 13 68.5 41Q60 34.5 50 34.5Z" fill="#000" opacity=".22"/>` +
        `<path d="M31 33Q50 24.5 69 33L68.6 37.6Q50 29.5 31.4 37.6Z" fill="${GOLD}"/>` +
        `<path d="M61 35.4L66 24L70 34.5Z" fill="${WINE}" stroke="${GOLD}" stroke-width=".6"/>`
      );
    case 'vincha':
      return (
        `<path d="M63 33Q75 21 67.5 7.5Q59.5 18 60.5 32Z" fill="${CREAM}"/>` +
        `<path d="M62 32Q66.5 20 67.2 9" fill="none" stroke="${GOLD_DIM}" stroke-width=".6"/>` +
        `<path d="M34.6 33.2Q50 27.6 65.4 33.2V37Q50 31.4 34.6 37Z" fill="${GOLD}"/>` +
        `<path d="M61.5 31.2L64.6 34.4L61.5 37.6L58.4 34.4Z" fill="${WINE}" stroke="${CREAM}" stroke-width=".5"/>`
      );
    case 'botones':
      return (
        `<path d="M37.5 25.5L39 12.5Q50 9.6 61 12.5L62.5 25.5Q50 21.8 37.5 25.5Z" fill="${WINE}"/>` +
        `<path d="M50 10.4Q56 10.8 61 12.5L62.5 25.5Q56 23 50 22.7Z" fill="#000" opacity=".22"/>` +
        `<path d="M37.9 22Q50 18.4 62.1 22" fill="none" stroke="${GOLD}" stroke-width="1.3"/>` +
        `<path d="M38.7 15.4Q50 12.2 61.3 15.4" fill="none" stroke="${GOLD}" stroke-width=".7"/>` +
        `<circle cx="50" cy="10.2" r="1.7" fill="${GOLD}"/>` +
        `<path d="M37.6 25Q33 44 43 63" fill="none" stroke="${INK}" stroke-width=".8"/>`
      );
    default:
      return '';
  }
}

function extra(kind: Extra, hairBase: string): string {
  switch (kind) {
    case 'monoculo':
      return (
        `<path d="M61.6 47.5Q67 60 61 76" fill="none" stroke="${GOLD}" stroke-width=".6"/>` +
        `<circle cx="57" cy="44.4" r="5.2" fill="#fff" fill-opacity=".16" stroke="${GOLD}" stroke-width="1.1"/>`
      );
    case 'anteojos':
      return (
        `<circle cx="43" cy="44.4" r="4.9" fill="#fff" fill-opacity=".14" stroke="${GOLD}" stroke-width="1"/>` +
        `<circle cx="57" cy="44.4" r="4.9" fill="#fff" fill-opacity=".14" stroke="${GOLD}" stroke-width="1"/>` +
        `<path d="M47.9 44H52.1M38.1 44L34.6 42.8M61.9 44L65.4 42.8" stroke="${GOLD}" stroke-width="1"/>`
      );
    case 'bigote':
      return `<path d="M50 56.6Q46 54.4 42 57.4Q40.2 58.6 38.6 56.6Q41 62 50 58.8Q59 62 61.4 56.6Q59.8 58.6 58 57.4Q54 54.4 50 56.6Z" fill="${hairBase}"/>`;
    case 'collar': {
      let pearls = '';
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = 40.5 + t * 19;
        const y = 73.5 + Math.sin(t * Math.PI) * 9;
        pearls += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.55" fill="${CREAM}" stroke="${GOLD_DIM}" stroke-width=".35"/>`;
      }
      return pearls;
    }
    case 'boquilla':
      return (
        `<path d="M81 68.5Q85.5 62 80.5 57Q76 52 81 46" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".5"/>` +
        `<path d="M53.5 61L75 68" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>` +
        `<path d="M75 68L80 69.6" stroke="${CREAM}" stroke-width="1.7" stroke-linecap="round"/>`
      );
    default:
      return '';
  }
}

/** El dibujo completo, como texto SVG. */
export function avatarSvg(recipe: AvatarRecipe, title = ''): string {
  const r = cleanAvatar(recipe);
  const [skin, shade] = SKINS[r.skin];
  const hairColor = HAIR_COLORS[r.hairColor];
  const [bg, bgEdge] = BACKDROPS[r.bg];
  const id = `av-${r.skin}${HAIRS.indexOf(r.hair)}${r.hairColor}${HATS.indexOf(r.hat)}${EXTRAS.indexOf(r.extra)}${r.bg}`;
  // Con pelo que tapa las orejas no se dibujan.
  const ears =
    r.hair === 'bob' || r.hair === 'largo' || r.hat === 'cloche'
      ? ''
      : `<ellipse cx="34.4" cy="46.5" rx="1.9" ry="3.6" fill="${skin}"/><ellipse cx="65.6" cy="46.5" rx="1.9" ry="3.6" fill="${shade}"/>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${title ? ` role="img" aria-label="${title}"` : ' aria-hidden="true"'}>` +
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="46"/></clipPath>` +
    `<radialGradient id="${id}g" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${bgEdge}"/></radialGradient></defs>` +
    `<g clip-path="url(#${id})">` +
    `<rect width="100" height="100" fill="url(#${id}g)"/>` +
    rays() +
    (r.hair === 'rodete' ? hairBack(r.hair, hairColor) : '') +
    // Busto: saco, camisa y solapas.
    `<path d="M12 101Q14 78 38 73L50 81L62 73Q86 78 88 101Z" fill="${INK}"/>` +
    `<path d="M50 81L62 73Q86 78 88 101H50Z" fill="#000" opacity=".3"/>` +
    `<path d="M41 73.4L50 90L59 73.4L50 79Z" fill="${CREAM}"/>` +
    `<path d="M38 73L50 93L62 73" fill="none" stroke="${GOLD_DIM}" stroke-width=".8"/>` +
    (r.hair === 'rodete' ? '' : hairBack(r.hair, hairColor)) +
    // Cuello y cabeza, con media cara en sombra.
    `<path d="M44 60V75L50 80.5L56 75V60Z" fill="${shade}"/>` +
    ears +
    `<path d="M35 40Q35 23 50 23Q65 23 65 40V50Q65 61 50 69Q35 61 35 50Z" fill="${skin}"/>` +
    `<path d="M50 23Q65 23 65 40V50Q65 61 50 69Z" fill="${shade}"/>` +
    `<path d="M39 40.2L46.2 39.2M53.8 39.2L61 40.2" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>` +
    `<path d="M39.6 44.4Q43 41.8 46.4 44.4Q43 46 39.6 44.4ZM53.6 44.4Q57 41.8 60.4 44.4Q57 46 53.6 44.4Z" fill="${INK}"/>` +
    `<path d="M50 42.5V53L47.6 54.4" fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width=".9" stroke-linecap="round"/>` +
    `<path d="M45.6 60.2Q50 62.8 54.4 60.2Q50 59 45.6 60.2Z" fill="${WINE}"/>` +
    hairFront(r.hair, hairColor) +
    hat(r.hat) +
    extra(r.extra, r.hair === 'calvo' ? INK : hairColor[0]) +
    `</g>` +
    // Marco doble dorado.
    `<circle cx="50" cy="50" r="46.6" fill="none" stroke="${GOLD}" stroke-width="2.6"/>` +
    `<circle cx="50" cy="50" r="43.4" fill="none" stroke="${GOLD}" stroke-width=".6" opacity=".7"/>` +
    `</svg>`
  );
}
