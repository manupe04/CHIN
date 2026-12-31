/**
 * Exports the hats and the pictures won in La Vuelta. Run it after saving in Pixelorama: npm run premios
 *
 *   design/pixel/sources/avatars/hat-<name>.pxo    the symbol `hat-<name>` of src/assets/pixel/avatars/pieces.svg
 *   design/pixel/sources/wall/frame-<name>.pxo     src/assets/pixel/scenery/wall/frame-<name>.png, those of WALL
 *
 * The Dorsos are cards: they live in design/cartas-pixel/pixelorama/dorsos.pxo and go out with npm run cartas:importar.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { encodePng, image, paste, readPxo, tokens } from './pxo.mjs';

const at = (path) => new URL(`../../../${path}`, import.meta.url);
const PIECES = at('src/assets/pixel/avatars/pieces.svg');
const WALL = ['obelisco', 'molino', 'cataratas', 'aconcagua', 'cerro', 'faro', 'islas'];

/** The layers that can be seen, one over the other. */
function flat(source) {
  const { w, h, layers } = readPxo(at(source));
  const out = image(w, h);
  for (const l of layers) if (!l.group && l.shown) paste(out, l.cels[0]);
  return out;
}

const names = new Map(Object.entries(tokens()).map(([name, hex]) => [hex, name]).reverse());

/** One path per colour, a rectangle per run of pixels. A colour of tokens.css goes by its name. */
function symbol(id, { w, h, data }) {
  const runs = new Map();
  const colour = (x, y) => {
    const p = (y * w + x) * 4;
    return data[p + 3] ? `#${Buffer.from(data.subarray(p, p + 3)).toString('hex')}` : null;
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; ) {
      const [from, hex] = [x, colour(x, y)];
      while (x < w && colour(x, y) === hex) x++;
      if (hex) runs.set(hex, `${runs.get(hex) ?? ''}M${from} ${y}h${x - from}v1h-${x - from}z`);
    }
  const paths = [...runs].map(([hex, d]) => `<path fill="${names.has(hex) ? `var(--${names.get(hex)},${hex})` : hex}" d="${d}"/>`);
  return `<symbol id="${id}" viewBox="0 0 ${w} ${h}">${paths.join('')}</symbol>`;
}

let svg = readFileSync(PIECES, 'utf8');
const eol = svg.includes('\r\n') ? '\r\n' : '\n';
const hats = readdirSync(at('design/pixel/sources/avatars/')).filter((f) => /^hat-.+\.pxo$/.test(f));
for (const file of hats) {
  const id = file.replace('.pxo', '');
  const drawn = symbol(id, flat(`design/pixel/sources/avatars/${file}`));
  const old = new RegExp(`<symbol id="${id}"[^>]*>.*?</symbol>`, 's');
  // A new hat goes before the extras.
  svg = old.test(svg) ? svg.replace(old, drawn) : svg.replace('<symbol id="extra-none"', `${drawn}${eol}<symbol id="extra-none"`);
}
writeFileSync(PIECES, svg);
for (const name of WALL) writeFileSync(at(`src/assets/pixel/scenery/wall/frame-${name}.png`), encodePng(flat(`design/pixel/sources/wall/frame-${name}.pxo`)));
console.log(`prizes: ${hats.length} hats, ${WALL.length} pictures`);
