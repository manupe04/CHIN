// Dibuja cartas o dibujos sueltos en un PNG ampliado, con los mismos datos que usa el juego.
// Sirve para ver lo que se está dibujando sin abrir el navegador.
//
// Uso: node design/cartas-pixel/preview.mjs <salida.png> [--scale N] [--cols N] [--bg #rrggbb] <qué>...
//
//   oro-4            una carta: <palo>-<valor>, con palo oro, copa, espada o basto y valor 1 a 12
//   oro              las doce cartas de un palo
//   comodin          el comodín
//   back-rojo        un dorso (rojo, verde o violeta); back-rojo-37 le pone la cuenta
//   sprite:px-oro-ace un dibujo suelto por su id (ver sprites.ts), sobre fondo hueso
//   all              la baraja entera, el comodín y los dorsos
//
// --scale: píxeles de pantalla por píxel de dibujo (por defecto 6; con 1 se ve al tamaño de la mano).
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { pixel } from './cargar.mjs';

const { cardLayout, CARD_W, CARD_H } = await pixel('layout.ts');
const { cardPixels } = await pixel('compose.ts');
const { spriteById } = await pixel('sprites.ts');
const { PIP_SUITS, BACK_COLOURS, PALETTE, CLEAR } = await pixel('palette.ts');

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i < 0 ? fallback : args.splice(i, 2)[1];
};
const scale = Number(opt('--scale', 6));
const cols = Number(opt('--cols', 6));
const bg = opt('--bg', '#1d2624');
const [out, ...specs] = args;
if (!out || specs.length === 0) {
  console.error('Uso: node design/cartas-pixel/preview.mjs <salida.png> [--scale N] [--cols N] [--bg #rrggbb] <qué>...');
  process.exit(1);
}

/** Cada cosa pedida se vuelve una o más matrices de colores. */
function tiles(spec) {
  if (spec === 'all') return [...PIP_SUITS, 'comodin', ...BACK_COLOURS.map((c) => `back-${c}`), 'back-rojo-37'].flatMap(tiles);
  if (PIP_SUITS.includes(spec)) return Array.from({ length: 12 }, (_, i) => tiles(`${spec}-${i + 1}`)[0]);
  if (spec === 'comodin') return [cardPixels(cardLayout({ id: 0, v: 0, s: 'comodin' }))];
  if (spec.startsWith('sprite:')) {
    const s = spriteById(spec.slice(7));
    if (!s) throw new Error(`No existe el dibujo ${spec.slice(7)}`);
    return [s.grid.map((row) => [...row].map((k) => (k === CLEAR ? PALETTE.F : s.palette[k])))];
  }
  const [a, b, c] = spec.split('-');
  if (a === 'back' && BACK_COLOURS.includes(b)) return [cardPixels(cardLayout(null, { back: true, backColour: b, count: c === undefined ? null : Number(c) }))];
  if (PIP_SUITS.includes(a) && Number(b) >= 1 && Number(b) <= 12) return [cardPixels(cardLayout({ id: 0, v: Number(b), s: a }))];
  throw new Error(`No entiendo "${spec}"`);
}

const all = specs.flatMap(tiles);
const gap = 4;
const perRow = Math.min(cols, all.length);
const rowsOf = [];
for (let i = 0; i < all.length; i += perRow) rowsOf.push(all.slice(i, i + perRow));
const rowH = rowsOf.map((r) => Math.max(...r.map((t) => t.length)));
const colW = Array.from({ length: perRow }, (_, c) => Math.max(0, ...rowsOf.map((r) => r[c]?.[0].length ?? 0)));
const W = (colW.reduce((a, b) => a + b, 0) + gap * (perRow + 1)) * scale;
const H = (rowH.reduce((a, b) => a + b, 0) + gap * (rowsOf.length + 1)) * scale;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const img = Buffer.alloc(W * H * 3);
const fill = rgb(bg);
for (let i = 0; i < W * H; i++) img.set(fill, i * 3);

let y0 = gap;
rowsOf.forEach((row, r) => {
  let x0 = gap;
  row.forEach((tile, c) => {
    tile.forEach((line, y) =>
      line.forEach((hex, x) => {
        if (!hex) return;
        const colour = rgb(hex);
        for (let dy = 0; dy < scale; dy++)
          for (let dx = 0; dx < scale; dx++) img.set(colour, (((y0 + y) * scale + dy) * W + (x0 + x) * scale + dx) * 3);
      }),
    );
    x0 += colW[c] + gap;
  });
  y0 += rowH[r] + gap;
});

/** PNG mínimo: RGB de 8 bits, sin filtro. */
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const header = Buffer.alloc(13);
header.writeUInt32BE(W, 0);
header.writeUInt32BE(H, 4);
header.set([8, 2, 0, 0, 0], 8);
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) img.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(`${out}: ${all.length} dibujo(s), ${W} x ${H} px (${CARD_W} x ${CARD_H} por carta, escala ${scale})`);
