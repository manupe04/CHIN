/**
 * Exports the pictures won in La Vuelta. Run it after saving in Pixelorama: npm run premios
 *
 *   design/pixel/sources/wall/frame-<name>.pxo     src/assets/pixel/scenery/wall/frame-<name>.png, those of WALL
 *
 * The hats, the Fondos and the Parches go out with npm run avatares. The Dorsos are cards: they live in design/cartas-pixel/pixelorama/dorsos.pxo and go out with npm run cartas:importar.
 */
import { writeFileSync } from 'node:fs';
import { encodePng, image, paste, readPxo } from './pxo.mjs';

const at = (path) => new URL(`../../../${path}`, import.meta.url);
const WALL = ['obelisco', 'molino', 'cataratas', 'aconcagua', 'cerro', 'faro', 'islas'];

/** The layers that can be seen, one over the other. */
function flat(source) {
  const { w, h, layers } = readPxo(at(source));
  const out = image(w, h);
  for (const l of layers) if (!l.group && l.shown) paste(out, l.cels[0]);
  return out;
}

for (const name of WALL) writeFileSync(at(`src/assets/pixel/scenery/wall/frame-${name}.png`), encodePng(flat(`design/pixel/sources/wall/frame-${name}.pxo`)));
console.log(`prizes: ${WALL.length} pictures`);
