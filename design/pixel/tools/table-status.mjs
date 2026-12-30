/**
 * Draws the first version of two pieces of the table as Pixelorama projects:
 *
 *   sources/powerups/status.pxo   the ring around a power up that is acting, which empties as its time runs out
 *   sources/table/chin-edge.pxo     the light on the edges of the table during a Chin, in three colours
 *
 * From then on the .pxo files are the source: change them in Pixelorama and export them (see DESIGN.md). Running this
 * again overwrites them, so it asks for --force when they exist.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { image, tokens, writePxo } from './pxo.mjs';

const T = tokens();
const rgb = (name) => [1, 3, 5].map((i) => parseInt(T[name].slice(i, i + 2), 16));
const dot = (img, x, y, name) => img.data.set([...rgb(name), 255], (y * img.w + x) * 4);

/* The ring: 44 x 44 like the frame of a power up. Ink outside, four pixels of ring, ink, and a dark plate. */
const SIDE = 44;
const STEPS = 20;
const KINDS = {
  defensa: { hi: 'blue-100', mid: 'blue-300', lo: 'blue-500' },
  ventaja: { hi: 'gold-100', mid: 'gold-500', lo: 'gold-600' },
  ataque: { hi: 'red-100', mid: 'red-500', lo: 'red-700' },
};
/** How far in from the edge, with the corners cut in two steps; negative is outside. */
function depth(x, y) {
  const [a, b] = [Math.min(x, SIDE - 1 - x), Math.min(y, SIDE - 1 - y)];
  return Math.min(a, b, a + b - 3);
}
/** Where along the ring, from 0 to 1, clockwise from the middle of the top. */
function around(x, y) {
  const [dx, dy] = [x - (SIDE - 1) / 2, y - (SIDE - 1) / 2];
  const r = Math.max(Math.abs(dx), Math.abs(dy));
  const at = -dy === r ? (dx + r) / 8 / r : dx === r ? 0.25 + (dy + r) / 8 / r : dy === r ? 0.5 + (r - dx) / 8 / r : 0.75 + (r - dy) / 8 / r;
  return (at - 0.125 + 1) % 1;
}
function plate() {
  const out = image(SIDE, SIDE);
  for (let y = 0; y < SIDE; y++)
    for (let x = 0; x < SIDE; x++) {
      const d = depth(x, y);
      if (d < 0) continue;
      dot(out, x, y, d === 0 || d === 5 ? 'ink-0' : d < 5 ? 'wall-900' : 'slate-900');
    }
  return out;
}
/** The lit part with `left` of STEPS still to go: it goes out clockwise, from the middle of the top. */
function ring(left, { hi, mid, lo }) {
  const out = image(SIDE, SIDE);
  for (let y = 0; y < SIDE; y++)
    for (let x = 0; x < SIDE; x++) {
      const d = depth(x, y);
      if (d < 1 || d > 4 || around(x, y) < 1 - left / STEPS) continue;
      dot(out, x, y, d === 1 ? hi : d === 4 ? lo : mid);
    }
  return out;
}
const status = () => {
  const frames = [ring(STEPS, KINDS.defensa)];
  const tags = { defensa: [0, 0] };
  for (const kind of ['ventaja', 'ataque']) {
    tags[kind] = [frames.length, frames.length + STEPS];
    for (let left = STEPS; left >= 0; left--) frames.push(ring(left, KINDS[kind]));
  }
  const base = plate();
  return {
    w: SIDE,
    h: SIDE,
    ms: frames.map(() => 100),
    tags,
    layers: [
      { name: 'plate', cels: frames.map(() => base) },
      { name: 'ring', cels: frames },
    ],
  };
};

/* The light: 72 x 72, cut in slices of 24. It thins out toward the table in an ordered dither, tiles every 24. */
const EDGE = 72;
const SLICE = 24;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const LIGHTS = {
  bad: ['red-500', 'red-700', 'red-900'],
  good: ['gold-500', 'gold-600', 'gold-700'],
  saved: ['blue-300', 'blue-500', 'blue-900'],
};
function light([hi, mid, lo]) {
  const out = image(EDGE, EDGE);
  for (let y = 0; y < EDGE; y++)
    for (let x = 0; x < EDGE; x++) {
      // Two by two, so that it reads as pixels and not as noise.
      const [u, v] = [x >> 1, y >> 1];
      const d = Math.min(u, v, EDGE / 2 - 1 - u, EDGE / 2 - 1 - v);
      if (d >= SLICE / 2) continue;
      const cover = d < 2 ? 1 : 1 - (d - 1) / (SLICE / 2 - 1);
      if ((BAYER[(v % 4) * 4 + (u % 4)] + 0.5) / 16 > cover) continue;
      dot(out, x, y, d < 1 ? hi : d < 4 ? mid : lo);
    }
  return out;
}
const edge = () => ({
  w: EDGE,
  h: EDGE,
  ms: Object.keys(LIGHTS).map(() => 100),
  tags: Object.fromEntries(Object.keys(LIGHTS).map((name, i) => [name, [i, i]])),
  layers: [{ name: 'light', cels: Object.values(LIGHTS).map(light) }],
});

const files = { 'powerups/status.pxo': status, 'table/chin-edge.pxo': edge };
for (const [file, draw] of Object.entries(files)) {
  const path = fileURLToPath(new URL(`../sources/${file}`, import.meta.url));
  if (existsSync(path) && !process.argv.includes('--force')) console.log(`Kept ${file}: --force overwrites it`);
  else {
    writePxo(path, draw());
    console.log(`Drew ${file}`);
  }
}
