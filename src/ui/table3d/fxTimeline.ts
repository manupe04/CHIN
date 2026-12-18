/**
 * Timing and shapes of the power up activation effects, after the Blender design in `blender/scripts/fx.py`
 * (30 fps, 36 frames per effect). Plain numbers only, testable without a renderer: `fx.ts` samples these curves.
 * Frames are local to the effect: 0 is the moment the Power up is used.
 */
import { POWER_KIND, type PowerId, type PowerKind } from '../../engine/types';

export const FX_FPS = 30;
export const FX_FRAMES = 36;
/** Length of one activation effect, in seconds. */
export const FX_DUR = FX_FRAMES / FX_FPS;

const DEG = Math.PI / 180;

/** A keyframe: `[frame, value]`. Keys of a curve go in frame order. */
export type Key = readonly [number, number];

/** Slope at key `i`: flat at the ends and at turning points, smooth elsewhere and never overshooting (PCHIP). */
function slope(keys: readonly Key[], i: number) {
  if (i === 0 || i === keys.length - 1) return 0;
  const h0 = keys[i][0] - keys[i - 1][0];
  const h1 = keys[i + 1][0] - keys[i][0];
  const d0 = (keys[i][1] - keys[i - 1][1]) / h0;
  const d1 = (keys[i + 1][1] - keys[i][1]) / h1;
  if (d0 * d1 <= 0) return 0;
  const w0 = 2 * h1 + h0;
  const w1 = h1 + 2 * h0;
  return (w0 + w1) / (w0 / d0 + w1 / d1);
}

/**
 * The value of a keyed curve at `frame`, eased between keys like Blender's auto-clamped bezier: it passes through
 * every key, eases in and out of the first and last ones and holds their values outside the keyed range.
 */
export function sample(keys: readonly Key[], frame: number): number {
  const n = keys.length;
  if (frame <= keys[0][0]) return keys[0][1];
  if (frame >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (frame > keys[i + 1][0]) i++;
  const [f0, v0] = keys[i];
  const [f1, v1] = keys[i + 1];
  const h = f1 - f0;
  const t = (frame - f0) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * h * slope(keys, i) + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * h * slope(keys, i + 1);
}

/** Pose of the piece during its effect: lift (units), tilt toward the player, spin, coin flip (radians) and size. */
export interface PieceMotion {
  lift: number;
  tiltX: number;
  spin: number;
  flip: number;
  scale: number;
}

const LIFT: Key[] = [
  [0, 0],
  [3, -0.01],
  [10, 0.95],
  [22, 0.85],
  [31, 0],
  [33, 0.04],
  [35, 0],
];
const MOTION: Record<PowerKind, { tilt: Key[]; spin: Key[]; flip: Key[]; scale: Key[] }> = {
  // A fast double spin with an aggressive tilt.
  ataque: {
    tilt: [
      [0, 0],
      [10, -25 * DEG],
      [22, 15 * DEG],
      [31, 0],
    ],
    spin: [
      [0, 0],
      [10, 400 * DEG],
      [22, 700 * DEG],
      [31, 720 * DEG],
    ],
    flip: [[0, 0]],
    scale: [[0, 1]],
  },
  // No spin: it rises steady, faces the player and swells like a raised guard.
  defensa: {
    tilt: [
      [0, 0],
      [10, 68 * DEG],
      [24, 68 * DEG],
      [31, 0],
    ],
    spin: [[0, 0]],
    flip: [[0, 0]],
    scale: [
      [0, 1],
      [12, 1.25],
      [16, 1.15],
      [30, 1],
    ],
  },
  // A coin flip on its long axis.
  ventaja: {
    tilt: [[0, 0]],
    spin: [[0, 0]],
    flip: [
      [0, 0],
      [22, 360 * DEG],
      [31, 360 * DEG],
    ],
    scale: [[0, 1]],
  },
};

/** The piece's pose at `frame`; the same object is reused between calls when `out` is given. */
export function pieceMotion(kind: PowerKind, frame: number, out: PieceMotion = { lift: 0, tiltX: 0, spin: 0, flip: 0, scale: 1 }): PieceMotion {
  const m = MOTION[kind];
  out.lift = sample(LIFT, frame);
  out.tiltX = sample(m.tilt, frame);
  out.spin = sample(m.spin, frame);
  out.flip = sample(m.flip, frame);
  out.scale = sample(m.scale, frame);
  return out;
}

/** The frame the piece is back on the felt and still: the spent flip may start then. */
export const FX_SETTLED = 35;

/** Main and light colour of each kind (fx.py `FX_COLORS`), and the extra tints of its parts. */
export const FX_COLORS: Record<PowerKind, { main: string; light: string }> = {
  ataque: { main: '#ff4a1c', light: '#ffc070' },
  defensa: { main: '#56b4ff', light: '#cfeaff' },
  ventaja: { main: '#ffc93a', light: '#fff1c0' },
};
export const FX_TINTS = {
  spark: '#ffcf70',
  cellFill: '#3f9fff',
  cellEdge: '#bfe6ff',
  hexFlash: '#e6f5ff',
  beam: '#ffe08a',
  mote: '#fff1b0',
  shard: '#8d8a84',
};

/** Keyed curves of every part, in effect frames (fx.py). */
export const CURVES = {
  glowScale: [
    [0, 0.2],
    [10, 1.6],
    [30, 1.1],
  ],
  glowAlpha: [
    [0, 0],
    [9, 1],
    [24, 0.6],
    [35, 0],
  ],
  shockScale: [
    [9, 0.3],
    [22, 3],
  ],
  /** Ventaja's first ring only grows to 2.2. */
  shockScaleSmall: [
    [9, 0.3],
    [22, 2.2],
  ],
  shockAlpha: [
    [9, 0],
    [10, 1],
    [22, 0],
  ],
  shock2Scale: [
    [13, 0.3],
    [28, 2.2],
  ],
  shock2Alpha: [
    [13, 0],
    [14, 1],
    [28, 0],
  ],
  /** Origin light energy over its peak (fx.py: 0, 500, 180, 0 W). */
  light: [
    [8, 0],
    [11, 1],
    [18, 0.36],
    [34, 0],
  ],
  starScale: [
    [8, 0.1],
    [11, 1.4],
    [16, 0.3],
  ],
  starTurn: [
    [8, 0],
    [16, 45 * DEG],
  ],
  starAlpha: [
    [8, 0],
    [10, 1],
    [16, 0],
  ],
  sparkOut: [
    [10, 0],
    [16, 0.6],
    [24, 1],
  ],
  sparkHeight: [
    [10, 0.95],
    [16, 1.25],
    [24, 0.3],
  ],
  sparkScale: [
    [10, 0.2],
    [12, 1.2],
    [24, 0],
  ],
  sparkAlpha: [
    [10, 1],
    [24, 0.3],
  ],
  domeWide: [
    [9, 0.15],
    [14, 1.55],
    [17, 1.4],
    [32, 1.45],
  ],
  domeTall: [
    [9, 0.1],
    [14, 1.15],
    [17, 1.05],
    [32, 1.1],
  ],
  domeTurn: [
    [9, 0],
    [34, 30 * DEG],
  ],
  domeFill: [
    [9, 0],
    [13, 0.9],
    [28, 0.5],
    [35, 0],
  ],
  /** The cell frames flicker after the impact (15, 18). */
  domeEdge: [
    [9, 0],
    [12, 1],
    [15, 0.45],
    [18, 0.9],
    [28, 0.6],
    [35, 0],
  ],
  hexFlashScale: [
    [9, 0.1],
    [12, 1.1],
    [17, 1.5],
  ],
  hexFlashAlpha: [
    [9, 0],
    [11, 0.7],
    [17, 0],
  ],
  beamWide: [
    [8, 0.1],
    [14, 1],
    [30, 0.6],
  ],
  beamTall: [
    [8, 0.1],
    [14, 1],
    [30, 1.2],
  ],
  beamAlpha: [
    [8, 0],
    [12, 0.45],
    [32, 0],
  ],
  rayScale: [
    [9, 0.05],
    [13, 1.4],
    [28, 1.75],
  ],
  rayTurn: [
    [9, 0],
    [30, 40 * DEG],
  ],
  rayAlpha: [
    [9, 0],
    [12, 0.85],
    [22, 0.55],
    [30, 0],
  ],
  /** A mote's size over its own life (frames after it appears). */
  moteScale: [
    [0, 0],
    [3, 1],
    [20, 0],
  ],
  moteAlpha: [
    [10, 1],
    [34, 0.4],
  ],
} satisfies Record<string, Key[]>;

/** The projectile of an attack and the glint of a Ventaja: when they leave, land, and where a shield stops them. */
export const TRAVEL = {
  attack: { start: 11, land: 26, height: 1.6 },
  glint: { start: 12, land: 24, height: 0.9 },
  /** Frame and share of the way where an Escudo stops the projectile. */
  stop: 23,
};
/** Frames an attack rig lasts: the impact keeps fading after the piece is done. */
export const FX_FRAMES_TRAVEL = 46;

/** Burst where a projectile lands (frames after landing). */
export const IMPACT = {
  ringScale: [
    [0, 0.2],
    [12, 1.7],
  ],
  ringAlpha: [
    [0, 1],
    [12, 0],
  ],
  flashScale: [
    [0, 0.3],
    [2, 1.4],
    [9, 0.4],
  ],
  flashAlpha: [
    [0, 0],
    [1, 1],
    [9, 0],
  ],
  light: [
    [0, 0],
    [1, 1],
    [10, 0],
  ],
} satisfies Record<string, Key[]>;

/** The regain flourish (frames since the piece turns back up) and the reduced-motion highlight. */
export const REGAIN_FRAMES = 26;
export const REGAIN = {
  ringScale: [
    [0, 0.25],
    [16, 1.3],
  ],
  ringAlpha: [
    [0, 0],
    [2, 1],
    [20, 0],
  ],
  rise: [
    [0, 0],
    [24, 1],
  ],
} satisfies Record<string, Key[]>;
export const CALM_FRAMES = 15;
export const CALM_ALPHA: Key[] = [
  [0, 0],
  [5, 1],
  [10, 1],
  [15, 0],
];

/** Small deterministic generator (mulberry32), so every effect plays the same. */
function rng(seed: number) {
  let s = seed | 0;
  return (lo: number, hi: number) => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return lo + (((x ^ (x >>> 14)) >>> 0) / 4294967296) * (hi - lo);
  };
}

export interface Spark {
  /** Direction on the felt, radians. */
  angle: number;
  /** How steeply the cone points up. */
  rise: number;
  /** How far it flies, in units. */
  dist: number;
}
/** Spark cones flying out of an Ataque: one per sector of the circle, slightly jittered. */
export function sparks(n = 16, seed = 11): Spark[] {
  const u = rng(seed);
  return Array.from({ length: n }, (_, i) => ({ angle: (2 * Math.PI * i) / n + u(-0.15, 0.15), rise: u(0.1, 0.6), dist: u(1.4, 2.4) }));
}

export interface Mote {
  /** Start angle around the piece. */
  angle: number;
  radius: number;
  height: number;
  /** Frames it waits before rising. */
  delay: number;
}
/** Rising, spiralling motes of a Ventaja. */
export function motes(n = 26, seed = 11): Mote[] {
  const u = rng(seed);
  return Array.from({ length: n }, (_, i) => ({
    angle: (2 * Math.PI * i) / n,
    radius: u(0.45, 0.75),
    height: u(1.6, 2.8),
    delay: Math.min(6, Math.floor(u(0, 7))),
  }));
}

/**
 * Where a power up's effect travels, as in `Table.svelte`'s `aim()` and checked against the engine: `who` owns the
 * target (the victim's Mano, my Mazo); `style` is the kind of travel ('none': it stays on the piece).
 */
export interface FxAim {
  to: 'self' | 'hand' | 'piles' | 'deck';
  who: 0 | 1;
  style: 'none' | 'attack' | 'glint' | 'subtle';
  /** An Escudo stopped it in front of the victim's Mano. */
  blocked: boolean;
}
export function fxAim(power: PowerId, who: 0 | 1, blocked: boolean): FxAim {
  const victim = who === 0 ? 1 : 0;
  if (blocked && POWER_KIND[power] === 'ataque') return { to: 'hand', who: victim, style: 'attack', blocked: true };
  switch (power) {
    case 'escudo':
      return { to: 'self', who, style: 'none', blocked: false };
    case 'ojo':
      return { to: 'piles', who, style: 'glint', blocked: false };
    case 'servicio':
      return { to: 'deck', who, style: 'glint', blocked: false };
    case 'cerrojo':
    case 'niebla':
    case 'barajar':
      return { to: 'hand', who: victim, style: 'attack', blocked: false };
    case 'estocada':
      // The engine sends the larger Montón to the victim's Mazo: the blow lands on the Montones.
      return { to: 'piles', who, style: 'attack', blocked: false };
    case 'espejismo':
      return { to: 'piles', who, style: 'subtle', blocked: false };
  }
}

export interface XYZ {
  x: number;
  y: number;
  z: number;
}
/** A point `k` (0 to 1) along a parabola from `a` to `b` rising `height` over the straight line; written into `out`. */
export function arcPoint<T extends XYZ>(out: T, a: XYZ, b: XYZ, k: number, height: number): T {
  const j = 1 - k;
  out.x = a.x * j + b.x * k;
  out.y = a.y * j + b.y * k + 4 * height * k * j;
  out.z = a.z * j + b.z * k;
  return out;
}
