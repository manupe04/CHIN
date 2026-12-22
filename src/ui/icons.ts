/**
 * Pixel art of the power ups: one 32 x 32 icon each, plus the marks the icon frame uses.
 * The drawings are the design files in `assets/pixel/powerups`, read as they are: every shape is a run of
 * whole pixels in one flat colour, so there is nothing to smooth and nothing to shade.
 */
import type { PowerId, PowerKind } from '../engine/types';
import barajar from '../assets/pixel/powerups/barajar.svg?raw';
import cerrojo from '../assets/pixel/powerups/cerrojo.svg?raw';
import escudo from '../assets/pixel/powerups/escudo.svg?raw';
import espejismo from '../assets/pixel/powerups/espejismo.svg?raw';
import estocada from '../assets/pixel/powerups/estocada.svg?raw';
import marks from '../assets/pixel/powerups/marks.svg?raw';
import niebla from '../assets/pixel/powerups/niebla.svg?raw';
import ojo from '../assets/pixel/powerups/ojo.svg?raw';
import servicio from '../assets/pixel/powerups/servicio.svg?raw';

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

/** The icon of each power up, on a 32 x 32 grid. Ids are the engine's; the files keep the same names. */
export const ICONS: Record<PowerId, PixelLayer[]> = {
  estocada: layers(estocada),
  escudo: layers(escudo),
  ojo: layers(ojo),
  cerrojo: layers(cerrojo),
  servicio: layers(servicio),
  niebla: layers(niebla),
  espejismo: layers(espejismo),
  barajar: layers(barajar),
};

/** Corner badge of each kind, 14 x 14: a second way to tell the kind, besides the frame colour. */
export const KIND_BADGES: Record<PowerKind, PixelLayer[]> = {
  ataque: mark('b-ataque'),
  defensa: mark('b-defensa'),
  ventaja: mark('b-ventaja'),
};

/** Mark of a power up that came back after a Chin, 14 x 14. */
export const RECOVER_MARK = mark('mk-recover');

/** The wooden shelf the icon stands on in the medium frame, 48 x 48. */
export const STAGE_MD = mark('stage-md');

/** Frame colour of each kind: Ataque red, Defensa blue, Ventaja gold. */
export const KIND_COLORS: Record<PowerKind, string> = { ataque: '#e23b34', defensa: '#3a86c8', ventaja: '#f6c83a' };
