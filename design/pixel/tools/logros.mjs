/**
 * Exports the badges of the Logros: design/pixel/sources/logros/<id>.pxo becomes a PNG at 1x in
 * src/assets/pixel/logros/. Run it after saving in Pixelorama: npm run logros
 *
 * The visible layers of the first frame are laid one over the other. A canvas that is not 32 x 32 or half
 * transparent pixels stop the export, and then nothing is written.
 */
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { encodePng, image, paste, readPxo } from './pxo.mjs';

const at = (path) => new URL(`../../../${path}`, import.meta.url);
const SOURCES = 'design/pixel/sources/logros/';
const OUT = 'src/assets/pixel/logros/';

function flat(file) {
  const { w, h, layers } = readPxo(at(`${SOURCES}${file}`));
  if (w !== 32 || h !== 32) throw new Error(`the canvas is ${w} x ${h}, not 32 x 32`);
  const out = image(w, h);
  for (const l of layers) if (!l.group && l.shown) paste(out, l.cels[0]);
  for (let i = 3; i < out.data.length; i += 4) if (out.data[i] !== 0 && out.data[i] !== 255) throw new Error('half transparent pixels');
  return out;
}

const art = {};
const wrong = [];
for (const file of readdirSync(at(SOURCES)).filter((f) => f.endsWith('.pxo'))) {
  try {
    art[file.replace('.pxo', '')] = flat(file);
  } catch (e) {
    wrong.push(`${file}: ${e.message}`);
  }
}

if (wrong.length) {
  console.error(wrong.join('\n'));
  process.exitCode = 1;
} else {
  mkdirSync(at(OUT), { recursive: true });
  for (const [id, img] of Object.entries(art)) writeFileSync(at(`${OUT}${id}.png`), encodePng(img));
  console.log(`logros: ${Object.keys(art).length} badges`);
}
