/**
 * Where everything sits on the bodegón table, in world units (one card is 1 wide).
 * Read from the Blender scene's anchors (`anchors.ts`, written by blender/scripts/export_web.py), so the cards,
 * pieces and the CHIN button land where the art has them. Plain numbers only, testable without a renderer.
 * The felt top is the plane y = FELT_Y; +z points toward the player, -z toward the Rival.
 */
import { ANCHORS as A } from './anchors';

export const CARD_W = A.card.w;
export const CARD_H = A.card.h;
export const CARD_T = 0.007;

/** Height of the Tapete's top: cards, Mazos and pieces rest on it. */
export const FELT_Y = A.feltY;

/** Montones: x of each, both on the same row. */
export const PILE_X = [A.piles[0][0], A.piles[1][0]] as const;
export const PILE_Z = A.piles[0][2];
/** How many cards of each Montón are drawn; deeper ones are hidden under them anyway. */
export const PILE_SHOWN = 6;

/**
 * My Mano leans in the card rack: `y`/`z` is the centre of a card standing in its groove, `tilt` its lean
 * from the table (radians) and `fan` the small in-plane turn of each of the four slots.
 */
export const MY_HAND = { x: A.myHand.x, y: A.myHand.y, z: A.myHand.z, gap: A.myHand.gap, tilt: A.myHand.tilt, fan: A.myHand.fan };
/** The Rival's Mano lies flat, upside down for me, as dealt across the table. */
export const FOE_HAND = { x: A.foeHand.x, z: A.foeHand.z, gap: Math.abs(A.foeHand.gap) };
/** Under stacks (Apilar) peek out behind the visible card by this much per card. */
export const UNDER_STEP = 0.07;

export const DECKS = A.decks.map((d) => ({ x: d.pos[0], z: d.pos[2], yaw: d.yaw })) as readonly { x: number; z: number; yaw: number }[];

export const CHIN_POS = { x: A.chin.pos[0], y: A.chin.pos[1], z: A.chin.pos[2] };
/** Half the CHIN board's width and depth: the Montones must stay clear of it. */
export const CHIN_HALF = { w: A.chin.halfW, d: A.chin.halfD };

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const POWERS = [A.myPowers, A.foePowers] as const;

/** x of slot `i` in a row of `n`, centred on `centre`. */
export function slotX(i: number, n: number, gap: number, centre = 0): number {
  return centre + (i - (n - 1) / 2) * gap;
}

/** In-plane turn of a card in my rack: the art's fan for four slots, none otherwise. */
export function handFan(slot: number, n: number): number {
  return n === MY_HAND.fan.length ? (MY_HAND.fan[slot] ?? 0) : 0;
}

/** Position and turn of a power up piece; pieces past the art's three keep the same spacing. */
export function powerPos(who: 0 | 1, index: number): Vec3 & { yaw: number } {
  const row = POWERS[who];
  const last = row.length - 1;
  const at = row[Math.min(index, last)];
  const extra = Math.max(0, index - last);
  const step = row[last].pos[0] - row[last - 1].pos[0];
  return { x: at.pos[0] + extra * step, y: FELT_Y, z: at.pos[2], yaw: at.yaw };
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

const WIDE = 16 / 9;
/**
 * Share of the 16:9 view's width that holds the playable area (power up pieces and Mazos at the near row, with a
 * margin); narrower screens may crop the props on the sides, never this.
 */
export const PLAY_SHARE = 0.88;
/** Widest vertical half-angle (as a tangent) before the camera backs off instead of widening further. */
const MAX_TAN_V = Math.tan((36 * Math.PI) / 180);
/** How much higher (radians) the camera looks down on a tall phone screen, to fill it with the table. */
const PORTRAIT_RISE = (18 * Math.PI) / 180;

/**
 * Camera for a viewport aspect ratio (width / height), framed like the Blender `Cam_Game`. Wider than 16:9 keeps
 * the 16:9 height; narrower keeps the playable width of the table, widening the view, then backing away and looking
 * more from above, so the playable area always fits (the tavern behind and the props on the sides may crop).
 */
export function cameraFor(aspect: number): { pos: Vec3; look: Vec3; fov: number } {
  const c = A.camera;
  const tanH = Math.tan(c.hfov / 2);
  const a = Math.max(aspect, 0.1);
  const narrow = Math.min(1, Math.max(0, (WIDE - a) / (WIDE - 0.5)));
  const need = a >= WIDE ? tanH : tanH * (PLAY_SHARE + (1 - PLAY_SHARE) * (1 - narrow));
  let tanV = Math.max(tanH / WIDE, need / a);
  let far = 1;
  if (tanV > MAX_TAN_V) {
    far = tanV / MAX_TAN_V;
    tanV = MAX_TAN_V;
  }
  const [lx, ly, lz] = c.look;
  const [px, py, pz] = c.pos;
  const dist = Math.hypot(px - lx, py - ly, pz - lz) * far;
  const elev = Math.atan2(py - ly, Math.hypot(px - lx, pz - lz)) + PORTRAIT_RISE * narrow;
  return {
    pos: { x: lx, y: ly + Math.sin(elev) * dist, z: lz + Math.cos(elev) * dist },
    look: { x: lx, y: ly, z: lz },
    fov: (2 * Math.atan(tanV) * 180) / Math.PI,
  };
}
