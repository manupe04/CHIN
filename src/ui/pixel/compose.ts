import { CLEAR } from './palette';
import { CARD_H, CARD_W } from './frame';
import type { CardLayout, Placement } from './layout';
import { spriteById } from './sprites';

/** Los píxeles que pinta un dibujo ya ubicado y girado: posición en la carta y color. */
export function placedPixels(p: Placement): { x: number; y: number; hex: string }[] {
  const sprite = spriteById(p.id);
  if (!sprite) throw new Error(`No existe el dibujo ${p.id}`);
  const g = sprite.grid;
  const sw = g[0].length;
  const sh = g.length;
  const out: { x: number; y: number; hex: string }[] = [];
  for (let sy = 0; sy < sh; sy++)
    for (let sx = 0; sx < sw; sx++) {
      const key = g[sy][sx];
      if (key === CLEAR) continue;
      const [dx, dy] = p.turn === 90 ? [sh - 1 - sy, sx] : p.turn === 180 ? [sw - 1 - sx, sh - 1 - sy] : p.turn === 270 ? [sy, sw - 1 - sx] : [sx, sy];
      out.push({ x: p.x + dx, y: p.y + dy, hex: sprite.palette[key] });
    }
  return out;
}

/** La carta entera como matriz de colores (`null` donde no hay carta). Igual a lo que dibuja el SVG. */
export function cardPixels(layout: CardLayout): (string | null)[][] {
  const px: (string | null)[][] = Array.from({ length: CARD_H }, () => Array<string | null>(CARD_W).fill(null));
  const base: Placement = { id: layout.base, role: 'figure', x: 0, y: 0, w: CARD_W, h: CARD_H };
  for (const part of [base, ...layout.parts])
    for (const { x, y, hex } of placedPixels(part)) if (px[y]?.[x] !== undefined) px[y][x] = hex;
  return px;
}
