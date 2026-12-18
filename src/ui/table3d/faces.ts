/**
 * Card faces for the bodegón table, drawn with Canvas2D: light paper with black frame and details,
 * a large number in the centre and the suit only in the corners (no emblem under the number,
 * no figure names). Figures keep the game's marks: 10 one diamond, 11 two diamonds, 12 a crown.
 */
import type { Card, Suit } from '../../engine/types';
import { ICONS } from '../icons';

export const FACE_W = 512;
export const FACE_H = 717;

export const INK = '#17150f';
export const PAPER = '#f7f0dd';
const GOLD = '#d9a441';
const GOLD_LIGHT = '#f3d88c';
export const SUIT_COLOR: Record<Exclude<Suit, 'comodin'>, string> = {
  oro: '#c98a00',
  copa: '#c23324',
  espada: '#2c6f94',
  basto: '#2b5e3f',
};

/** Fonts the textures need; the canvas falls back silently if they are not loaded yet. */
export const NUM_FONT = '"Josefin Sans Variable", "Century Gothic", sans-serif';
export const DISPLAY_FONT = 'Limelight, Georgia, serif';

export type FigureMark = 'diamond' | 'diamonds' | 'crown' | null;

/** The mark a figure keeps on top of its number, as in the rest of the game. */
export function figureMark(v: number): FigureMark {
  if (v === 10) return 'diamond';
  if (v === 11) return 'diamonds';
  if (v === 12) return 'crown';
  return null;
}

/** Key for caching one texture per distinct face. */
export const faceKey = (c: Pick<Card, 'v' | 's'>) => `${c.v}${c.s}`;

function icon(g: CanvasRenderingContext2D, name: keyof typeof ICONS, cx: number, cy: number, size: number, color: string) {
  g.save();
  g.translate(cx - size / 2, cy - size / 2);
  g.scale(size / 512, size / 512);
  g.fillStyle = color;
  g.fill(new Path2D(ICONS[name]));
  g.restore();
}

function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** A fine paper grain, deterministic so every redraw looks the same. */
function grain(g: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(110,86,50,0.07)';
    g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
  }
}

function diamond(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.beginPath();
  g.moveTo(cx, cy - r);
  g.lineTo(cx + r, cy);
  g.lineTo(cx, cy + r);
  g.lineTo(cx - r, cy);
  g.closePath();
  g.fillStyle = INK;
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = GOLD;
  g.stroke();
}

/** Paper and the black frame shared by every face. */
function paper(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  grain(g, w, h, 4000, 7);
  // Thick black border, then a thin inner line with the art déco notches of the game's frame.
  g.lineWidth = 14;
  g.strokeStyle = INK;
  rrect(g, 16, 16, w - 32, h - 32, 26);
  g.stroke();
  g.lineWidth = 3;
  const x0 = 40;
  const y0 = 40;
  const x1 = w - 40;
  const y1 = h - 40;
  const c = w / 2;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(c - 70, y0);
  g.lineTo(c - 56, y0 + 14);
  g.lineTo(c + 56, y0 + 14);
  g.lineTo(c + 70, y0);
  g.lineTo(x1, y0);
  g.lineTo(x1, y1);
  g.lineTo(c + 70, y1);
  g.lineTo(c + 56, y1 - 14);
  g.lineTo(c - 56, y1 - 14);
  g.lineTo(c - 70, y1);
  g.lineTo(x0, y1);
  g.closePath();
  g.stroke();
}

/** Draws the face of `card` on a FACE_W x FACE_H canvas. */
export function drawFace(g: CanvasRenderingContext2D, card: Pick<Card, 'v' | 's'>) {
  const w = FACE_W;
  const h = FACE_H;
  paper(g, w, h);
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';

  if (card.s === 'comodin' || card.v === 0) {
    icon(g, 'comodin', w / 2, h / 2 - 30, 320, INK);
    g.strokeStyle = GOLD;
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(w / 2 - 110, h - 150);
    g.lineTo(w / 2 + 110, h - 150);
    g.stroke();
    diamond(g, w / 2, h - 150, 20);
    const corner = () => icon(g, 'comodin', 92, 106, 74, INK);
    corner();
    g.save();
    g.translate(w, h);
    g.rotate(Math.PI);
    corner();
    g.restore();
    return;
  }

  const color = SUIT_COLOR[card.s];
  const mark = figureMark(card.v);
  // The number rules the card: centred, black on paper.
  g.fillStyle = INK;
  g.font = `700 ${mark ? 300 : 360}px ${NUM_FONT}`;
  const base = mark ? 500 : 490;
  g.fillText(String(card.v), w / 2, base);
  // A gold underline gives the number a printed, finished look.
  g.strokeStyle = GOLD;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(w / 2 - 70, base + 50);
  g.lineTo(w / 2 + 70, base + 50);
  g.stroke();

  if (mark === 'diamond') diamond(g, w / 2, 160, 26);
  else if (mark === 'diamonds') {
    diamond(g, w / 2 - 36, 160, 24);
    diamond(g, w / 2 + 36, 160, 24);
  } else if (mark === 'crown') {
    icon(g, 'corona', w / 2, 160, 120, INK);
  }

  // Corners: small number with the suit under it, top left and (turned) bottom right.
  const corner = () => {
    g.fillStyle = INK;
    g.font = `700 70px ${NUM_FONT}`;
    g.fillText(String(card.v), 96, 126);
    icon(g, card.s as keyof typeof ICONS, 96, 178, 62, color);
  };
  corner();
  g.save();
  g.translate(w, h);
  g.rotate(Math.PI);
  corner();
  g.restore();
}

/** Lattice ink of each Baraja's back (red, blue, violet), as in the Blender textures that replace this drawing. */
export const BACK_INKS = ['#b52e20', '#24589a', '#5e2b63'] as const;

/**
 * Stand-in card back until the Blender texture loads: black frame, the Baraja's coloured lattice and the CHIN
 * plate in the middle.
 */
export function drawBack(g: CanvasRenderingContext2D, ink: string = BACK_INKS[0]) {
  const w = FACE_W;
  const h = FACE_H;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  rrect(g, 24, 24, w - 48, h - 48, 26);
  g.fillStyle = INK;
  g.fill();
  rrect(g, 37, 37, w - 74, h - 74, 14);
  g.fillStyle = PAPER;
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = ink;
  g.lineWidth = 6;
  for (let d = -h; d < w + h; d += 34) {
    g.beginPath();
    g.moveTo(d, 0);
    g.lineTo(d + h, h);
    g.moveTo(d, h);
    g.lineTo(d + h, 0);
    g.stroke();
  }
  g.restore();
  const r = 92;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI / 3) * k;
    g.lineTo(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a));
  }
  g.closePath();
  g.fillStyle = INK;
  g.fill();
  g.fillStyle = GOLD_LIGHT;
  g.font = `64px ${DISPLAY_FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('CHIN', w / 2, h / 2 + 4);
}
