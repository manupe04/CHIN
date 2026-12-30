/**
 * Exports the Bodegón of each Región: design/pixel/sources/bodegones/<región>/<piece>.pxo becomes a PNG at 1x in
 * src/assets/pixel/bodegones/<región>/. Run it after saving in Pixelorama:
 *
 *   npm run bodegones                                  every Región
 *   npm run bodegones -- cuyo                          one
 *   npm run bodegones -- cuyo --preview out.png        one, only seen: its pieces and a sketch of the scene
 *
 * The visible layers of the first frame are laid one over the other. A canvas of another size, half transparent
 * pixels or a missing piece stop the export of that Región.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { encodePng, image, paste, readPxo, scale } from './pxo.mjs';

const at = (path) => fileURLToPath(new URL(`../../../${path}`, import.meta.url));
const { BODEGONES, KIT } = await import(new URL('../../../src/ui/scene/bodegones.ts', import.meta.url));

function flat(region, piece) {
  const file = at(`design/pixel/sources/bodegones/${region}/${piece}.pxo`);
  if (!existsSync(file)) throw new Error('missing');
  const { w, h, layers } = readPxo(file);
  const size = KIT[piece];
  if (w !== size.w || h !== size.h) throw new Error(`the canvas is ${w} x ${h}, not ${size.w} x ${size.h}`);
  const out = image(w, h);
  for (const l of layers) if (!l.group && l.shown) paste(out, l.cels[0]);
  for (let i = 3; i < out.data.length; i += 4) {
    if (out.data[i] !== 0 && out.data[i] !== 255) throw new Error('half transparent pixels');
    if (size.solid && out.data[i] !== 255) throw new Error('it is a tile, so it can not have empty pixels');
  }
  return out;
}

const args = process.argv.slice(2);
const preview = args.includes('--preview') ? args[args.indexOf('--preview') + 1] : null;
const chosen = Object.keys(BODEGONES).filter((r) => args.includes(r));
if (preview && chosen.length !== 1) throw new Error('--preview wants one Región');

for (const region of chosen.length ? chosen : Object.keys(BODEGONES)) {
  const art = {};
  const wrong = [];
  for (const piece of Object.keys(KIT)) {
    try {
      art[piece] = flat(region, piece);
    } catch (e) {
      wrong.push(`${piece}: ${e.message}`);
    }
  }
  if (wrong.length) console.error(`${region}\n  ${wrong.join('\n  ')}`);
  if (preview) writeFileSync(preview, encodePng(sketch(region, art)));
  else if (wrong.length) process.exitCode = 1;
  else {
    const folder = at(`src/assets/pixel/bodegones/${region}/`);
    mkdirSync(folder, { recursive: true });
    for (const [piece, img] of Object.entries(art)) writeFileSync(`${folder}${piece}.png`, encodePng(img));
    console.log(`${region}: ${Object.keys(art).length} pieces`);
  }
}

/** The pieces at 4x over the wall colour and, under them, about what a phone of 720 x 360 shows. */
function sketch(region, art) {
  const [deep, wall] = BODEGONES[region].wall;
  const out = image(1500, 1010);
  const fill = (x, y, w, h, hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) out.data.set([...c, 255], (j * out.w + i) * 4);
  };
  fill(0, 0, out.w, out.h, wall);
  let x = 6;
  for (const name of ['centre', 'banner', 'shelf-a', 'shelf-b', 'shelf-c', 'bottle', 'drink', 'snack', 'stool']) {
    if (art[name]) paste(out, scale(art[name], 4), x, 6);
    x += KIT[name].w * 4 + 12;
  }
  // the scene, at 2x: everything near is at 2, the cabinet at 1
  const [ox, oy, W, H, front] = [6, 312, 1440, 690, 170];
  const scene = image(W, H);
  const put = (img, px, py, k) => img && paste(scene, scale(img, k), Math.round(px), Math.round(py));
  const bar = H - front;
  if (art.wall) for (let j = 0; j < bar; j += 96) for (let i = 0; i < W; i += 96) put(art.wall, i, j, 2);
  const cab = image(760, bar - 60);
  const c9 = [1, 3, 5].map((i) => parseInt(deep.slice(i, i + 2), 16));
  for (let j = 0; j < cab.h; j++)
    for (let i = 0; i < cab.w; i++) {
      const edge = i < 12 || i >= cab.w - 12 || j < 12;
      const board = j % 156 > 145;
      cab.data.set(edge || board ? [110, 63, 34, 255] : [...c9, 255], (j * cab.w + i) * 4);
    }
  paste(scene, cab, 330, 60);
  const shelf = (names, base) => {
    let px = 350;
    for (const n of names) {
      if (art[n]) put(art[n], px, n === 'banner' ? base - 144 : base - art[n].h * 2, 2);
      px += (KIT[n]?.w ?? 26) * 2 + 6;
    }
  };
  shelf(['shelf-a', 'banner', 'centre', 'none', 'none', 'none', 'none', 'shelf-b', 'shelf-c', 'shelf-a', 'shelf-b'], 205);
  shelf(['shelf-c', 'shelf-c', 'shelf-b', 'shelf-b', 'none', 'none', 'none', 'none', 'shelf-a', 'shelf-a', 'shelf-c', 'shelf-c'], 361);
  const { layers } = readPxo(at('design/pixel/sources/bar/mozo.pxo'));
  const mozo = image(96, 136);
  for (const l of layers) if (!l.group && l.shown) paste(mozo, l.cels[0]);
  put(mozo, 566, bar - 400, 4);
  if (art.counter) for (let i = 0; i < W; i += 192) put(art.counter, i, bar, 4);
  put(art.stool, 260, bar + 90, 4);
  put(art.stool, 660, bar + 90, 4);
  put(art.stool, 1060, bar + 90, 4);
  put(art.snack, 190, bar + 28 - 120, 4);
  put(art.drink, 350, bar + 28 - 160, 4);
  put(art.bottle, 450, bar + 28 - 232, 4);
  put(art.bottle, 950, bar + 28 - 232, 4);
  put(art.drink, 1060, bar + 28 - 160, 4);
  paste(out, scene, ox, oy);
  return out;
}
