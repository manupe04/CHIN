// Genera design/cartas-pixel/galeria.html con los mismos dibujos que usa el juego (src/ui/pixel).
// Uso: npm run cartas
//
// Node 24 ejecuta TypeScript quitando los tipos, pero no completa la extensión de los imports
// como hace Vite. Este gancho prueba con `.ts` cuando un import relativo no la trae.
import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

registerHooks({
  resolve(spec, ctx, next) {
    try {
      return next(spec, ctx);
    } catch (err) {
      if (/^\.\.?\//.test(spec) && !/\.[a-z]+$/i.test(spec)) return next(`${spec}.ts`, ctx);
      throw err;
    }
  },
});

const src = new URL('../../src/ui/pixel/', import.meta.url);
const { SPRITES } =await import(new URL('sprites.ts', src).href);
const { toLayers } = await import(new URL('render.ts', src).href);
const { cardLayout, CARD_W, CARD_H } = await import(new URL('layout.ts', src).href);
const { BASE, SUIT_RAMPS, BACK_RAMPS, PIP_SUITS, BACK_COLOURS } = await import(new URL('palette.ts', src).href);
const { NUM_SIZES } = await import(new URL('digits.ts', src).href);

const SUIT_TITLES = { oro: 'Oros', copa: 'Copas', espada: 'Espadas', basto: 'Bastos' };
const SIZE_TITLES = ['Normal', 'Grande', 'Muy grande'];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Todas las definiciones, una sola vez: el resto de la página las usa con <use>. */
const defs = SPRITES.map(
  (s) => `<g id="${s.id}">${toLayers(s.grid, s.palette).map((l) => `<path fill="${l.fill}" d="${l.d}"/>`).join('')}</g>`,
).join('\n');

function card(c, opts, width) {
  const L = cardLayout(c, opts);
  const uses = L.parts
    .map((p) => `<use href="#${p.id}" x="${p.x}" y="${p.y}"${p.flip ? ` transform="rotate(180 ${p.x + p.w / 2} ${p.y + p.h / 2})"` : ''}/>`)
    .join('');
  const label = c && !opts.back ? (c.v ? `${c.v} ${c.s}` : 'comodín') : 'carta';
  return `<svg class="px" viewBox="0 0 ${CARD_W} ${CARD_H}" width="${width}" height="${(width * CARD_H) / CARD_W}" role="img" aria-label="${label}"><use href="#${L.base}"/>${uses}</svg>`;
}

function sprite(s, scale) {
  const w = s.grid[0].length;
  const h = s.grid.length;
  return `<figure><svg class="px" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}" aria-hidden="true"><use href="#${s.id}"/></svg><figcaption>${esc(s.name)}<code>${s.id}</code></figcaption></figure>`;
}

/** Contraste WCAG entre dos colores hex. */
function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return ((x + 0.05) / (y + 0.05)).toFixed(1);
}

const swatch = (name, hex) => `<li><span style="background:${hex}"></span>${esc(name)} <code>${hex}</code></li>`;
const pipCard = (v, s) => ({ id: 0, v, s });
const joker = { id: 0, v: 0, s: 'comodin' };
const BIG = 162;
const HAND = 80;

const sections = [];

sections.push(
  `<section><h2>Cartas numeradas</h2>${PIP_SUITS.map(
    (s) => `<h3>${SUIT_TITLES[s]}</h3><div class="row">${Array.from({ length: 12 }, (_, i) => card(pipCard(i + 1, s), { numSize: 0 }, BIG)).join('')}</div>`,
  ).join('')}</section>`,
);

sections.push(`<section><h2>Comodín</h2><div class="row">${card(joker, { numSize: 0 }, BIG)}</div></section>`);

sections.push(
  `<section><h2>Dorsos</h2><p>El juego usa el rojo. Cómo se asigna cada color a una Baraja está por decidir.</p>${BACK_COLOURS.map(
    (c) =>
      `<h3>${c[0].toUpperCase() + c.slice(1)}</h3><div class="row">${[null, 7, 40, 150]
        .map((n) => `<figure>${card(null, { numSize: 0, back: true, count: n, backColour: c }, BIG)}<figcaption>${n === null ? 'Sin cuenta' : `Quedan ${n}`}</figcaption></figure>`)
        .join('')}</div>`,
  ).join('')}</section>`,
);

sections.push(
  `<section><h2>Tamaños del número</h2><p>La opción de Personalización elige uno de estos tres. El palo y la figura ceden lugar.</p>${NUM_SIZES.map(
    (n) =>
      `<h3>${SIZE_TITLES[n]}</h3><div class="row">${[pipCard(1, 'oro'), pipCard(7, 'copa'), pipCard(9, 'espada'), pipCard(10, 'basto'), pipCard(11, 'copa'), pipCard(12, 'espada')]
        .map((c) => card(c, { numSize: n }, BIG))
        .join('')}</div>`,
  ).join('')}</section>`,
);

const groups = [
  ['palo', 'Palos', 8],
  ['palo-chico', 'Palos de las esquinas', 8],
  ['figura', 'Casco, boina y corona', 8],
  ['comodin', 'Comodín', 8],
  ['indice', 'Números de las esquinas', 8],
  ['numero', 'Números grandes', 6],
  ['cara', 'Caras con sus pausas', 4],
  ['dorso', 'Dorsos y adorno', 4],
];
sections.push(
  `<section><h2>Dibujos sueltos</h2>${groups
    .map(([g, title, scale]) => `<h3>${title}</h3><div class="row">${SPRITES.filter((s) => s.group === g).map((s) => sprite(s, scale)).join('')}</div>`)
    .join('')}</section>`,
);

const BASE_NAMES = {
  K: 'Tinta', F: 'Hueso', f: 'Filete', h: 'Brillo', y: 'Oro claro', Y: 'Oro', o: 'Oro oscuro', s: 'Acero claro', S: 'Acero', t: 'Acero oscuro',
  v: 'Paño claro', V: 'Paño', u: 'Paño oscuro', a: 'Rojo bufón', A: 'Rojo bufón oscuro', b: 'Azul bufón', B: 'Azul bufón oscuro', c: 'Verde bufón', C: 'Verde bufón oscuro',
};
const RAMP_NAMES = ['brillo', 'base', 'sombra', 'sombra profunda'];
sections.push(
  `<section><h2>Paleta</h2><p>Tinta sobre hueso: contraste ${contrast(BASE.K, BASE.F)}:1.</p><h3>Fijos</h3><ul class="pal">${Object.entries(BASE)
    .map(([k, hex]) => swatch(`${BASE_NAMES[k] ?? k} (${k})`, hex))
    .join('')}</ul>${PIP_SUITS.map((s) => `<h3>${SUIT_TITLES[s]}</h3><ul class="pal">${SUIT_RAMPS[s].map((hex, i) => swatch(`${RAMP_NAMES[i]} (${i + 1})`, hex)).join('')}</ul>`).join('')}${BACK_COLOURS.map(
    (c) => `<h3>Dorso ${c}</h3><ul class="pal">${BACK_RAMPS[c].map((hex, i) => swatch(`${['brillo', 'base', 'sombra'][i]} (${'rRq'[i]})`, hex)).join('')}</ul>`,
  ).join('')}</section>`,
);

const hand = [pipCard(1, 'oro'), pipCard(7, 'copa'), pipCard(4, 'espada'), pipCard(10, 'basto'), pipCard(11, 'oro'), pipCard(12, 'copa'), joker];
const strip = (n) => `<div class="row">${hand.map((c) => card(c, { numSize: n }, HAND)).join('')}${card(null, { numSize: 0, back: true, count: 37 }, HAND)}</div>`;
sections.push(
  `<section><h2>En la mano, a tamaño real</h2><p>Cartas de ${HAND} px de ancho, con el número normal y muy grande.</p><div class="mesa oscura">${strip(0)}${strip(2)}</div><div class="mesa clara">${strip(0)}${strip(2)}</div></section>`,
);

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cartas en pixel art</title>
<style>
  body { margin: 0; padding: 24px; background: #1d2624; color: #efe9d6; font: 15px/1.5 system-ui, sans-serif; }
  h1 { font-size: 28px; line-height: 1.2; margin: 0 0 8px; }
  h2 { font-size: 22px; line-height: 1.25; margin: 40px 0 8px; }
  h3 { font-size: 15px; font-weight: 600; margin: 20px 0 8px; color: #d9cfae; }
  p { margin: 0 0 8px; color: #c9c0a2; }
  .row { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; }
  .px { display: block; image-rendering: pixelated; shape-rendering: crispEdges; flex-shrink: 0; }
  figure { margin: 0; display: flex; flex-direction: column; gap: 6px; }
  figcaption { font-size: 13px; color: #c9c0a2; display: flex; flex-direction: column; }
  code { font: 12px/1.4 ui-monospace, monospace; color: #9e967c; }
  .pal { list-style: none; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 8px 20px; }
  .pal li { display: flex; align-items: center; gap: 8px; font-size: 13px; }
  .pal span { width: 28px; height: 28px; border: 1px solid #00000040; flex-shrink: 0; }
  .mesa { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
  .oscura { background: #143330; }
  .clara { background: #efe6cc; }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${defs}
</defs></svg>
<h1>Cartas en pixel art</h1>
<p>Generado desde <code>src/ui/pixel</code> con <code>npm run cartas</code>. Grilla de ${CARD_W} × ${CARD_H} píxeles por carta.</p>
${sections.join('\n')}
</body>
</html>
`;

const out = fileURLToPath(new URL('galeria.html', import.meta.url));
writeFileSync(out, html);
console.log(`${out} (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
