/**
 * Where everything sits on the bodegón table, in world units (one card is 1 wide).
 * Plain numbers only, so the maths can be tested without a renderer.
 * The table top is the plane y = 0; +z points toward the player, -z toward the Rival.
 */

export const CARD_W = 1;
export const CARD_H = 1.4;
export const CARD_T = 0.02;

/** Montones: x of each, both on the same row. */
export const PILE_X = [-2.1, 2.1] as const;
export const PILE_Z = -0.2;
/** How many cards of each Montón are drawn; deeper ones are hidden under them anyway. */
export const PILE_SHOWN = 6;

export const MY_HAND = { z: 3.1, y: 0.56, gap: 1.3 };
export const FOE_HAND = { z: -3.3, gap: 1.27 };
/** Under stacks (Apilar) peek out behind the visible card by this much per card. */
export const UNDER_STEP = 0.07;

export const DECKS = [
  { x: 4.5, z: 2.7 },
  { x: 3.8, z: -3.3 },
] as const;

export const CHIN_POS = { x: 0, z: PILE_Z };

/** Power up pieces: mine in a row at the bottom left, the Rival's smaller at the top left. */
export const MY_POWERS = { x: -5, z: 2.3, gap: 0.95 };
export const FOE_POWERS = { x: -4.6, z: -3.3, gap: 0.6 };

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** x of slot `i` in a row of `n`, centred on 0. */
export function slotX(i: number, n: number, gap: number): number {
  return (i - (n - 1) / 2) * gap;
}

/** Position of a power up piece. */
export function powerPos(who: 0 | 1, index: number): Vec3 {
  const p = who === 0 ? MY_POWERS : FOE_POWERS;
  return { x: p.x + index * p.gap, y: 0, z: p.z + (who === 0 ? (index % 2) * 0.15 : 0) };
}

/**
 * Small, stable scatter for a card dropped on a Montón: the same card always lands the same way,
 * so redrawing a snapshot never reshuffles the pile.
 */
export function scatter(id: number): { dx: number; dz: number; rot: number } {
  const h = (n: number) => {
    const s = Math.sin(Math.abs(id) * 12.9898 + n * 78.233) * 43758.5453;
    return s - Math.floor(s) - 0.5;
  };
  return { dx: h(1) * 0.14, dz: h(2) * 0.14, rot: h(3) * 0.5 };
}

/**
 * Camera for a viewport aspect ratio (width / height). On narrow screens it pulls back so the
 * whole table still fits.
 */
export function cameraFor(aspect: number): { pos: Vec3; look: Vec3 } {
  const far = Math.max(1, 1.6 / Math.max(aspect, 0.1));
  return { pos: { x: 0, y: 9.5 * far, z: 8.5 * far }, look: { x: 0, y: 0, z: 0.4 } };
}
