/**
 * Pixel art Avatares built from pieces. A recipe says which piece goes where and `avatarPixels` paints them, one over
 * the other, on a 64 x 64 grid. The art comes from `pieces.json`, written by `npm run avatares` out of the Pixelorama
 * files, with the skin, hair and cloth of every piece left open for the colours of the recipe.
 */
import ART from '../assets/pixel/avatars/pieces.json';

/** The side of an Avatar, in art pixels. */
export const SIDE = 64;

/** Rostro: six feminine and six masculine, two young, two adult and two older in each group. */
export const FACES = ['fresca', 'picara', 'serena', 'decidida', 'dulce', 'sabia', 'risueno', 'sonador', 'clasico', 'recio', 'curtido', 'bonachon'] as const;
export const HAIRS = [
  'calvo', 'rapado', 'engominado', 'raya', 'jopo', 'rulos_cortos', 'afro', 'entradas',
  'carre', 'ondas', 'rodete', 'largo_lacio', 'largo_rulos', 'trenza', 'dos_trenzas', 'cola',
] as const;
export const BEARDS = ['ninguno', 'bigote_fino', 'bigoton', 'manubrio', 'barba_de_dias', 'candado', 'barba_corta', 'barba_larga', 'patillas'] as const;
export const HATS = [
  'ninguno', 'boina', 'gorra', 'gorro', 'vincha', 'paja', 'visera', 'panuelo_cabeza', 'piluso', 'colectivero', 'casco_moto', 'ala_ancha', 'flor',
] as const;
/** Hats won in La Vuelta. They are never given at random; the builder offers them once they are won. */
export const PRIZE_HATS = ['funyi', 'chambergo', 'comparsa', 'vendimia', 'norteno', 'corderito', 'bombin'] as const;
export const GLASSES = ['ninguno', 'redondos', 'cuadrados', 'ojo_de_gato', 'de_sol', 'aviador', 'de_leer'] as const;
export const EXTRAS = [
  'ninguno', 'aros', 'argollas', 'panuelo', 'escarbadientes', 'bufanda', 'collar', 'cadenita', 'auriculares', 'lapiz', 'curita',
] as const;
export const BODIES = ['camisa', 'buzo', 'cardigan', 'chaleco', 'delantal', 'remera', 'rayas', 'pulover', 'campera_jean', 'poncho'] as const;
/** Clothes that are not for everyone: the Campera de La Vuelta is won and the jacket is the Mozo's. */
export const SPECIAL_BODIES = ['campera', 'mozo'] as const;
export const BACKDROPS = [
  'pared', 'vino', 'verde', 'azul', 'mostaza', 'pizarra', 'azulejos', 'estanteria', 'ventana', 'pizarron', 'empapelado', 'fileteado',
] as const;
/** Landscapes won in La Vuelta, offered like its hats. */
export const PRIZE_BACKDROPS = ['obelisco', 'molino', 'cataratas', 'aconcagua', 'cerro', 'faro', 'islas'] as const;
/** The Parches of the Campera, in the order La Vuelta goes. */
export const PATCHES = ['obelisco', 'molino', 'yacare', 'racimo', 'cardon', 'ballena', 'pinguino'] as const;

export type Face = (typeof FACES)[number];
export type Hair = (typeof HAIRS)[number];
export type Beard = (typeof BEARDS)[number];
export type PrizeHat = (typeof PRIZE_HATS)[number];
export type Hat = (typeof HATS)[number] | PrizeHat;
export type Glasses = (typeof GLASSES)[number];
export type Extra = (typeof EXTRAS)[number];
export type Body = (typeof BODIES)[number] | (typeof SPECIAL_BODIES)[number];
export type PrizeBackdrop = (typeof PRIZE_BACKDROPS)[number];
export type Backdrop = (typeof BACKDROPS)[number] | PrizeBackdrop;
export type Patch = (typeof PATCHES)[number];

/** One colour that stands for each ramp, for the swatches of the builder. */
export const SKINS: string[] = ART.skin.map((r) => r.s4);
export const HAIR_COLORS: string[] = ART.hair.map((r) => r.h3);
export const CLOTHS: string[] = ART.cloth.map((r) => r.c3);

export interface AvatarRecipe {
  face: Face;
  /** Index in `SKINS`. */
  skin: number;
  hair: Hair;
  /** Index in `HAIR_COLORS`: the hair, the beard and the moustache. */
  hairColor: number;
  beard: Beard;
  hat: Hat;
  glasses: Glasses;
  extra: Extra;
  body: Body;
  /** Index in `CLOTHS`. */
  cloth: number;
  bg: Backdrop;
}

/** A recipe ready to draw. The Parches come from La Vuelta, never from what is saved. */
export interface Portrait extends AvatarRecipe {
  patches?: readonly Patch[];
}

/** A portrait picked by hand: only what it wears has to be said. */
export const portrait = (
  recipe: Pick<AvatarRecipe, 'face' | 'skin' | 'hair' | 'hairColor' | 'body' | 'cloth' | 'bg'> & Partial<AvatarRecipe>,
): AvatarRecipe => ({ beard: 'ninguno', hat: 'ninguno', glasses: 'ninguno', extra: 'ninguno', ...recipe });

/** The Avatar of whoever has not built one yet. */
export const PARROQUIANO = portrait({ face: 'clasico', skin: 3, hair: 'raya', hairColor: 2, body: 'camisa', cloth: 4, bg: 'pared' });

/** The Mozo, who narrates the tutorial, looking like the one behind the counter: white jacket, black bow tie. */
export const MOZO = portrait({ face: 'clasico', skin: 3, hair: 'raya', hairColor: 1, beard: 'manubrio', body: 'mozo', cloth: 1, bg: 'pared' });

/** Seeded random number generator, so the same seed always gives the same Avatar. */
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
  const index = (list: readonly unknown[]) => Math.floor(rnd() * list.length);
  const pick = <T>(list: readonly T[]) => list[index(list)];
  /** Half of the time nothing, so the pieces that can be left out do not pile up on every face. */
  const maybe = <T extends string>(list: readonly ['ninguno', ...T[]]): T | 'ninguno' => {
    const piece = list[1 + Math.floor(rnd() * (list.length - 1))] as T;
    return rnd() < 0.5 ? 'ninguno' : piece;
  };
  const face = pick(FACES);
  const beard = maybe(BEARDS);
  return {
    face,
    skin: index(SKINS),
    hair: pick(HAIRS),
    hairColor: index(HAIR_COLORS),
    // Whoever wants one on another Rostro can choose it.
    beard: FACES.indexOf(face) < 6 ? 'ninguno' : beard,
    hat: maybe(HATS),
    glasses: maybe(GLASSES),
    extra: maybe(EXTRAS),
    body: pick(BODIES),
    cloth: index(CLOTHS),
    bg: pick(BACKDROPS),
  };
}

/** What a saved recipe carries to say it is made of these pieces. Without it, it is from an older version. */
export const RECIPE_VERSION = 2;

/** Pieces of the art deco version and the bodegón piece that means the same. Pieces not listed kept their id. */
const DECO_HATS: Record<string, string> = { galera: 'boina', fedora: 'gorra', cloche: 'gorro', botones: 'paja' };
const DECO_EXTRAS: Record<string, string> = { monoculo: 'anteojos', collar: 'panuelo', boquilla: 'escarbadientes' };
/** Pieces of the 32 x 32 version, and the ones drawn again at 64 that took their place. */
const OLD_FACES: Record<string, Face> = { clasico: 'clasico', femenino: 'serena' };
const OLD_HAIRS: Record<string, Hair> = { bob: 'carre', largo: 'largo_lacio' };
const OLD_SKINS = [0, 2, 4, 6, 7, 8];
const OLD_HAIR_COLORS = [0, 2, 3, 4, 7, 8];
const OLD_BACKDROPS = BACKDROPS.slice(0, 6);

const swap = (value: unknown, table: Record<string, string>) =>
  typeof value === 'string' && Object.hasOwn(table, value) ? table[value] : value;
const at = (list: readonly unknown[], n: unknown) => (typeof n === 'number' ? list[n] : undefined);

/**
 * Translates a saved recipe of an older version to these pieces, by meaning. Run it on what was saved BEFORE
 * `cleanAvatar`, which replaces every unknown piece with a random one. The single Extra of before could be glasses, a
 * moustache or an accessory, and each goes to its own place now. The shirt used to follow the backdrop unless the
 * recipe said otherwise, so it keeps that colour. Returns a new object; a recipe of this version, and anything that
 * is not a recipe, is returned as is.
 */
export function migrateAvatar(saved: unknown): unknown {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return saved;
  const old = saved as Record<string, unknown>;
  if (old.v === RECIPE_VERSION) return saved;
  const extra = swap(old.extra, DECO_EXTRAS);
  const moved = extra === 'anteojos' || extra === 'bigote';
  return {
    face: swap(old.face ?? 'clasico', OLD_FACES),
    skin: at(OLD_SKINS, old.skin),
    hair: swap(old.hair, OLD_HAIRS),
    hairColor: at(OLD_HAIR_COLORS, old.hairColor),
    beard: extra === 'bigote' ? 'bigoton' : 'ninguno',
    hat: swap(old.hat, DECO_HATS),
    glasses: extra === 'anteojos' ? 'redondos' : 'ninguno',
    extra: moved ? 'ninguno' : extra,
    body: old.body ?? 'camisa',
    cloth: at([0, 1, 2, 3, 4, 5], old.cloth ?? old.bg),
    bg: at(OLD_BACKDROPS, old.bg),
  };
}

/** Completes and fixes a recipe: whatever is missing or invalid is taken from the random Avatar of `seed`. */
export function cleanAvatar(recipe: unknown, seed = 'chin'): AvatarRecipe {
  const r = (recipe && typeof recipe === 'object' ? recipe : {}) as Record<string, unknown>;
  const base = randomAvatar(seed);
  const index = (n: unknown, list: readonly unknown[], fallback: number) =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < list.length ? n : fallback;
  const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T) => (list.includes(v as T) ? (v as T) : fallback);
  return {
    face: oneOf(r.face, FACES, base.face),
    skin: index(r.skin, SKINS, base.skin),
    hair: oneOf(r.hair, HAIRS, base.hair),
    hairColor: index(r.hairColor, HAIR_COLORS, base.hairColor),
    beard: oneOf(r.beard, BEARDS, base.beard),
    hat: oneOf<Hat>(r.hat, [...HATS, ...PRIZE_HATS], base.hat),
    glasses: oneOf(r.glasses, GLASSES, base.glasses),
    extra: oneOf(r.extra, EXTRAS, base.extra),
    body: oneOf<Body>(r.body, [...BODIES, ...SPECIAL_BODIES], base.body),
    cloth: index(r.cloth, CLOTHS, base.cloth),
    bg: oneOf<Backdrop>(r.bg, [...BACKDROPS, ...PRIZE_BACKDROPS], base.bg),
  };
}

/** A layer as `npm run avatares` writes it: its corner and width, its colours, and its pixels as letters and repeats. */
interface PackedLayer {
  x: number;
  y: number;
  w: number;
  p: string[];
  d: string;
}
const PIECES = ART.pieces as unknown as Record<string, Record<string, Record<string, PackedLayer | undefined>>>;
const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** A closed hat hides the hair that would stick out above it. */
const underHat = (x: number, y: number) => y < 15 + 2.4 * ((x - 31.5) / 17) ** 2 || (y < 17 && Math.abs(x - 31.5) > 17.5);

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The whole drawing: 64 x 64 opaque pixels, four bytes each. */
export function avatarPixels(recipe: Portrait): Uint8ClampedArray<ArrayBuffer> {
  const r = cleanAvatar(recipe);
  const out = new Uint8ClampedArray(SIDE * SIDE * 4);
  const chosen: Record<string, string> = { ...ART.skin[r.skin], ...ART.hair[r.hairColor], ...ART.cloth[r.cloth] };

  function paint(category: string, piece: string, layer: string, cut = false) {
    if (piece === 'ninguno') return;
    const layers = PIECES[category][piece];
    if (!layers) throw new Error(`avatar piece without art: ${category}/${piece}`);
    const art = layers[layer];
    // A piece may leave a layer empty: a short hair has nothing behind the head.
    if (!art) return;
    const colours = art.p.map((c) => rgb(chosen[c] ?? c));
    let k = 0;
    for (const [, letter, times] of art.d.matchAll(/([a-zA-Z.])(\d*)/g)) {
      const end = k + Number(times || 1);
      const colour = letter === '.' ? null : colours[LETTERS.indexOf(letter)];
      for (; k < end; k++) {
        if (!colour) continue;
        const x = art.x + (k % art.w);
        const y = art.y + Math.floor(k / art.w);
        if (cut && underHat(x, y)) continue;
        const o = (y * SIDE + x) * 4;
        out[o] = colour[0];
        out[o + 1] = colour[1];
        out[o + 2] = colour[2];
        out[o + 3] = 255;
      }
    }
  }

  const covered = r.hat !== 'ninguno' && !ART.hatsOverHair.includes(r.hat);
  const atNeck = ART.neckAccessories.includes(r.extra);
  paint('fondos', r.bg, 'fondo');
  paint('pelo', r.hair, 'atras', covered);
  paint('rostros', r.face, 'cuello');
  if (r.body === 'campera') {
    const won = PATCHES.filter((p) => recipe.patches?.includes(p));
    const whole = won.length === PATCHES.length;
    for (const part of [whole ? 'oro' : 'campera', ...won, ...(whole ? ['estrella'] : [])]) paint('campera', part, 'ropa');
  } else paint('ropa', r.body, 'ropa');
  if (atNeck) paint('accesorios', r.extra, 'accesorio');
  paint('rostros', r.face, 'rostro');
  paint('barba', r.beard, 'barba');
  paint('pelo', r.hair, 'pelo', covered);
  paint('anteojos', r.glasses, 'anteojos');
  paint('sombreros', r.hat, 'sombrero');
  if (!atNeck) paint('accesorios', r.extra, 'accesorio');
  return out;
}
