/**
 * Pixel art avatars built from pieces. A recipe says which piece goes where and `avatarSvg` draws it as an
 * SVG on a 32 x 32 grid, stacking six layers in a fixed order: backdrop, body, head, hair, hat, extra. The head is the Rostro piece.
 * The art comes from `pieces.svg` (one symbol per piece, colours as CSS variables) and is resolved to plain
 * colours here, so the result does not depend on the browser or on any style sheet: it works the same on
 * screen and in the tests.
 */
import PIECES_SHEET from '../assets/pixel/avatars/pieces.svg?raw';

export const HAIRS = ['calvo', 'engominado', 'bob', 'ondas', 'rodete', 'largo'] as const;
/** Rostro. A recipe without one wears the first: that is the face every avatar had before the piece existed. */
export const FACES = ['clasico', 'femenino'] as const;
export const HATS = ['ninguno', 'boina', 'gorra', 'gorro', 'vincha', 'paja'] as const;
/** Hats won in La Vuelta. They are never given at random; the builder offers them once they are won. */
export const PRIZE_HATS = ['funyi', 'chambergo', 'comparsa', 'vendimia', 'norteno', 'corderito', 'bombin'] as const;
export const EXTRAS = ['ninguno', 'anteojos', 'bigote', 'panuelo', 'aros', 'escarbadientes'] as const;
/** Clothes are not offered in the builder: they belong to the Rivals and the Mozo. */
export const BODIES = ['camisa', 'buzo', 'cardigan', 'chaleco', 'delantal', 'mozo'] as const;

export type Hair = (typeof HAIRS)[number];
export type Face = (typeof FACES)[number];
export type PrizeHat = (typeof PRIZE_HATS)[number];
export type Hat = (typeof HATS)[number] | PrizeHat;
export type Extra = (typeof EXTRAS)[number];
export type Body = (typeof BODIES)[number];

/** Three tones of one material: base, light and shade. */
interface Ramp {
  base: string;
  hi: string;
  lo: string;
}
const ramp = (base: string, hi: string, lo: string): Ramp => ({ base, hi, lo });

// Colours are the bodegón palette of `design/pixel/tokens.css` (sections 2 and 18), written out as values.
const SKIN_RAMPS = [
  ramp('#f0c8a4', '#fbe3cc', '#c8906c'),
  ramp('#d9a066', '#f0c8a4', '#a5673a'),
  ramp('#a5673a', '#d9a066', '#6e3f22'),
  ramp('#85502c', '#a5673a', '#57301a'),
  ramp('#6e3f22', '#85502c', '#40220f'),
  ramp('#5a301a', '#85502c', '#3a1d0e'),
];
/** Negro, Castaño, Colorado, Rubio, Canoso, Bordó. */
const HAIR_RAMPS = [
  ramp('#2a1c16', '#57301a', '#1a100c'),
  ramp('#6e3f22', '#a5673a', '#40220f'),
  ramp('#c4551f', '#d8901c', '#8f5514'),
  ramp('#f6c83a', '#fff1a8', '#d8901c'),
  ramp('#f3e9d0', '#fffaf0', '#c9b690'),
  ramp('#a81f2e', '#e23b34', '#63121f'),
];
const CLOTH_RAMPS = [
  ramp('#3a86c8', '#7cc6f2', '#1f4c80'),
  ramp('#f3e9d0', '#fffaf0', '#d6c193'),
  ramp('#a81f2e', '#e23b34', '#63121f'),
  ramp('#d8901c', '#f6c83a', '#8f5514'),
  ramp('#2e8038', '#5fbb4b', '#164a24'),
  ramp('#284036', '#b7c2b0', '#15221c'),
];

/** Skin tones: [base, shade]. */
export const SKINS: [string, string][] = SKIN_RAMPS.map((r) => [r.base, r.lo]);
/** Hair colours: [base, shade]. */
export const HAIR_COLORS: [string, string][] = HAIR_RAMPS.map((r) => [r.base, r.lo]);
/** Cloth colours: [base, shade]. */
export const CLOTHS: [string, string][] = CLOTH_RAMPS.map((r) => [r.base, r.lo]);
/** Backdrops: [wall, pattern]. Pared, Vino, Verde botella, Azul sifón, Mostaza, Pizarra. */
export const BACKDROPS: [string, string][] = [
  ['#572b1f', '#442219'],
  ['#63121f', '#a81f2e'],
  ['#164a24', '#2e8038'],
  ['#1f4c80', '#3a86c8'],
  ['#8f5514', '#d8901c'],
  ['#1d2e26', '#284036'],
];

/** What the builder lets the player choose. */
export interface AvatarRecipe {
  /** Absent in recipes saved before the piece existed and in the fixed portraits: it means the classic face. */
  face?: Face;
  skin: number;
  hair: Hair;
  hairColor: number;
  hat: Hat;
  extra: Extra;
  bg: number;
}

/**
 * A recipe that may also say what the character wears. Without `body` it is a shirt; without `cloth`
 * the shirt takes the colour that goes with the backdrop.
 */
export interface Portrait extends AvatarRecipe {
  body?: Body;
  cloth?: number;
}

/** The avatar of whoever has not built one yet: green shirt, brown hair, no hat, no extra. */
export const PARROQUIANO: Portrait = { skin: 2, hair: 'bob', hairColor: 1, hat: 'ninguno', extra: 'ninguno', bg: 0, cloth: 4 };

/** The Mozo, who narrates the tutorial: white jacket, black bow tie. */
export const MOZO: Portrait = { skin: 1, hair: 'engominado', hairColor: 0, hat: 'ninguno', extra: 'bigote', bg: 0, body: 'mozo', cloth: 1 };

/** Seeded random number generator, so the same seed always gives the same avatar. */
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
    // Last on purpose: a seed keeps giving the pieces it gave before there were faces.
    face: pick(FACES),
  };
}

/** Pieces of the art deco version and the bodegón piece that means the same. Pieces not listed kept their id. */
const OLD_HATS: Record<string, Hat> = { galera: 'boina', fedora: 'gorra', cloche: 'gorro', botones: 'paja' };
const OLD_EXTRAS: Record<string, Extra> = { monoculo: 'anteojos', collar: 'panuelo', boquilla: 'escarbadientes' };

/**
 * Translates a saved recipe from the art deco version to the bodegón pieces, by meaning: a Galera becomes a
 * Boina, a Collar becomes a Pañuelo. Run it on what was saved BEFORE `cleanAvatar`, which would otherwise
 * replace every unknown piece with a random one. Hair ids did not change; skin, hair colour and backdrop keep
 * their position in the new palette. No old id is reused with another meaning, so running it again on an
 * already translated recipe changes nothing. Returns a new object; anything that is not a recipe is returned as is.
 */
export function migrateAvatar<T>(saved: T): T {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return saved;
  const out = { ...saved } as Record<string, unknown>;
  const renamed = (value: unknown, table: Record<string, string>) =>
    typeof value === 'string' && Object.hasOwn(table, value) ? table[value] : value;
  if ('hat' in out) out.hat = renamed(out.hat, OLD_HATS);
  if ('extra' in out) out.extra = renamed(out.extra, OLD_EXTRAS);
  return out as T;
}

/**
 * Completes and fixes a recipe that may be incomplete or from another version. Missing or invalid builder
 * pieces are taken from the random avatar of `seed`; invalid clothes are dropped, never invented.
 */
export function cleanAvatar(r: Partial<Portrait> | null | undefined, seed = 'chin'): Portrait {
  const base = randomAvatar(seed);
  const valid = (n: unknown, list: readonly unknown[]): n is number =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < list.length;
  const inRange = (n: unknown, list: readonly unknown[], fallback: number) => (valid(n, list) ? n : fallback);
  const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T) =>
    list.includes(v as T) ? (v as T) : fallback;
  const out: Portrait = {
    skin: inRange(r?.skin, SKINS, base.skin),
    hair: oneOf(r?.hair, HAIRS, base.hair),
    hairColor: inRange(r?.hairColor, HAIR_COLORS, base.hairColor),
    hat: oneOf<Hat>(r?.hat, [...HATS, ...PRIZE_HATS], base.hat),
    extra: oneOf(r?.extra, EXTRAS, base.extra),
    bg: inRange(r?.bg, BACKDROPS, base.bg),
  };
  // A missing face stays missing (the classic one); only an unknown value is replaced, like any other piece.
  const face = r ? r.face && oneOf(r.face, FACES, base.face!) : base.face;
  if (face !== undefined) out.face = face;
  const body = r?.body;
  const cloth = r?.cloth;
  if (body !== undefined && BODIES.includes(body)) out.body = body;
  if (valid(cloth, CLOTHS)) out.cloth = cloth;
  return out;
}

/** The symbol of `pieces.svg` that draws each piece. */
const HAIR_ART: Record<Hair, string> = { calvo: 'bald', engominado: 'slicked', bob: 'bob', ondas: 'waves', rodete: 'bun', largo: 'long' };
const FACE_ART: Record<Face, string> = { clasico: 'head', femenino: 'soft' };
const HAT_ART: Record<Hat, string> = {
  ninguno: 'none',
  boina: 'beret',
  gorra: 'cap',
  gorro: 'beanie',
  vincha: 'headband',
  paja: 'straw',
  // A prize is drawn under its own name.
  ...(Object.fromEntries(PRIZE_HATS.map((h) => [h, h])) as Record<PrizeHat, string>),
};
const EXTRA_ART: Record<Extra, string> = {
  ninguno: 'none',
  anteojos: 'glasses',
  bigote: 'mustache',
  panuelo: 'neckerchief',
  aros: 'hoops',
  escarbadientes: 'toothpick',
};
const BODY_ART: Record<Body, string> = { camisa: 'shirt', buzo: 'hoodie', cardigan: 'cardigan', chaleco: 'vest', delantal: 'apron', mozo: 'waiter' };

/** The drawing of every piece, by symbol id, exactly as it is in the art file. */
const ART = new Map<string, string>();
for (const [, id, paths] of PIECES_SHEET.matchAll(/<symbol id="([^"]+)"[^>]*>(.*?)<\/symbol>/gs)) ART.set(id, paths);

function layer(id: string): string {
  const paths = ART.get(id);
  if (paths === undefined) throw new Error(`avatar piece without art: ${id}`);
  return paths;
}

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The whole drawing, as SVG text: a 32 x 32 grid of whole pixels, to be shown at integer scales. */
export function avatarSvg(recipe: Portrait, title = ''): string {
  const r = cleanAvatar(recipe);
  const skin = SKIN_RAMPS[r.skin];
  const hair = HAIR_RAMPS[r.hairColor];
  const cloth = CLOTH_RAMPS[r.cloth ?? r.bg];
  const [bg, bg2] = BACKDROPS[r.bg];
  /** The colours the recipe decides. Every other colour in the art is fixed and comes with the piece. */
  const chosen: Record<string, string> = {
    skin: skin.base,
    'skin-hi': skin.hi,
    'skin-lo': skin.lo,
    hair: hair.base,
    'hair-hi': hair.hi,
    'hair-lo': hair.lo,
    cloth: cloth.base,
    'cloth-hi': cloth.hi,
    'cloth-lo': cloth.lo,
    bg,
    'bg-2': bg2,
  };
  const layers =
    layer(`bg-${r.bg}`) +
    layer(`body-${BODY_ART[r.body ?? 'camisa']}`) +
    layer(`head-${FACE_ART[r.face ?? 'clasico']}`) +
    layer(`hair-${HAIR_ART[r.hair]}`) +
    layer(`hat-${HAT_ART[r.hat]}`) +
    layer(`extra-${EXTRA_ART[r.extra]}`);

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges"` +
    `${title ? ` role="img" aria-label="${escapeAttr(title)}"` : ' aria-hidden="true"'}>` +
    layers.replace(/var\(--([a-z0-9-]+),(#[0-9a-f]{6})\)/g, (_m, name: string, fixed: string) => chosen[name] ?? fixed) +
    `</svg>`
  );
}
