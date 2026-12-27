// Pasa las cartas de Pixelorama al juego: lee pixelorama/*.pxo y escribe src/ui/pixel/deck.ts.
//
// Uso: npm run cartas:importar
//
// Los .pxo son la fuente de los dibujos; deck.ts es generado y no se edita a mano.
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { pixel } from './cargar.mjs';

const { PALETTE, PIP_SUITS, BACK_COLOURS, CLEAR } = await pixel('palette.ts');
const { CARD_W, CARD_H, INDEX } = await pixel('fields.ts');

const fail = (msg) => {
  console.error(`No se importó nada. ${msg}`);
  process.exit(1);
};

/** Los archivos de un zip, por nombre. */
function unzip(buf) {
  const end = buf.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  const files = new Map();
  let p = buf.readUInt32LE(end + 16);
  for (let n = buf.readUInt16LE(end + 10); n > 0; n--) {
    const [nameLen, extraLen, commentLen] = [28, 30, 32].map((o) => buf.readUInt16LE(p + o));
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const local = buf.readUInt32LE(p + 42);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + buf.readUInt32LE(p + 20));
    files.set(name, buf.readUInt16LE(p + 10) === 8 ? inflateRawSync(data) : data);
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

const pair = (text) => text.match(/-?\d+/g).slice(-2).map(Number);

/**
 * Un proyecto de Pixelorama: por cada cuadro, sus capas visibles como matrices de colores.
 * Una capa oculta no se importa, así que sirve para guardar pruebas o referencias.
 */
function readProject(name, w, h, frameCount) {
  const files = unzip(readFileSync(new URL(`pixelorama/${name}.pxo`, import.meta.url)));
  const data = JSON.parse(files.get('data.json').toString('utf8'));
  if (data.size_x !== w || data.size_y !== h) fail(`${name}.pxo mide ${data.size_x} x ${data.size_y} y tiene que medir ${w} x ${h}.`);
  if (data.frames.length !== frameCount) fail(`${name}.pxo tiene ${data.frames.length} cuadros y tienen que ser ${frameCount}.`);
  return data.frames.map((frame, f) =>
    data.layers.flatMap((layer, l) => {
      if (layer.type !== 0 || !layer.visible) return [];
      const grid = Array.from({ length: h }, () => Array(w).fill(null));
      const cel = frame.cels[l];
      const raw = files.get(`image_data/frames/${f + 1}/layer_${l + 1}`);
      // Desde la versión 1.2 el dibujo se guarda recortado, con su tamaño y su corrimiento.
      const [iw, ih] = cel.image_size ? pair(cel.image_size) : [w, h];
      const [ox, oy] = cel.offset ? pair(cel.offset) : [0, 0];
      for (let y = 0; raw && y < ih; y++)
        for (let x = 0; x < iw; x++) {
          const [r, g, b, a] = raw.subarray((y * iw + x) * 4);
          if (!a) continue;
          const [px, py] = [x + ox, y + oy];
          if (a !== 255) fail(`${name}.pxo, cuadro ${f + 1}, capa ${layer.name}: el píxel ${px},${py} es semitransparente.`);
          if (grid[py]?.[px] !== undefined) grid[py][px] = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
        }
      return [{ name: layer.name, grid }];
    }),
  );
}

// Colores: los de la paleta conservan su llave y cada color nuevo recibe una libre.
const keys = new Map(Object.entries(PALETTE).map(([k, hex]) => [hex, k]));
const free = [...'0123456789DHJPQRTUXZdjpqrxz'].filter((k) => !PALETTE[k]);
const extra = {};
function keyOf(hex) {
  if (!keys.has(hex)) {
    const k = free.shift();
    if (!k) fail(`Hay demasiados colores fuera de la paleta. El último es ${hex}.`);
    keys.set(hex, k);
    extra[k] = hex;
  }
  return keys.get(hex);
}
const toGrid = (g) => g.map((row) => row.map((hex) => (hex ? keyOf(hex) : CLEAR)).join(''));

/** Una capa sobre otra, en orden. */
const flatten = (layers) => layers.reduce((out, { grid }) => out.map((row, y) => row.map((hex, x) => grid[y][x] ?? hex)), Array.from({ length: CARD_H }, () => Array(CARD_W).fill(null)));

/** Recorta un dibujo a los píxeles de `cells` y dice en qué lugar de la carta va. */
function crop(grid, cells) {
  const xs = cells.map(([x]) => x);
  const ys = cells.map(([, y]) => y);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const art = Array.from({ length: Math.max(...ys) - y0 + 1 }, () => Array(Math.max(...xs) - x0 + 1).fill(CLEAR));
  for (const [x, y] of cells) art[y - y0][x - x0] = grid[y][x];
  return { x: x0, y: y0, art: art.map((r) => r.join('')) };
}

const painted = (grid) => grid.flatMap((row, y) => [...row].flatMap((k, x) => (k === CLEAR ? [] : [[x, y]])));

/** Separa un dibujo en las piezas que no se tocan entre sí. */
function pieces(grid) {
  const left = new Set(painted(grid).map(String));
  const out = [];
  for (const first of [...left]) {
    if (!left.delete(first)) continue;
    const cells = [first.split(',').map(Number)];
    for (let i = 0; i < cells.length; i++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const next = [cells[i][0] + dx, cells[i][1] + dy];
          if (left.delete(String(next))) cells.push(next);
        }
    out.push(crop(grid, cells));
  }
  return out;
}

const sprites = {};
const cards = {};
const NUMBER = 'Numero';
const FACE = 'Cara';

/** La cara es una sola por palo: si se retoca, hay que copiarla a todos los cuadros. */
function takeFace(name, frames) {
  const faces = frames.map((layers) => layers.find((l) => l.name === FACE) ?? fail(`${name}.pxo no tiene la capa ${FACE} visible.`));
  const grids = faces.map((l) => toGrid(l.grid));
  const odd = grids.findIndex((g) => g.join() !== grids[0].join());
  if (odd > 0) fail(`${name}.pxo: la capa ${FACE} del cuadro ${odd + 1} es distinta de la del cuadro 1.`);
  sprites[`px-frame-${name}`] = grids[0];
}
const drawing = (name, layers, f) => {
  const g = toGrid(flatten(layers.filter((l) => l.name !== FACE && l.name !== NUMBER)));
  if (!painted(g).length) fail(`${name}.pxo: el cuadro ${f + 1} no tiene dibujo.`);
  return g;
};

for (const suit of PIP_SUITS) {
  const frames = readProject(suit, CARD_W, CARD_H, 12);
  takeFace(suit, frames);
  const ids = new Map();
  frames.forEach((layers, f) => {
    const v = f + 1;
    const grid = drawing(suit, layers, f);
    if (v === 1 || v >= 10) {
      const id = v === 1 ? `px-${suit}-ace` : `px-fig-${v}-${suit}`;
      const { x, y, art } = crop(grid, painted(grid));
      sprites[id] = art;
      cards[`${suit}-${v}`] = [{ id, x, y }];
      return;
    }
    // Las piezas iguales se guardan una sola vez, aunque estén en cartas distintas.
    cards[`${suit}-${v}`] = pieces(grid).map(({ x, y, art }) => {
      const look = art.join('/');
      if (!ids.has(look)) {
        ids.set(look, `px-${suit}-pip-${ids.size + 1}`);
        sprites[ids.get(look)] = art;
      }
      return { id: ids.get(look), x, y };
    });
  });
}

{
  const frames = readProject('comodin', CARD_W, CARD_H, 1);
  takeFace('comodin', frames);
  const grid = drawing('comodin', frames[0], 0);
  const { x, y, art } = crop(grid, painted(grid));
  sprites['px-comodin'] = art;
  cards.comodin = [{ id: 'px-comodin', x, y }];
}

readProject('dorsos', CARD_W, CARD_H, BACK_COLOURS.length).forEach((layers, f) => {
  const ornament = layers.find((l) => l.name === 'Adorno');
  if (!ornament) fail('dorsos.pxo no tiene la capa Adorno visible.');
  sprites[`px-back-${BACK_COLOURS[f]}`] = toGrid(flatten(layers.filter((l) => l !== ornament)));
  const grid = toGrid(ornament.grid);
  const { x, y, art } = crop(grid, painted(grid));
  sprites[`px-ornament-${BACK_COLOURS[f]}`] = art;
  cards[`back-${BACK_COLOURS[f]}`] = [{ id: `px-ornament-${BACK_COLOURS[f]}`, x, y }];
});

readProject('numeros', INDEX.maxW, INDEX.h, 10).forEach((layers, d) => {
  const grid = toGrid(layers[0].grid);
  const width = Math.max(...painted(grid).map(([x]) => x)) + 1;
  sprites[`px-di-${d}`] = grid.map((row) => row.slice(0, width));
});

const grids = Object.entries(sprites).map(([id, g]) => `  '${id}': [\n${g.map((r) => `    '${r}',\n`).join('')}  ],\n`);
const places = Object.entries(cards).map(([id, ps]) => `  '${id}': [${ps.map((p) => `{ id: '${p.id}', x: ${p.x}, y: ${p.y} }`).join(', ')}],\n`);
writeFileSync(
  fileURLToPath(new URL('../../src/ui/pixel/deck.ts', import.meta.url)),
  `// Generado por \`npm run cartas:importar\` desde design/cartas-pixel/pixelorama/*.pxo. No editar a mano.
import type { Grid, PiecePlacement } from './types';

/** Colores que usan los dibujos y no están en \`PALETTE\`. */
export const EXTRA_COLOURS: Record<string, string> = ${JSON.stringify(extra)};

/** Todos los dibujos, por id. */
export const GRIDS: Record<string, Grid> = {
${grids.join('')}};

/** Qué dibujos lleva cada carta y dónde va la esquina de arriba a la izquierda de cada uno. */
export const CARDS: Record<string, PiecePlacement[]> = {
${places.join('')}};
`,
);
const news = Object.values(extra);
console.log(`src/ui/pixel/deck.ts: ${Object.keys(cards).length} cartas, ${Object.keys(sprites).length} dibujos.${news.length ? ` Colores fuera de la paleta: ${news.join(', ')}.` : ''}`);
