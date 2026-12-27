/**
 * The marks around the power ups: the badge of each kind and the one of a power up that came back. They are read
 * from a design file as they are: every shape is a run of whole pixels in one flat colour. The icons themselves,
 * their frame and their effects are strips drawn in Pixelorama (powerStrip.ts).
 */
import type { PowerKind } from '../engine/types';
import marks from '../assets/pixel/powerups/marks.svg?raw';

/** One colour of a drawing: every pixel of that colour as a single path. */
export interface PixelLayer {
  fill: string;
  d: string;
}

const layers = (svg: string): PixelLayer[] =>
  [...svg.matchAll(/<path fill="([^"]+)" d="([^"]+)"\/>/g)].map(([, fill, d]) => ({ fill, d }));

/** The drawing of a symbol of the marks sheet, by id. */
function mark(id: string): PixelLayer[] {
  const symbol = new RegExp(`<symbol id="${id}"[^>]*>(.*?)</symbol>`, 's').exec(marks);
  if (!symbol) throw new Error(`power up mark without art: ${id}`);
  return layers(symbol[1]);
}

/** Corner badge of each kind, 14 x 14: a second way to tell the kind, besides the frame colour. */
export const KIND_BADGES: Record<PowerKind, PixelLayer[]> = {
  ataque: mark('b-ataque'),
  defensa: mark('b-defensa'),
  ventaja: mark('b-ventaja'),
};

/** Mark of a power up that came back after a Chin, 14 x 14. */
export const RECOVER_MARK = mark('mk-recover');
