/**
 * Exports the power up art: every design/pixel/sources/powerups/*.pxo becomes a PNG at 1x in
 * src/assets/pixel/powerups/, its frames side by side, and art.json says how to play them:
 *
 *   { "<file>": { "w", "h", "ms": [how long each frame lasts], "tags": { "<tag>": [first, last] } } }
 *
 * Frames count from 0 and `last` is included. Run it after saving in Pixelorama: npm run powerups
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng, image, NORMAL, PASS_THROUGH, paste, readPxo, tokens } from './pxo.mjs';

const SOURCES = fileURLToPath(new URL('../sources/powerups', import.meta.url));
const EXPORTS = fileURLToPath(new URL('../../../src/assets/pixel/powerups', import.meta.url));

/** What an effect may last: 900 ms in the game, 200 of them for the icon that crosses the table. */
const FX_MS = 700;

/** What the game expects of a file: the sizes its canvas may have and the tags it must bring. */
function expected(name) {
  if (name === 'frame') return { sizes: ['44 x 44'], tags: ['ataque', 'defensa', 'ventaja', 'spent'] };
  if (name === 'status') return { sizes: ['44 x 44'], tags: ['ataque', 'defensa', 'ventaja'] };
  const more = { 'escudo-fx': ['block'], 'estocada-fx': ['hit'] };
  if (name.endsWith('-fx')) return { sizes: ['64 x 64', '96 x 64', '160 x 64'], tags: ['use', ...(more[name] ?? [])] };
  return { sizes: ['32 x 32'], tags: ['ready', 'pick', 'spent', 'back'] };
}

/** Flattens a project into one image with its frames side by side: `{ w, h, ms, tags, data }`, `w` is one frame. */
export function toStrip(project, name) {
  const { w, h, ms, tags } = project;
  for (const l of project.layers) {
    if (!l.shown) continue;
    const refuse = (what) => {
      throw new Error(`${name}: layer "${l.name}" uses ${what}, which the exporter does not support. Flatten it in Pixelorama.`);
    };
    if (l.type !== 0 && !l.group) refuse('a kind of layer other than pixels or a group');
    if (l.blendMode !== NORMAL && !(l.group && l.blendMode === PASS_THROUGH)) refuse('a blend mode other than normal');
    if (l.group && l.opacity !== 1) refuse('opacity on a group');
    if (l.clippingMask) refuse('a clipping mask');
    if (l.effects) refuse('layer effects');
    if (l.keyframes) refuse('keyframes');
    if (l.cels.some((c) => c?.z)) refuse('a z-index');
  }
  const sheet = image(w * ms.length, h);
  ms.forEach((_, f) => {
    const frame = image(w, h);
    for (const l of project.layers) if (l.shown && !l.group) paste(frame, l.cels[f], 0, 0, l.opacity * l.cels[f].opacity);
    for (let i = 3; i < frame.data.length; i += 4)
      if (frame.data[i] % 255)
        throw new Error(`${name}: frame ${f + 1} has half transparent pixels, first at (${((i - 3) / 4) % w}, ${Math.floor(i / 4 / w)}). Pixels are opaque or empty.`);
    paste(sheet, frame, f * w);
  });
  return { w, h, ms, tags, data: sheet.data };
}

/** What would look wrong in the game but does not stop the export. */
function warnings(name, art, palette) {
  const out = [];
  const odd = new Set();
  for (let i = 0; i < art.data.length; i += 4) {
    const hex = '#' + Buffer.from(art.data.subarray(i, i + 3)).toString('hex');
    if (art.data[i + 3] && !palette.has(hex)) odd.add(hex);
  }
  if (odd.size) out.push(`${name}: colours that are not in tokens.css: ${[...odd].join(', ')}`);
  if (name.endsWith('-fx'))
    for (const tag of ['use', 'block']) {
      if (!art.tags[tag]) continue;
      const total = art.ms.slice(art.tags[tag][0], art.tags[tag][1] + 1).reduce((sum, one) => sum + one, 0);
      if (total > FX_MS) out.push(`${name}: "${tag}" lasts ${total} ms, over the ${FX_MS} an effect has (${total + 200} of 900 with its trip)`);
    }
  if (art.tags.back && art.tags.ready) {
    const rowOf = (f, y) => Buffer.from(art.data.subarray((y * art.ms.length + f) * art.w * 4, (y * art.ms.length + f + 1) * art.w * 4));
    for (let y = 0; y < art.h; y++)
      if (!rowOf(art.tags.back[1], y).equals(rowOf(art.tags.ready[0], y))) {
        out.push(`${name}: the last frame of "back" differs from "ready", so the icon will jump`);
        break;
      }
  }
  return out;
}

/** Exports a folder into another. Checks every file first, so a mistake in one writes nothing. */
export function exportAll(from = SOURCES, to = EXPORTS) {
  const [files, art, errors, notes] = [new Map(), {}, [], []];
  const palette = new Set(Object.values(tokens()));
  for (const file of readdirSync(from).filter((f) => f.endsWith('.pxo')).sort()) {
    const name = basename(file, '.pxo');
    try {
      const strip = toStrip(readPxo(join(from, file)), name);
      const { w, h, ms, tags, data } = strip;
      const want = expected(name);
      if (!want.sizes.includes(`${w} x ${h}`)) errors.push(`${name}: the canvas is ${w} x ${h}, not ${want.sizes.join(' or ')}`);
      const missing = want.tags.filter((t) => !tags[t]);
      if (missing.length) errors.push(`${name}: missing tags: ${missing.join(', ')}`);
      const { use, hit } = tags;
      if (use && hit && (hit[0] < use[0] || hit[1] > use[1])) errors.push(`${name}: the tag "hit" is outside "use"`);
      notes.push(...warnings(name, strip, palette));
      art[name] = { w, h, ms, tags };
      files.set(`${name}.png`, encodePng({ w: w * ms.length, h, data }));
    } catch (error) {
      errors.push(error.message.startsWith(name) ? error.message : `${name}: ${error.message}`);
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  const lines = Object.entries(art).map(([name, a]) => `  ${JSON.stringify(name)}: ${JSON.stringify(a)}`);
  files.set('art.json', Buffer.from(`{\n${lines.join(',\n')}\n}\n`));
  const written = [...files].filter(([file, bytes]) => {
    const path = join(to, file);
    if (existsSync(path) && readFileSync(path).equals(bytes)) return false;
    writeFileSync(path, bytes);
    return true;
  });
  return { written: written.map(([file]) => file), warnings: notes, count: Object.keys(art).length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const { written, warnings: notes, count } = exportAll();
    notes.forEach((note) => console.warn(`warning: ${note}`));
    console.log(written.length ? `Wrote ${written.join(', ')}` : `Nothing to write: ${count} drawings are up to date`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
