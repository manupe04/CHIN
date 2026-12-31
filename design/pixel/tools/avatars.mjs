/**
 * Exports the pieces of the Avatares. Run it after saving in Pixelorama: npm run avatares
 *
 *   design/pixel/sources/avatars/<category>.pxo   one frame per piece, named by its tag
 *   design/pixel/sources/avatars/catalogue.json   colour ramps, order of the pieces and how they overlap
 *   design/pixel/sources/avatars/parches.pxo      the seven Parches, one frame each: `pano` is the cloth and `motivo` its drawing
 *   src/assets/pixel/avatars/pieces.json          what comes out of the pieces
 *   src/assets/pixel/avatars/parches.png          the Parches in a row, and under them their empty silhouettes
 *
 *   npm run avatares -- --preview out.png         also draws every piece, and mixed Avatares, on a sheet
 *
 * Skin, hair and cloth are drawn in the reference ramp of the catalogue and leave as `s3`, `h2`, `c4`, so one drawing
 * serves every colour. Any other colour is fixed. The layer `guia` is only there to draw over.
 *
 * A layer comes out as `{ x, y, w, p, d }`: corner and width of its box, its colours, and its pixels in reading order,
 * a letter per colour (`.` is empty) followed by how many times it repeats when it is more than one.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { encodePng, image, paste, readPxo } from './pxo.mjs';

const at = (path) => new URL(`../../../${path}`, import.meta.url);
const SOURCES = 'design/pixel/sources/avatars/';
const SIDE = 64;
const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const catalogue = JSON.parse(readFileSync(at(`${SOURCES}catalogue.json`), 'utf8'));
const RAMPS = ['skin', 'hair', 'cloth'];

/** The name of each reference colour. */
const named = new Map(RAMPS.flatMap((r) => Object.entries(catalogue[r][catalogue.reference[r]]).map(([name, hex]) => [hex, name])));
const problems = [];

/** The 64 x 64 colours of a drawn layer, `null` where it is empty. */
function pixels(cel, where) {
  const out = new Array(SIDE * SIDE).fill(null);
  if (!cel) return out;
  for (let j = 0; j < cel.h; j++)
    for (let i = 0; i < cel.w; i++) {
      const p = (j * cel.w + i) * 4;
      const alpha = cel.data[p + 3];
      const [x, y] = [cel.x + i, cel.y + j];
      if (!alpha || x < 0 || y < 0 || x >= SIDE || y >= SIDE) continue;
      if (alpha !== 255) problems.push(`${where}: half transparent pixel at ${x}, ${y}`);
      const hex = `#${Buffer.from(cel.data.subarray(p, p + 3)).toString('hex')}`;
      out[y * SIDE + x] = named.get(hex) ?? hex;
    }
  return out;
}

function pack(px, where) {
  const used = px.flatMap((c, k) => (c ? [k] : []));
  if (!used.length) return null;
  const xs = used.map((k) => k % SIDE);
  const [x, y] = [Math.min(...xs), Math.floor(used[0] / SIDE)];
  const w = Math.max(...xs) - x + 1;
  const h = Math.floor(used.at(-1) / SIDE) - y + 1;
  const p = [...new Set(used.map((k) => px[k]))];
  if (p.length > LETTERS.length) problems.push(`${where}: ${p.length} colours, ${LETTERS.length} at most`);
  let d = '';
  for (let k = 0; k < w * h; ) {
    const colour = (q) => px[(y + Math.floor(q / w)) * SIDE + x + (q % w)];
    const [from, c] = [k, colour(k)];
    while (k < w * h && colour(k) === c) k++;
    d += (c ? LETTERS[p.indexOf(c)] : '.') + (k - from > 1 ? k - from : '');
  }
  return { x, y, w, p, d };
}

const drawn = {}; // category > piece > layer > pixels
const pieces = {};
for (const [category, order] of Object.entries(catalogue.order)) {
  const { w, h, tags, layers } = readPxo(at(`${SOURCES}${category}.pxo`));
  if (w !== SIDE || h !== SIDE) problems.push(`${category}: the canvas is ${w} x ${h}, not ${SIDE} x ${SIDE}`);
  for (const name of Object.keys(tags)) if (!order.includes(name)) problems.push(`${category}: "${name}" is not in catalogue.json`);
  drawn[category] = {};
  pieces[category] = {};
  for (const name of order) {
    if (!tags[name]) {
      problems.push(`${category}: no frame is tagged "${name}"`);
      continue;
    }
    drawn[category][name] = {};
    pieces[category][name] = {};
    for (const layer of layers) {
      if (layer.group || layer.name === 'guia') continue;
      const where = `${category}/${name}/${layer.name}`;
      const px = pixels(layer.cels[tags[name][0]], where);
      const packed = pack(px, where);
      drawn[category][name][layer.name] = px;
      if (packed) pieces[category][name][layer.name] = packed;
    }
  }
}
if (problems.length) {
  console.error([...new Set(problems)].slice(0, 20).join('\n'));
  process.exit(1);
}

/* Parches: those won on top, and under each one the place it leaves empty: its motif, flat, inside a loose seam. */
{
  const { w, h, tags, layers } = readPxo(at(`${SOURCES}parches.pxo`));
  const [SHADOW, STITCH, MOTIF] = ['1a100c', '8a5f45', '4a332a'].map((hex) => [...Buffer.from(hex, 'hex'), 255]);
  if (w !== SIDE || h !== SIDE) throw new Error(`parches: the canvas is ${w} x ${h}, not ${SIDE} x ${SIDE}`);
  const strip = image(w * catalogue.parches.length, h * 2);
  catalogue.parches.forEach((name, i) => {
    if (!tags[name]) throw new Error(`parches: no frame is tagged "${name}"`);
    const [cloth, motif] = ['pano', 'motivo'].map((layer) => {
      const found = layers.find((l) => l.name === layer);
      if (!found) throw new Error(`parches: there is no layer "${layer}"`);
      return paste(image(w, h), found.cels[tags[name][0]]);
    });
    const has = (img, x, y) => x >= 0 && y >= 0 && x < w && y < h && img.data[(y * w + x) * 4 + 3] > 0;
    const inside = (x, y, by) => [[by, 0], [-by, 0], [0, by], [0, -by]].every(([dx, dy]) => has(cloth, x + dx, y + dy));
    paste(strip, cloth, i * w);
    paste(strip, motif, i * w);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (!has(cloth, x, y)) continue;
        const seam = !inside(x, y, 2) && (x + y) % 8 < 5;
        strip.data.set(has(motif, x, y) ? MOTIF : seam ? STITCH : SHADOW, ((y + h) * strip.w + i * w + x) * 4);
      }
  });
  writeFileSync(at('src/assets/pixel/avatars/parches.png'), encodePng(strip));
}

const { skin, hair, cloth, hatsOverHair, neckAccessories } = catalogue;
const json = JSON.stringify({ skin, hair, cloth, hatsOverHair, neckAccessories, pieces });
writeFileSync(at('src/assets/pixel/avatars/pieces.json'), json);
const total = Object.values(pieces).reduce((n, c) => n + Object.keys(c).length, 0);
console.log(`avatares: ${total} pieces, ${Math.round(json.length / 1024)} KB`);

/* Preview ---------------------------------------------------------------------------------------------------- */

/** A closed hat hides the hair that would stick out above it. */
const underHat = (x, y) => y < 15 + 2.4 * ((x - 31.5) / 17) ** 2 || (y < 17 && Math.abs(x - 31.5) > 17.5);

function portrait({ skin: s, hairColour, clothColour, rostros, pelo, sombreros, anteojos, barba, accesorios, ropa, fondos }) {
  const colours = { ...skin[s], ...hair[hairColour], ...cloth[clothColour] };
  const covered = sombreros && !hatsOverHair.includes(sombreros);
  const extra = accesorios && drawn.accesorios[accesorios].accesorio;
  const atNeck = neckAccessories.includes(accesorios);
  const stack = [
    [drawn.fondos[fondos].fondo],
    [drawn.pelo[pelo].atras, covered],
    [drawn.rostros[rostros].cuello],
    [drawn.ropa[ropa].ropa],
    [atNeck && extra],
    [drawn.rostros[rostros].rostro],
    [barba && drawn.barba[barba].barba],
    [drawn.pelo[pelo].pelo, covered],
    [anteojos && drawn.anteojos[anteojos].anteojos],
    [sombreros && drawn.sombreros[sombreros].sombrero],
    [!atNeck && extra],
  ];
  const out = image(SIDE, SIDE);
  for (const [px, cut] of stack)
    px?.forEach?.((c, k) => {
      if (!c || (cut && underHat(k % SIDE, Math.floor(k / SIDE)))) return;
      out.data.set([...Buffer.from((colours[c] ?? c).slice(1), 'hex'), 255], k * 4);
    });
  return out;
}

const to = process.argv.indexOf('--preview');
if (to > 0) {
  const plain = { skin: 3, hairColour: 2, clothColour: 4, rostros: 'clasico', pelo: 'raya', ropa: 'camisa', fondos: 'pared' };
  const rows = Object.entries(catalogue.order).map(([category, names]) => names.map((name) => portrait({ ...plain, [category]: name })));
  rows.push(skin.map((_, i) => portrait({ ...plain, skin: i })), hair.map((_, i) => portrait({ ...plain, hairColour: i })), cloth.map((_, i) => portrait({ ...plain, clothColour: i })));
  let seed = 7;
  const roll = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const maybe = (list) => (roll(2) ? list[roll(list.length)] : undefined);
  const o = catalogue.order;
  for (let r = 0; r < 4; r++)
    rows.push(Array.from({ length: 18 }, () => {
      const face = roll(12);
      return portrait({
        skin: roll(10), hairColour: roll(8), clothColour: roll(10), rostros: o.rostros[face], pelo: o.pelo[roll(16)], sombreros: maybe(o.sombreros),
        anteojos: maybe(o.anteojos), barba: face > 5 ? maybe(o.barba) : undefined, accesorios: maybe(o.accesorios), ropa: o.ropa[roll(10)], fondos: o.fondos[roll(18)],
      });
    }));
  const cell = SIDE + 4;
  const sheet = image(Math.max(...rows.map((row) => row.length)) * cell + 4, rows.length * cell + 4);
  for (let k = 0; k < sheet.w * sheet.h; k++) sheet.data.set([51, 26, 21, 255], k * 4);
  rows.forEach((row, j) => row.forEach((img, i) => {
    for (let y = 0; y < SIDE; y++) sheet.data.set(img.data.subarray(y * SIDE * 4, (y + 1) * SIDE * 4), ((j * cell + 4 + y) * sheet.w + i * cell + 4) * 4);
  }));
  writeFileSync(process.argv[to + 1], encodePng(sheet));
}
