/**
 * Exports the map of La Vuelta: design/pixel/sources/map/la-vuelta-map.pxo becomes PNGs at 1x in
 * src/assets/pixel/map/, all of the size of the canvas so they lie one over the other:
 *
 *   base.png                the sheet, its rods and the sea: every layer that belongs to no Región
 *   <región>-open.png       layer "<región>"
 *   <región>-closed.png     layer "<región> locked"
 *   <región>-chosen.png     layer "<región> selected"
 *   regions.json            the canvas and the outline of each Región, as the path that takes the taps
 *
 * The visibility of the layers does not matter. Run it after saving in Pixelorama: npm run mapa
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { encodePng, image, paste, readPxo } from './pxo.mjs';

const SOURCE = new URL('../sources/map/la-vuelta-map.pxo', import.meta.url);
const EXPORTS = fileURLToPath(new URL('../../../src/assets/pixel/map/', import.meta.url));
const REGIONS = ['buenos-aires', 'pampa-centro', 'litoral', 'cuyo', 'noroeste', 'patagonia', 'malvinas'];
const STATES = { '': 'open', ' locked': 'closed', ' selected': 'chosen' };

const { w, h, layers } = readPxo(SOURCE);
const flat = (names) => {
  const out = image(w, h);
  for (const l of layers) if (names.includes(l.name)) paste(out, l.cels[0]);
  return out;
};

/** Every row of drawn pixels of an image, as an SVG path. */
function outline({ data }) {
  let d = '';
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!data[(y * w + x) * 4 + 3]) continue;
      const from = x;
      while (x < w && data[(y * w + x) * 4 + 3]) x++;
      d += `M${from} ${y}h${x - from}v1h-${x - from}z`;
    }
  return d;
}

mkdirSync(EXPORTS, { recursive: true });
const own = REGIONS.flatMap((r) => Object.keys(STATES).map((s) => r + s));
const missing = own.filter((name) => !layers.some((l) => l.name === name));
if (missing.length) throw new Error(`layers missing in la-vuelta-map.pxo: ${missing.join(', ')}`);

const pixels = layers.filter((l) => !l.group);
writeFileSync(`${EXPORTS}base.png`, encodePng(flat(pixels.map((l) => l.name).filter((n) => !own.includes(n)))));
const shapes = {};
for (const r of REGIONS) {
  for (const [suffix, state] of Object.entries(STATES)) writeFileSync(`${EXPORTS}${r}-${state}.png`, encodePng(flat([r + suffix])));
  shapes[r] = outline(flat([r]));
}
writeFileSync(`${EXPORTS}regions.json`, `${JSON.stringify({ w, h, shapes }, null, 1)}\n`);
console.log(`map: ${REGIONS.length} regions, ${w} x ${h}`);
