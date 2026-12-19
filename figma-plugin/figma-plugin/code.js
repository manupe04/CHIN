// CHIN Grand Hotel · arma el sistema de diseño completo en el archivo de Figma abierto.
// Se corre como plugin de desarrollo: Plugins > Development > Import plugin from manifest…
// Todo sale de src/ (app.css, Sprites.svelte, Card.svelte, Btn.svelte, PowerIcon.svelte, App.svelte y Table.svelte).
// Medidas de escritorio: la pantalla es una grilla de 160 x 90 unidades; a 1440 px de ancho, 1 unidad = 9 px.

const U = 9;

figma.showUI(__html__, { width: 360, height: 330 });

const say = (t) => figma.ui.postMessage({ log: t });

// ---------------------------------------------------------------- colores

const hex = (h) => {
  const n = parseInt(h.replace('#', ''), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
};
const solid = (h, opacity = 1) => ({ type: 'SOLID', color: hex(h), opacity });
// Degradé vertical, de arriba hacia abajo. stops: [[posición, '#hex'], …]
const vgrad = (stops) => ({
  type: 'GRADIENT_LINEAR',
  gradientTransform: [
    [0, 1, 0],
    [-1, 0, 1],
  ],
  gradientStops: stops.map(([position, h]) => ({ position, color: Object.assign(hex(h), { a: 1 }) })),
});
const rgrad = (stops) => ({
  type: 'GRADIENT_RADIAL',
  gradientTransform: [
    [1, 0, 0],
    [0, 1, 0],
  ],
  gradientStops: stops.map(([position, h]) => ({ position, color: Object.assign(hex(h), { a: 1 }) })),
});

const PALETTE = [
  // [grupo, nombre, hex, variable css, uso]
  ['Base', 'Oro', '#f3d88c', '--gold', 'Bordes, textos dorados, acentos'],
  ['Base', 'Oro fuerte', '#d9a441', '', 'Palos, filetes de las cartas'],
  ['Base', 'Oro apagado', '#aa9762', '--gold-dim', 'Bordes secundarios, etiquetas'],
  ['Base', 'Crema', '#f5ffd4', '--cream', 'Nombres, foco'],
  ['Base', 'Texto', '#efe9d6', '', 'Texto corrido'],
  ['Base', 'Tinta', '#2d2a23', '--ink', 'Fondo de placas y botón Chin'],
  ['Base', 'Paño', '#143330', '', 'Mesa'],
  ['Base', 'Paño claro', '#1e4b47', '', 'Centro de la luz de la mesa'],
  ['Base', 'Paño oscuro', '#0c211f', '', 'Fondo de la página'],
  ['Base', 'Verde · yo', '#5fb77a', '--green', 'Lo tuyo'],
  ['Base', 'Rojo · rival', '#c7505c', '--red', 'Lo del rival'],
  ['Carta', 'Fondo', '#26241d', '', 'Fondo de la carta'],
  ['Carta', 'Luz', '#3a372c', '', 'Centro del degradé de la carta'],
  ['Carta', 'Sombra', '#211f19', '', 'Borde del degradé de la carta'],
  ['Carta', 'Filete', '#b9966e', '', 'Filete interior'],
  ['Carta', 'Línea', '#4f4737', '', 'Guarda y dibujo del reverso'],
  ['Panel', 'Luz', '#302e25', '', 'Centro del panel'],
  ['Panel', 'Fondo', '#27261e', '', 'Borde del panel'],
  ['Panel', 'Campo', '#1d1b16', '', 'Fondo de campos de texto'],
  ['Botón', 'Alto', '#916b32', '', 'Degradé del botón, arriba'],
  ['Botón', 'Medio', '#705327', '', 'Degradé del botón, medio'],
  ['Botón', 'Bajo', '#2b200f', '', 'Degradé del botón, abajo'],
  ['Botón', 'Borde bajo', '#c2ad70', '', 'Degradé del borde, abajo'],
  ['Palos', 'Vino', '#a8324e', '', 'Copa, escudo, espejismo'],
  ['Palos', 'Vino verde', '#2f7d57', '', 'Copa verde'],
  ['Palos', 'Vino azul', '#2f6f8f', '', 'Copa azul'],
  ['Palos', 'Hoja', '#a9cfe0', '', 'Espada'],
  ['Palos', 'Hoja sombra', '#86b3c8', '', 'Espada, cara en sombra'],
  ['Palos', 'Basto', '#2c6b3f', '', 'Basto'],
  ['Palos', 'Basto línea', '#63b877', '', 'Basto, borde'],
  ['Palos', 'Basto rojo', '#7a2f4a', '', 'Basto rojo'],
  ['Palos', 'Basto rojo línea', '#c9668a', '', 'Basto rojo, borde'],
  ['Palos', 'Ámbar', '#e3b45a', '', 'Power ups'],
  ['Palos', 'Madera', '#7a5a2c', '', 'Empuñaduras'],
];

// ---------------------------------------------------------------- dibujos (copiados de Sprites.svelte y PowerIcon.svelte)

const svg48 = (body, w = 48, h = 48) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

const copa = (wine) => `<path d="M10 5H38L43 19Q43 31 24 33Q5 31 5 19Z" fill="#d9a441"/>
<path d="M6.5 16H41.8L43 19Q43 31 24 33Q5 31 5 19Z" fill="${wine}"/>
<path d="M10 5L24 16L38 5M5 19L24 16L43 19M24 16L17 32M24 16L33 31" fill="none" stroke="#f3d88c" stroke-width="1" opacity="0.8"/>
<path d="M10 5H38L43 19Q43 31 24 33Q5 31 5 19Z" fill="none" stroke="#f3d88c" stroke-width="1.6"/>
<path d="M21 33H27L28 40H36L38 45H10L12 40H20Z" fill="#d9a441" stroke="#f3d88c" stroke-width="1.2"/>`;
const basto = (fill, line) => `<path d="M24 2C34 7 37 20 31 33L28 46H20L17 33C11 20 14 7 24 2Z" fill="${fill}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M24 9V40M24 16L29 12M24 23L19 19M24 30L29 26" fill="none" stroke="${line}" stroke-width="1.2" opacity="0.8"/>`;

const SUITS = {
  Oro: svg48(`<polygon points="16,3 32,3 45,16 45,32 32,45 16,45 3,32 3,16" fill="#d9a441" stroke="#f3d88c" stroke-width="1.6"/>
<polygon points="17.5,7 30.5,7 41,17.5 41,30.5 30.5,41 17.5,41 7,30.5 7,17.5" fill="#e6bd6c"/>
<polygon points="17.5,7 30.5,7 41,17.5 13,39 7,30.5 7,17.5" fill="#f1d391" opacity="0.75"/>`),
  Copa: svg48(copa('#a8324e')),
  'Copa verde': svg48(copa('#2f7d57')),
  'Copa azul': svg48(copa('#2f6f8f')),
  Espada: svg48(`<polygon points="24,1 28.5,8 28.5,30 19.5,30 19.5,8" fill="#a9cfe0"/>
<polygon points="24,1 28.5,8 28.5,30 24,30" fill="#86b3c8"/>
<rect x="13" y="29.5" width="22" height="4.5" rx="2" fill="#5a4320"/>
<polygon points="24,27.5 28,31.8 24,36 20,31.8" fill="#e3b45a"/>
<rect x="21.3" y="34" width="5.4" height="9" fill="#7a5a2c"/>
<circle cx="24" cy="44.5" r="3" fill="#e3b45a"/>`),
  Basto: svg48(basto('#2c6b3f', '#63b877')),
  'Basto rojo': svg48(basto('#7a2f4a', '#c9668a')),
  Comodín: svg48(`<polygon points="24,1 29,15 43,10 34,22 47,24 34,26 43,38 29,33 24,47 19,33 5,38 14,26 1,24 14,22 5,10 19,15" fill="#d9a441" stroke="#f3d88c" stroke-width="1.2"/>
<polygon points="24,12 34,24 24,36 14,24" fill="#a8324e"/>
<polygon points="24,12 34,24 24,36" fill="#2f7d57"/>
<polygon points="24,12 34,24 24,36 14,24" fill="none" stroke="#f3d88c" stroke-width="1.2"/>`),
  Corona: svg48(
    `<path d="M4 22L2 5L14 13L24 2L34 13L46 5L44 22Z" fill="#d9a441" stroke="#f3d88c" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M2 5L14 22M14 13L24 22L34 13M46 5L34 22M24 2V22" fill="none" stroke="#f3d88c" stroke-width="0.8" opacity="0.7"/>`,
    48,
    24,
  ),
};

const FRAME_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="250" viewBox="0 0 180 250">
<defs><radialGradient id="g-card" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stop-color="#3a372c"/><stop offset="1" stop-color="#211f19"/></radialGradient></defs>
<rect x="1" y="1" width="178" height="248" rx="11" fill="url(#g-card)"/>
<rect x="8" y="8" width="164" height="234" rx="5" fill="none" stroke="#b9966e" stroke-width="2.6"/>
<path d="M18 18H66L74 26H106L114 18H162V232H114L106 224H74L66 232H18Z" fill="none" stroke="#4f4737" stroke-width="2"/></svg>`;

const BACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="250" viewBox="0 0 180 250">
<g fill="none" stroke="#4f4737" stroke-width="2"><path d="M90 34L150 125L90 216L30 125Z"/><path d="M90 62L132 125L90 188L48 125Z"/>
<path d="M18 18L48 62M162 18L132 62M18 232L48 188M162 232L132 188"/></g>
<circle cx="90" cy="125" r="34" fill="#26241d" stroke="#b9966e" stroke-width="2.6"/>
<circle cx="90" cy="125" r="28" fill="none" stroke="#4f4737" stroke-width="1.6"/></svg>`;

const svg180 = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="250" viewBox="0 0 180 250">${body}</svg>`;
const FILETES = svg180(`<path d="M30 194H56M124 194H150" stroke="#d9a441" stroke-width="2.4" stroke-linecap="round" fill="none"/>`);
const MARCA_SOTA = svg180(`<path d="M90 33L98 41L90 49L82 41Z" fill="#d9a441" stroke="#f3d88c" stroke-width="1.2"/>`);
const MARCA_CABALLO = svg180(
  `<path d="M80 34L87 41L80 48L73 41ZM100 34L107 41L100 48L93 41Z" fill="#d9a441" stroke="#f3d88c" stroke-width="1.2"/>`,
);
const PIE_COMODIN = svg180(
  `<path d="M58 206H122" stroke="#d9a441" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M90 198L98 206L90 214L82 206Z" fill="#f3d88c"/>`,
);

const POWERS = [
  ['estocada', 'Estocada', 'El rival recibe un montón central', `<polygon points="24,6 27.5,12 27.5,29 20.5,29 20.5,12" fill="#a9cfe0"/><polygon points="24,6 27.5,12 27.5,29 24,29" fill="#86b3c8"/><rect x="16" y="28.5" width="16" height="3.6" rx="1.6" fill="#d9a441"/><rect x="22" y="32" width="4" height="7" fill="#7a5a2c"/><polygon points="24,38 26.6,41 24,44 21.4,41" fill="#d9a441"/>`],
  ['escudo', 'Escudo del Conserje', 'Anula el próximo montón que recibas', `<path d="M24 8L37 12V23C37 32 31 38 24 41C17 38 11 32 11 23V12Z" fill="#a8324e" stroke="#e3b45a" stroke-width="1.8"/><path d="M19 17H29L27.5 23Q24 26 20.5 23ZM24 25.5V31M20.5 31.5H27.5" fill="none" stroke="#f3d88c" stroke-width="1.6"/>`],
  ['ojo', 'Ojo del Croupier', 'Revela cuándo los montones coinciden', `<path d="M6 24Q24 8 42 24Q24 40 6 24Z" fill="none" stroke="#e3b45a" stroke-width="2.4"/><circle cx="24" cy="24" r="6.5" fill="#e3b45a"/><circle cx="24" cy="24" r="2.6" fill="#2d2a23"/>`],
  ['cerrojo', 'Cerrojo', 'El rival no puede colocar cartas (3s)', `<path d="M17 22V17A7 7 0 0 1 31 17V22" fill="none" stroke="#e3b45a" stroke-width="3"/><rect x="13" y="21.5" width="22" height="17" rx="2.5" fill="#4c8a58" stroke="#e3b45a" stroke-width="1.6"/><circle cx="24" cy="28.5" r="2.4" fill="#f3d88c"/><rect x="23" y="29" width="2" height="5" fill="#f3d88c"/>`],
  ['servicio', 'Servicio Express', 'Repone tus 4 cartas al instante', `<path d="M10 32A14 13 0 0 1 38 32Z" fill="#e3b45a"/><path d="M14 30A10 9.5 0 0 1 24 21" fill="none" stroke="#f6e3ad" stroke-width="1.6"/><rect x="8" y="32" width="32" height="3.6" rx="1.4" fill="#f3d88c"/><circle cx="24" cy="16.5" r="2.4" fill="#e3b45a"/>`],
  ['niebla', 'Niebla del Lobby', 'Oculta las 4 cartas del rival (3s)', `<path d="M15 27A7 7 0 0 1 17 13.5A9 9 0 0 1 34 16A5.6 5.6 0 0 1 34 27Z" fill="#a9c6e0"/><path d="M11 32H33M15 37H37" stroke="#cfdcea" stroke-width="2.6" stroke-linecap="round" fill="none"/>`],
  ['espejismo', 'Espejismo', 'Finge una coincidencia y tienta al rival a un Chin', `<path d="M7 18Q15 15 24 20Q33 15 41 18Q41 33 32 33Q27 33 24 28Q21 33 16 33Q7 33 7 18Z" fill="#a8324e" stroke="#e3b45a" stroke-width="1.8"/><path d="M12 22Q16 20 20 23Q16 26 12 22ZM36 22Q32 20 28 23Q32 26 36 22Z" fill="#2d2a23"/>`],
  ['barajar', 'Barajar', 'Mezcla el orden de las 4 cartas del rival', `<path d="M8 16H14Q20 16 24 24Q28 32 34 32H38M8 32H14Q18 32 20.5 28.5M27.5 19.5Q30 16 34 16H38" fill="none" stroke="#4c8a58" stroke-width="3.2"/><path d="M36 11L42 16L36 21ZM36 27L42 32L36 37Z" fill="#e3b45a"/>`],
];

const STAR = 'M12 2l3 7 7.5.6-5.7 4.9 1.8 7.3L12 17.8 5.4 21.8l1.8-7.3L1.5 9.6 9 9z';

// El botón (Btn.svelte) se estira sin deformar el trazo: escalamos las coordenadas a mano.
const BTN_W = 388.148;
const BTN_H = 83.5;
const BTN_PATHS = [
  ['M351.293 2H37.5284V13L3.11928 41.5L37.5284 70.5V81.5H351.293V71L385.119 41.5L351.293 11.5V2Z', 'fill', 3],
  ['M363 7.5H25V75.5H363V7.5Z', 'fill', 2],
  ['M21 41.5L12 34L3.5 41.5L12 49Z M384.5 41.5L376 34L367 41.5L376 49Z', 'gem', 1.5],
];
function scalePath(d, sx, sy) {
  const out = [];
  const re = /([MLHVZ])|(-?\d*\.?\d+)/g;
  let cmd = '';
  let i = 0; // posición dentro del par x,y
  let m;
  while ((m = re.exec(d))) {
    if (m[1]) {
      cmd = m[1];
      i = 0;
      out.push(cmd);
      continue;
    }
    const n = parseFloat(m[2]);
    let v;
    if (cmd === 'H') v = n * sx;
    else if (cmd === 'V') v = n * sy;
    else v = i % 2 === 0 ? n * sx : n * sy;
    i++;
    out.push(String(+v.toFixed(3)));
  }
  return out.join(' ');
}

// ---------------------------------------------------------------- utilidades de Figma

let FONT = {};
async function loadFonts() {
  const all = await figma.listAvailableFontsAsync();
  const norm = (s) => s.toLowerCase().replace(/\s+/g, '');
  const find = (family, style) => {
    const f = all.find((x) => x.fontName.family === family && norm(x.fontName.style) === norm(style));
    return f ? f.fontName : null;
  };
  const fallback = { family: 'Inter', style: 'Regular' };
  FONT = {
    display: find('Limelight', 'Regular') || fallback,
    text: find('Josefin Sans', 'Regular') || fallback,
    semi: find('Josefin Sans', 'SemiBold') || find('Josefin Sans', 'Semi Bold') || fallback,
    bold: find('Josefin Sans', 'Bold') || { family: 'Inter', style: 'Bold' },
  };
  for (const f of Object.values(FONT)) await figma.loadFontAsync(f);
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
  return FONT.display.family === 'Limelight' && FONT.text.family === 'Josefin Sans';
}

function autoLayout(dir, props) {
  const f = figma.createFrame();
  f.layoutMode = dir;
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'AUTO';
  f.fills = [];
  f.clipsContent = false;
  if (props) {
    if (props.name) f.name = props.name;
    if (props.itemSpacing !== undefined) f.itemSpacing = props.itemSpacing;
  }
  return f;
}

function text(chars, opts = {}) {
  const t = figma.createText();
  t.fontName = opts.font || FONT.text;
  t.characters = chars;
  t.fontSize = opts.size || 16;
  if (opts.ls !== undefined) t.letterSpacing = { unit: 'PERCENT', value: opts.ls };
  if (opts.upper) t.textCase = 'UPPER';
  t.fills = [opts.fill || solid('#efe9d6')];
  if (opts.width) {
    t.resize(opts.width, t.height);
    t.textAutoResize = 'HEIGHT';
  }
  if (opts.align) t.textAlignHorizontal = opts.align;
  if (opts.name) t.name = opts.name;
  return t;
}

// Importa un SVG y devuelve el marco que crea Figma, sin fondo.
function fromSvg(svg, name) {
  const f = figma.createNodeFromSvg(svg);
  f.fills = [];
  f.clipsContent = false;
  if (name) f.name = name;
  return f;
}
// Mueve el contenido de un SVG importado adentro de otro nodo, en las mismas coordenadas.
function inline(svg, parent, name) {
  const f = fromSvg(svg);
  const kids = [...f.children];
  for (const k of kids) {
    parent.appendChild(k);
    if (name) k.name = name;
  }
  f.remove();
  return kids;
}
function component(svg, name, description) {
  const c = figma.createComponentFromNode(fromSvg(svg));
  c.name = name;
  if (description) c.description = description;
  return c;
}
function scaleChildren(node) {
  for (const k of node.children) if ('constraints' in k) k.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
}

// Ubica el renglón de un número para que la base de las cifras caiga en `baseline` (como el <text y=…> del SVG).
function sitOnBaseline(t, parent, baseline) {
  t.y = baseline - t.fontSize * 0.78;
  const rb = t.absoluteRenderBounds;
  if (rb) {
    const bottom = rb.y + rb.height - parent.absoluteTransform[1][2];
    t.y += baseline - bottom;
  }
}

// Una sección con título, en la página actual, apilada debajo de lo anterior.
let cursorY = 0;
function section(title, note, width = 2200) {
  const s = autoLayout('VERTICAL', { name: title, itemSpacing: 28 });
  s.paddingLeft = s.paddingRight = s.paddingTop = s.paddingBottom = 64;
  s.fills = [solid('#0f2a28')];
  s.cornerRadius = 12;
  s.resize(width, 100);
  s.counterAxisSizingMode = 'FIXED';
  s.primaryAxisSizingMode = 'AUTO';
  s.x = 0;
  s.y = cursorY;
  s.appendChild(text(title.toUpperCase(), { font: FONT.display, size: 44, ls: 10, fill: solid('#f3d88c') }));
  if (note) s.appendChild(text(note, { size: 22, width: width - 128, fill: solid('#efe9d6', 0.85) }));
  return s;
}
function close(s) {
  cursorY = s.y + s.height + 120;
}
function row(gap = 32, wrap = true) {
  const r = autoLayout('HORIZONTAL', { name: 'Fila', itemSpacing: gap });
  r.fills = [];
  void wrap;
  return r;
}
function fillWidth(child) {
  child.layoutSizingHorizontal = 'FILL';
  if (child.type === 'FRAME' && child.layoutMode === 'HORIZONTAL') {
    child.layoutWrap = 'WRAP';
    child.counterAxisSpacing = child.itemSpacing;
  }
}
function labeled(node, label, sub) {
  const col = autoLayout('VERTICAL', { name: label, itemSpacing: 10 });
  col.fills = [];
  col.counterAxisAlignItems = 'CENTER';
  col.appendChild(node);
  col.appendChild(text(label, { size: 18, fill: solid('#efe9d6') }));
  if (sub) col.appendChild(text(sub, { size: 15, fill: solid('#aa9762') }));
  return col;
}

async function page(name, index) {
  let p = figma.root.children.find((x) => x.name === name);
  if (!p) {
    p = figma.createPage();
    p.name = name;
  }
  if (index !== undefined) figma.root.insertChild(Math.min(index, figma.root.children.length - 1), p);
  await figma.setCurrentPageAsync(p);
  p.backgrounds = [solid('#0a1a19')];
  for (const n of [...p.children]) n.remove();
  cursorY = 0;
  return p;
}

// ---------------------------------------------------------------- fundamentos

const VARS = {};
const PAINTS = {};
const TS = {};
const FX = {};

async function foundations() {
  // Variables de color
  const old = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === 'CHIN · Colores');
  if (old) old.remove();
  const coll = figma.variables.createVariableCollection('CHIN · Colores');
  const mode = coll.modes[0].modeId;
  coll.renameMode(mode, 'Valor');
  for (const [group, name, h, css] of PALETTE) {
    const v = figma.variables.createVariable(`${group}/${name}`, coll, 'COLOR');
    v.setValueForMode(mode, Object.assign(hex(h), { a: 1 }));
    v.scopes = ['ALL_FILLS', 'STROKE_COLOR', 'EFFECT_COLOR'];
    if (css) v.setVariableCodeSyntax('WEB', `var(${css})`);
    VARS[`${group}/${name}`] = v;
  }

  // Estilos de pintura (los degradés no entran en variables)
  for (const s of await figma.getLocalPaintStylesAsync()) if (s.name.startsWith('CHIN/')) s.remove();
  const paint = (name, paints, description) => {
    const s = figma.createPaintStyle();
    s.name = `CHIN/${name}`;
    s.paints = paints;
    s.description = description;
    PAINTS[name] = s;
  };
  paint('Texto/Oro', [vgrad([[0, '#f3d88c'], [0.7, '#d6be7b'], [1, '#8d7d51']])], '.goldtext: botones y carteles');
  paint('Texto/Plata', [vgrad([[0.3, '#ffffff'], [1, '#9c9c9c']])], '.silver: logo y títulos');
  paint('Texto/Crema', [vgrad([[0, '#f5ffd4'], [0.76, '#bfc7a6'], [1, '#93997f']])], '.creamtext: nombres y subtítulos');
  paint('Texto/Derrota', [solid('#c9667a')], 'Título de derrota');
  paint('Carta/Número', [vgrad([[0.1, '#fff6d6'], [0.6, '#f3d88c'], [1, '#d0a24a']])], 'Número grande de las cartas');
  paint('Carta/Fondo', [rgrad([[0, '#3a372c'], [1, '#211f19']])], 'Fondo de la carta, luz arriba al centro');
  paint('Botón/Relleno', [vgrad([[0, '#916b32'], [0.55, '#705327'], [1, '#2b200f']])], 'Relleno del botón');
  paint('Botón/Borde', [vgrad([[0, '#f3d88c'], [1, '#c2ad70']])], 'Borde del botón');
  paint('Botón/Segmento activo', [vgrad([[0, '#916b32'], [1, '#5a4320']])], 'Opción elegida de un selector');
  paint('Panel/Fondo', [rgrad([[0, '#302e25'], [1, '#27261e']])], '.panel');
  paint('Avatar', [vgrad([[0, '#f3d88c'], [1, '#a98f4e']])], 'Círculo con la inicial del rival');
  paint('Mesa/Paño', [rgrad([[0, '#1e4b47'], [0.45, '#143330'], [1, '#0c211f']])], 'Fondo de todas las pantallas');

  // Efectos
  for (const s of await figma.getLocalEffectStylesAsync()) if (s.name.startsWith('CHIN/')) s.remove();
  const fx = figma.createEffectStyle();
  fx.name = 'CHIN/Sombra de panel';
  fx.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.45 }, offset: { x: 0, y: 9 }, radius: 36, spread: 0, visible: true, blendMode: 'NORMAL' }];
  FX.sombra = fx;
  const fx2 = figma.createEffectStyle();
  fx2.name = 'CHIN/Sombra de carta';
  fx2.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.4 }, offset: { x: 0, y: 6 }, radius: 14, spread: 0, visible: true, blendMode: 'NORMAL' }];
  FX.sombraCarta = fx2;

  // Estilos de texto. Tamaños de escritorio (1 unidad = 9 px) y de celular (1 unidad = 390 / 90 px).
  for (const s of await figma.getLocalTextStylesAsync()) if (s.name.startsWith('CHIN/')) s.remove();
  const ts = (name, font, size, ls, upper, description) => {
    const s = figma.createTextStyle();
    s.name = `CHIN/${name}`;
    s.fontName = font;
    s.fontSize = Math.round(size * 10) / 10;
    s.letterSpacing = { unit: 'PERCENT', value: ls };
    if (upper) s.textCase = 'UPPER';
    s.description = description;
    TS[name] = s;
    return s;
  };
  const M = 390 / 90;
  for (const [dev, u, f] of [
    ['Escritorio', U, 1],
    ['Celular', M, 0],
  ]) {
    ts(`${dev}/Logo`, FONT.display, u * (f ? 21 : 19), 8, true, 'CHIN en la portada, plateado');
    ts(`${dev}/Subtítulo logo`, FONT.display, u * 3.3, 60, true, 'GRAND HOTEL');
    ts(`${dev}/Título`, FONT.display, u * (f ? 7 : 9), 8, false, 'Título de cada pantalla');
    ts(`${dev}/Título grande`, FONT.display, u * (f ? 11 : 12), 8, false, 'Victoria / Derrota');
    ts(`${dev}/Botón`, FONT.display, u * (f ? 3 : 4.8), 8, true, 'Texto de botón grande');
    ts(`${dev}/Botón chico`, FONT.display, u * (f ? 1.9 : 3.4), 8, true, 'Texto de botón chico');
    ts(`${dev}/Nombre`, FONT.display, u * (f ? 3 : 3.8), 8, true, 'Nombre del rival, subtítulos de panel');
    ts(`${dev}/Etiqueta`, FONT.display, u * (f ? 2.2 : 3.2), 8, true, 'Etiqueta de campo (Sonido, Barajas…)');
    ts(`${dev}/Texto`, FONT.text, u * (f ? 2.4 : 3.7), 0, false, 'Texto corrido');
    ts(`${dev}/Ayuda`, FONT.text, u * (f ? 1.9 : 3), 0, false, 'Ayudas y notas');
  }
  ts('Carta/Número', FONT.bold, 146, -4, false, 'Número de 1 a 9, sobre carta de 180 × 250');
  ts('Carta/Número figura', FONT.bold, 122, -4, false, 'Número de 10, 11 y 12');
  ts('Carta/Mazo', FONT.bold, 46, -4, false, 'Cantidad de cartas sobre el mazo');
  ts('Chin', FONT.display, 32, 20, true, 'Botón Chin');
  ts('Placa', FONT.display, 17, 8, true, 'Nombre en las placas de la mesa');

  // ---- página
  await page('Fundamentos', 1);
  let s = section('Colores', 'Variables de la colección "CHIN · Colores". Las que tienen nombre de CSS son las de src/app.css.');
  let groups = {};
  for (const [group, name, h, css, use] of PALETTE) {
    if (!groups[group]) {
      s.appendChild(text(group.toUpperCase(), { font: FONT.semi, size: 22, ls: 12, fill: solid('#aa9762') }));
      groups[group] = row(24);
      s.appendChild(groups[group]);
      fillWidth(groups[group]);
    }
    const card = autoLayout('VERTICAL', { name: `${group}/${name}`, itemSpacing: 6 });
    card.fills = [];
    const sw = figma.createRectangle();
    sw.resize(180, 110);
    sw.cornerRadius = 8;
    sw.fills = [figma.variables.setBoundVariableForPaint(solid(h), 'color', VARS[`${group}/${name}`])];
    sw.strokes = [solid('#aa9762', 0.6)];
    sw.strokeWeight = 1.5;
    card.appendChild(sw);
    card.appendChild(text(name, { font: FONT.semi, size: 19 }));
    card.appendChild(text(h + (css ? `  ·  ${css}` : ''), { size: 15, fill: solid('#aa9762') }));
    card.appendChild(text(use, { size: 14, width: 180, fill: solid('#efe9d6', 0.7) }));
    groups[group].appendChild(card);
  }
  close(s);

  s = section('Degradés y efectos', 'Estilos de pintura y de efecto. Se aplican desde el panel de la derecha, igual que un color.');
  const gr = row(24);
  s.appendChild(gr);
  fillWidth(gr);
  for (const key of Object.keys(PAINTS)) {
    const st = PAINTS[key];
    const r = figma.createRectangle();
    r.resize(200, 120);
    r.cornerRadius = 8;
    await r.setFillStyleIdAsync(st.id);
    gr.appendChild(labeled(r, key));
  }
  for (const st of [FX.sombra, FX.sombraCarta]) {
    const r = figma.createRectangle();
    r.resize(200, 120);
    r.cornerRadius = 8;
    await r.setFillStyleIdAsync(PAINTS['Panel/Fondo'].id);
    await r.setEffectStyleIdAsync(st.id);
    gr.appendChild(labeled(r, st.name.replace('CHIN/', '')));
  }
  close(s);

  s = section('Tipografía', 'Limelight para títulos, botones y nombres, siempre en mayúsculas y con espaciado amplio. Josefin Sans para los números de las cartas (Bold) y para los textos (Regular). Las dos son de Google Fonts.');
  const samples = [
    ['Escritorio/Logo', 'CHIN', 'Texto/Plata'],
    ['Escritorio/Subtítulo logo', 'Grand Hotel', 'Texto/Crema'],
    ['Escritorio/Título grande', 'Victoria', 'Texto/Plata'],
    ['Escritorio/Título', 'Preparación', 'Texto/Plata'],
    ['Escritorio/Botón', 'Jugar', 'Texto/Oro'],
    ['Escritorio/Botón chico', 'Desafiar', 'Texto/Oro'],
    ['Escritorio/Nombre', 'Valentin Vane', 'Texto/Crema'],
    ['Escritorio/Etiqueta', 'Barajas', null, '#f3d88c'],
    ['Escritorio/Texto', 'Quedarte sin cartas antes que tu rival.', null, '#efe9d6'],
    ['Escritorio/Ayuda', '50 cartas en total, 25 por jugador.', null, '#efe9d6'],
    ['Carta/Número', '0123456789', 'Carta/Número'],
    ['Chin', 'Chin', 'Texto/Oro'],
    ['Placa', 'Valentin Vane', null, '#f5ffd4'],
  ];
  for (const [st, sample, paintName, color] of samples) {
    const line = autoLayout('HORIZONTAL', { name: st, itemSpacing: 40 });
    line.fills = [];
    line.counterAxisAlignItems = 'CENTER';
    const label = text(`${st}\n${TS[st].fontName.family} ${TS[st].fontName.style} · ${TS[st].fontSize}px`, { size: 15, fill: solid('#aa9762') });
    label.resize(300, label.height);
    label.textAutoResize = 'HEIGHT';
    line.appendChild(label);
    const t = text(sample, {});
    await t.setTextStyleIdAsync(TS[st].id);
    if (paintName) await t.setFillStyleIdAsync(PAINTS[paintName].id);
    else t.fills = [solid(color)];
    line.appendChild(t);
    s.appendChild(line);
  }
  s.appendChild(text('Los estilos "Celular/…" son los mismos con los tamaños de la pantalla vertical (390 px de ancho).', { size: 18, fill: solid('#efe9d6', 0.7) }));
  close(s);

  s = section('Medidas', 'La pantalla es una grilla de 160 × 90 unidades (90 × 160 en vertical). En escritorio a 1440 × 810, 1 unidad = 9 px. En celular a 390 px de ancho, 1 unidad ≈ 4,33 px.');
  const sizes = [
    ['Carta en la mesa', '16 u de ancho, proporción 180 × 250, radio 6,1 % del ancho'],
    ['Botón grande', '34 × 7,2 u (58 × 12 u en celular)'],
    ['Botón chico', '26 × 5,4 u (36 × 9 u en celular)'],
    ['Botón Chin', '26 × 13 u'],
    ['Panel', 'borde 0,3 u oro, filete interior a 0,9 u en oro apagado, relleno 3,5 u'],
    ['Marco de pantalla', 'a 3 u del borde; esquinas de 1,8 u'],
    ['Avatar', '7 u, círculo'],
    ['Separación entre bloques', '3 u'],
  ];
  for (const [a, b] of sizes) s.appendChild(text(`${a}: ${b}`, { size: 20 }));
  close(s);
}

// ---------------------------------------------------------------- cartas

const C = {};

async function cards() {
  await page('Cartas', 2);

  // Piezas
  let s = section('Piezas', 'Los dibujos que comparten todas las cartas. Cambiar uno acá cambia las 48 cartas.');
  const pieces = row(40);
  s.appendChild(pieces);
  fillWidth(pieces);

  C.marco = component(FRAME_SVG, 'Pieza/Marco', 'Fondo, filete y guarda de la carta (180 × 250).');
  scaleChildren(C.marco);
  pieces.appendChild(labeled(C.marco, 'Marco'));
  C.reverso = component(BACK_SVG, 'Pieza/Reverso', 'Dibujo del dorso, va sobre el marco.');
  scaleChildren(C.reverso);
  pieces.appendChild(labeled(C.reverso, 'Dibujo del reverso'));
  C.filetes = component(FILETES, 'Pieza/Filetes de figura', 'Líneas a los lados del palo en 10, 11 y 12.');
  pieces.appendChild(labeled(C.filetes, 'Filetes de figura'));
  C.sota = component(MARCA_SOTA, 'Pieza/Marca 10', 'Un rombo arriba.');
  pieces.appendChild(labeled(C.sota, 'Marca del 10'));
  C.caballo = component(MARCA_CABALLO, 'Pieza/Marca 11', 'Dos rombos arriba.');
  pieces.appendChild(labeled(C.caballo, 'Marca del 11'));
  C.pieComodin = component(PIE_COMODIN, 'Pieza/Pie del comodín', 'Línea y rombo debajo de la estrella.');
  pieces.appendChild(labeled(C.pieComodin, 'Pie del comodín'));

  const suits = row(40);
  s.appendChild(text('PALOS', { font: FONT.semi, size: 22, ls: 12, fill: solid('#aa9762') }));
  s.appendChild(suits);
  fillWidth(suits);
  C.palo = {};
  for (const [name, svg] of Object.entries(SUITS)) {
    const c = component(svg, `Palo/${name}`, name === 'Corona' ? 'Marca del 12.' : `Emblema del palo ${name.toLowerCase()}.`);
    scaleChildren(c);
    C.palo[name] = c;
    const big = c.createInstance();
    big.rescale(2);
    suits.appendChild(labeled(big, name));
  }
  // Los componentes de palo quedan a tamaño real, en su propia fila.
  const masters = row(24);
  masters.name = 'Palos (componentes)';
  s.appendChild(text('Componentes a tamaño real (48 px). Las copas y los bastos cambian de color según el número.', { size: 18, fill: solid('#efe9d6', 0.75) }));
  s.appendChild(masters);
  fillWidth(masters);
  for (const c of Object.values(C.palo)) masters.appendChild(c);
  close(s);

  // Una carta
  const makeCard = async (v, suit) => {
    const c = figma.createComponent();
    c.resize(180, 250);
    c.fills = [];
    c.clipsContent = false;
    c.cornerRadius = 11;
    await c.setEffectStyleIdAsync(FX.sombraCarta.id);
    const m = C.marco.createInstance();
    c.appendChild(m);
    if (suit === 'Comodín') {
      c.name = 'Carta/Comodín';
      const st = C.palo['Comodín'].createInstance();
      c.appendChild(st);
      st.rescale(128 / 48);
      st.x = 26;
      st.y = 50;
      const pie = C.pieComodin.createInstance();
      c.appendChild(pie);
      return c;
    }
    c.name = `Valor=${v}`;
    const figure = v >= 10;
    const n = text(String(v), { font: FONT.bold, size: figure ? 122 : 146, ls: -4, name: 'Número' });
    await n.setTextStyleIdAsync(TS[figure ? 'Carta/Número figura' : 'Carta/Número'].id);
    await n.setFillStyleIdAsync(PAINTS['Carta/Número'].id);
    c.appendChild(n);
    n.resize(180, n.height);
    n.textAutoResize = 'HEIGHT';
    n.textAlignHorizontal = 'CENTER';
    n.x = 0;
    sitOnBaseline(n, c, figure ? 152 : 154);
    let key = suit;
    if (suit === 'Copa') key = ['Copa', 'Copa verde', 'Copa azul'][v % 3];
    if (suit === 'Basto') key = ['Basto', 'Basto rojo'][v % 2];
    const e = C.palo[key].createInstance();
    e.name = 'Palo';
    c.appendChild(e);
    e.rescale(54 / 48);
    e.x = 63;
    e.y = 167;
    if (figure) {
      c.appendChild(C.filetes.createInstance());
      if (v === 12) {
        const k = C.palo['Corona'].createInstance();
        c.appendChild(k);
        k.rescale(44 / 48);
        k.x = 68;
        k.y = 30;
      } else c.appendChild((v === 11 ? C.caballo : C.sota).createInstance());
    }
    return c;
  };

  s = section('Cartas', 'Un componente por palo, con la variante "Valor" de 1 a 12. El número es texto editable; el palo y el marco son instancias de las piezas de arriba.');
  C.set = {};
  for (const suit of ['Oro', 'Copa', 'Espada', 'Basto']) {
    s.appendChild(text(suit.toUpperCase(), { font: FONT.semi, size: 22, ls: 12, fill: solid('#aa9762') }));
    const holder = row(0, false);
    s.appendChild(holder);
    const list = [];
    for (let v = 1; v <= 12; v++) {
      const c = await makeCard(v, suit);
      holder.appendChild(c);
      list.push(c);
    }
    const set = figma.combineAsVariants(list, holder);
    set.name = `Carta ${suit}`;
    set.description = `Cartas de ${suit.toLowerCase()}. Elegí el número con la variante "Valor".`;
    set.fills = [];
    set.layoutMode = 'HORIZONTAL';
    set.itemSpacing = 24;
    set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 16;
    set.layoutSizingHorizontal = 'HUG';
    set.layoutSizingVertical = 'HUG';
    C.set[suit] = set;
  }
  close(s);

  s = section('Especiales', 'Comodín, reverso y mazo. El mazo muestra cuántas cartas quedan: el número es una propiedad de texto.');
  const sp = row(40);
  s.appendChild(sp);
  fillWidth(sp);
  C.comodin = await makeCard(0, 'Comodín');
  C.comodin.description = 'Comodín: se puede tirar sobre cualquier carta.';
  sp.appendChild(labeled(C.comodin, 'Comodín'));

  C.dorso = figma.createComponent();
  C.dorso.name = 'Carta/Reverso';
  C.dorso.resize(180, 250);
  C.dorso.fills = [];
  C.dorso.cornerRadius = 11;
  await C.dorso.setEffectStyleIdAsync(FX.sombraCarta.id);
  C.dorso.appendChild(C.marco.createInstance());
  C.dorso.appendChild(C.reverso.createInstance());
  const oro = C.palo['Oro'].createInstance();
  C.dorso.appendChild(oro);
  oro.rescale(40 / 48);
  oro.x = 70;
  oro.y = 105;
  oro.opacity = 0.8;
  C.dorso.description = 'Carta boca abajo.';
  sp.appendChild(labeled(C.dorso, 'Reverso'));

  C.mazo = figma.createComponent();
  C.mazo.name = 'Carta/Mazo';
  C.mazo.resize(180, 250);
  C.mazo.fills = [];
  C.mazo.cornerRadius = 11;
  await C.mazo.setEffectStyleIdAsync(FX.sombraCarta.id);
  C.mazo.appendChild(C.marco.createInstance());
  C.mazo.appendChild(C.reverso.createInstance());
  const count = text('21', { font: FONT.bold, size: 46, ls: -4, fill: solid('#f3d88c'), name: 'Cantidad' });
  await count.setTextStyleIdAsync(TS['Carta/Mazo'].id);
  C.mazo.appendChild(count);
  count.resize(180, count.height);
  count.textAutoResize = 'HEIGHT';
  count.textAlignHorizontal = 'CENTER';
  sitOnBaseline(count, C.mazo, 141);
  const k = C.mazo.addComponentProperty('Cantidad', 'TEXT', '21');
  count.componentPropertyReferences = { characters: k };
  C.mazo.description = 'Mazo propio o del rival, con las cartas que quedan.';
  sp.appendChild(labeled(C.mazo, 'Mazo'));

  // Montón vacío (lugar en la mesa)
  const pile = figma.createComponent();
  pile.name = 'Carta/Lugar vacío';
  pile.resize(180, 250);
  pile.cornerRadius = 11;
  pile.fills = [];
  pile.strokes = [solid('#f3d88c', 0.2)];
  pile.strokeWeight = 2;
  pile.strokeAlign = 'INSIDE';
  pile.description = 'Montón central o lugar de la mano sin carta.';
  sp.appendChild(labeled(pile, 'Lugar vacío'));
  close(s);
}

// ---------------------------------------------------------------- componentes de interfaz

async function buttonVariant(size, state) {
  const base = size === 'Grande' ? [34 * U, 7.2 * U, 3 * U] : [26 * U, 5.4 * U, 1.9 * U];
  const k = state === 'Hover' ? 1.06 : state === 'Presionado' ? 0.94 : 1;
  const [w, h, fs] = base.map((x) => Math.round(x * k * 10) / 10);
  const light = state === 'Hover' ? 1.25 : state === 'Presionado' ? 0.95 : 1;
  const tint = (h6) => {
    const c = hex(h6);
    const f = (x) => Math.min(255, Math.round(x * 255 * light)).toString(16).padStart(2, '0');
    return `#${f(c.r)}${f(c.g)}${f(c.b)}`;
  };
  const sx = w / BTN_W;
  const sy = h / BTN_H;
  const defs = `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint('#916B32')}"/><stop offset="0.55" stop-color="${tint('#705327')}"/><stop offset="1" stop-color="${tint('#2B200F')}"/></linearGradient>
<linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D88C"/><stop offset="1" stop-color="#C2AD70"/></linearGradient></defs>`;
  const body = BTN_PATHS.map(([d, kind, sw]) =>
    kind === 'gem'
      ? `<path d="${scalePath(d, sx, sy)}" fill="#2B200F" stroke="#F3D88C" stroke-width="${sw}"/>`
      : `<path d="${scalePath(d, sx, sy)}" fill="url(#f)" stroke="url(#l)" stroke-width="${sw}"/>`,
  ).join('');
  const c = figma.createComponentFromNode(fromSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>`));
  c.name = `Tamaño=${size}, Estado=${state}`;
  scaleChildren(c);
  const t = text('Jugar', { font: FONT.display, size: fs, ls: 8, upper: true, name: 'Texto' });
  await t.setTextStyleIdAsync(TS[size === 'Grande' ? 'Escritorio/Botón' : 'Escritorio/Botón chico'].id);
  if (t.fontSize !== fs) t.fontSize = fs;
  await t.setFillStyleIdAsync(PAINTS['Texto/Oro'].id);
  c.appendChild(t);
  t.textAutoResize = 'NONE';
  t.resize(w, h);
  t.x = 0;
  t.y = 0;
  t.textAlignHorizontal = 'CENTER';
  t.textAlignVertical = 'CENTER';
  t.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  if (state === 'Deshabilitado') c.opacity = 0.45;
  return c;
}

async function panelNode(p, w, h, name, layout) {
  p.name = name;
  if (layout) {
    p.layoutMode = layout;
    p.primaryAxisSizingMode = 'FIXED';
    p.counterAxisSizingMode = 'FIXED';
  }
  p.resize(w, h);
  await p.setFillStyleIdAsync(PAINTS['Panel/Fondo'].id);
  p.strokes = [solid('#f3d88c')];
  p.strokeWeight = 0.3 * U;
  p.strokeAlign = 'INSIDE';
  await p.setEffectStyleIdAsync(FX.sombra.id);
  const inner = figma.createRectangle();
  inner.name = 'Filete';
  inner.fills = [];
  inner.strokes = [solid('#aa9762')];
  inner.strokeWeight = 0.25 * U;
  inner.strokeAlign = 'INSIDE';
  p.appendChild(inner);
  if (layout) inner.layoutPositioning = 'ABSOLUTE';
  const inset = 0.3 * U + 0.9 * U;
  inner.resize(w - inset * 2, h - inset * 2);
  inner.x = inset;
  inner.y = inset;
  inner.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  return p;
}

async function ui() {
  await page('Componentes', 3);

  // Botones
  let s = section('Botones', 'Un solo componente con dos variantes: Tamaño (Grande, Chico) y Estado (Normal, Hover, Presionado, Deshabilitado). El texto se cambia desde la propiedad "Texto". En hover el botón sube y crece un 6 % y se aclara; al apretar se achica al 94 %.');
  const holder = row(0, false);
  s.appendChild(holder);
  const list = [];
  for (const size of ['Grande', 'Chico']) for (const state of ['Normal', 'Hover', 'Presionado', 'Deshabilitado']) {
    const b = await buttonVariant(size, state);
    holder.appendChild(b);
    list.push(b);
  }
  const btnSet = figma.combineAsVariants(list, holder);
  btnSet.name = 'Botón';
  btnSet.description = 'Botón dorado (Btn.svelte).';
  btnSet.fills = [];
  btnSet.layoutMode = 'HORIZONTAL';
  btnSet.itemSpacing = 40;
  btnSet.counterAxisAlignItems = 'CENTER';
  btnSet.paddingLeft = btnSet.paddingRight = btnSet.paddingTop = btnSet.paddingBottom = 24;
  btnSet.resize(1500, btnSet.height);
  btnSet.primaryAxisSizingMode = 'FIXED';
  btnSet.counterAxisSizingMode = 'AUTO';
  btnSet.layoutWrap = 'WRAP';
  btnSet.counterAxisSpacing = 40;
  const tk = btnSet.addComponentProperty('Texto', 'TEXT', 'Jugar');
  for (const v of btnSet.children) {
    const t = v.findOne((n) => n.type === 'TEXT');
    if (t) t.componentPropertyReferences = { characters: tk };
  }
  // Ejemplos con los textos reales
  const ex = row(32);
  s.appendChild(text('EN USO', { font: FONT.semi, size: 22, ls: 12, fill: solid('#aa9762') }));
  s.appendChild(ex);
  const normal = btnSet.children.find((n) => n.name === 'Tamaño=Grande, Estado=Normal');
  const chico = btnSet.children.find((n) => n.name === 'Tamaño=Chico, Estado=Normal');
  for (const label of ['Jugar', 'Power ups', 'Opciones', 'Ajustes', 'Reglas', 'Volver', 'Empezar', 'Reanudar', 'Salir', 'Revancha', 'Inicio']) {
    const i = normal.createInstance();
    i.setProperties({ [tk]: label });
    ex.appendChild(i);
  }
  for (const label of ['Desafiar', 'Sí', 'No', 'Borrar historial']) {
    const i = chico.createInstance();
    i.setProperties({ [tk]: label });
    ex.appendChild(i);
  }
  fillWidth(ex);
  close(s);

  // Botón Chin y placas
  s = section('Mesa', 'Las piezas fijas de la mesa: el botón Chin, las placas con los nombres, la pausa y el atajo de teclado.');
  const mesa = row(48);
  s.appendChild(mesa);
  fillWidth(mesa);
  const chinSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="234" height="117" viewBox="0 0 234 117"><path d="M117 3L222 58L117 114L12 58Z" fill="none" stroke="#f3d88c" stroke-width="2"/><path d="M35 26H199V91H35Z" fill="#2d2a23" stroke="#f3d88c" stroke-width="3"/></svg>`;
  const chin = component(chinSvg, 'Botón Chin', 'Se canta con la barra espaciadora. En hover crece un 6 % y se aclara; al apretar se achica al 90 %.');
  scaleChildren(chin);
  const ct = text('Chin', { font: FONT.display, size: 32, ls: 20, upper: true, name: 'Texto' });
  await ct.setTextStyleIdAsync(TS['Chin'].id);
  await ct.setFillStyleIdAsync(PAINTS['Texto/Oro'].id);
  chin.appendChild(ct);
  ct.textAutoResize = 'NONE';
  ct.resize(164, 65);
  ct.x = 35 + 4;
  ct.y = 26;
  ct.textAlignHorizontal = 'CENTER';
  ct.textAlignVertical = 'CENTER';
  mesa.appendChild(labeled(chin, 'Botón Chin'));

  const plate = async (side) => {
    const rival = side === 'Rival';
    const w = rival ? 190 : 110;
    const h = rival ? 58 : 40;
    const c = figma.createComponent();
    c.name = `Lado=${side}`;
    c.resize(w, h);
    c.fills = [solid('#2d2a23')];
    c.strokes = [solid(rival ? '#c7505c' : '#5fb77a')];
    c.strokeWeight = 2.5;
    c.strokeAlign = 'CENTER';
    const r = figma.createRectangle();
    r.name = 'Filete';
    r.resize(w - 10, h - 10);
    r.x = r.y = 5;
    r.fills = [];
    r.strokes = [solid('#aa9762')];
    r.strokeWeight = 1.4;
    r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
    c.appendChild(r);
    const t = text(rival ? 'Valentin Vane' : 'Vos', { font: FONT.display, size: 17, ls: 8, upper: true, fill: solid('#f5ffd4'), name: 'Nombre' });
    await t.setTextStyleIdAsync(TS['Placa'].id);
    c.appendChild(t);
    t.textAutoResize = 'NONE';
    t.resize(w, rival ? 34 : h);
    t.x = 0;
    t.y = rival ? 4 : 0;
    t.textAlignHorizontal = 'CENTER';
    t.textAlignVertical = 'CENTER';
    t.constraints = { horizontal: 'STRETCH', vertical: 'MIN' };
    if (rival) inline(`<svg xmlns="http://www.w3.org/2000/svg" width="190" height="58" viewBox="0 0 190 58"><path d="M78 36l5 5-5 5-5-5zM95 36l5 5-5 5-5-5zM112 36l5 5-5 5-5-5z" fill="#f3d88c"/></svg>`, c, 'Nivel');
    return c;
  };
  const pr = await plate('Rival');
  const pj = await plate('Jugador');
  const plates = row(24, false);
  mesa.appendChild(plates);
  plates.appendChild(pr);
  plates.appendChild(pj);
  const plateSet = figma.combineAsVariants([pr, pj], plates);
  plateSet.name = 'Placa';
  plateSet.description = 'Nombre del jugador en la mesa. Rojo: rival. Verde: vos. Los rombos del rival marcan su nivel.';
  plateSet.fills = [];
  plateSet.layoutMode = 'HORIZONTAL';
  plateSet.itemSpacing = 24;
  plateSet.counterAxisAlignItems = 'CENTER';
  plateSet.layoutSizingHorizontal = 'HUG';
  plateSet.layoutSizingVertical = 'HUG';
  const nk = plateSet.addComponentProperty('Nombre', 'TEXT', 'Valentin Vane');
  for (const v of plateSet.children) {
    const t = v.findOne((n) => n.type === 'TEXT');
    if (t) t.componentPropertyReferences = { characters: nk };
  }

  // Pausa
  const pause = figma.createComponent();
  pause.name = 'Botón pausa';
  pause.resize(6 * U, 6 * U);
  pause.fills = [solid('#2d2a23')];
  pause.strokes = [solid('#aa9762')];
  pause.strokeWeight = 0.2 * U;
  inline(`<svg xmlns="http://www.w3.org/2000/svg" width="54" height="54" viewBox="0 0 54 54"><rect x="19" y="17" width="5" height="20" fill="#f3d88c"/><rect x="30" y="17" width="5" height="20" fill="#f3d88c"/></svg>`, pause, 'Ícono');
  pause.description = 'Arriba a la izquierda de la mesa. Atajo: Esc.';
  mesa.appendChild(labeled(pause, 'Pausa'));

  // Tecla
  const kbd = figma.createComponent();
  kbd.name = 'Tecla';
  kbd.layoutMode = 'HORIZONTAL';
  kbd.primaryAxisSizingMode = 'AUTO';
  kbd.counterAxisSizingMode = 'AUTO';
  kbd.paddingLeft = kbd.paddingRight = 8;
  kbd.paddingTop = kbd.paddingBottom = 3;
  kbd.cornerRadius = 4;
  kbd.fills = [solid('#1b2f2c')];
  kbd.strokes = [solid('#aa9762')];
  kbd.strokeWeight = 1.35;
  const kt = text('Espacio', { size: 14, fill: solid('#aa9762'), upper: true, ls: 8 });
  kbd.appendChild(kt);
  const kk = kbd.addComponentProperty('Tecla', 'TEXT', 'Espacio');
  kt.componentPropertyReferences = { characters: kk };
  kbd.description = 'Atajo de teclado debajo de cada control (1–4, Q W E, R, Espacio).';
  mesa.appendChild(labeled(kbd, 'Tecla'));
  close(s);

  // Power ups
  s = section('Power ups', 'Ícono redondo de cada power up (PowerIcon.svelte), a 48 px. En la mesa se usan a 5 u; en la lista, dentro de una ficha.');
  const pw = row(40);
  s.appendChild(pw);
  fillWidth(pw);
  C.power = {};
  for (const [id, name, short, body] of POWERS) {
    const c = component(svg48(`<circle cx="24" cy="24" r="22" fill="#3d3a30"/>${body}`), `Power up/${name}`, short);
    scaleChildren(c);
    C.power[id] = c;
    pw.appendChild(labeled(c, name, short));
  }
  // Ficha de la lista
  const tile = figma.createComponent();
  await panelNode(tile, 16 * U, 15 * U, 'Ficha de power up', 'VERTICAL');
  tile.primaryAxisAlignItems = 'CENTER';
  tile.counterAxisAlignItems = 'CENTER';
  tile.itemSpacing = U;
  const ti = C.power.estocada.createInstance();
  tile.appendChild(ti);
  ti.rescale(1.4);
  const tt = text('Estocada', { font: FONT.display, size: 1.7 * U, ls: 8, upper: true, fill: solid('#f5ffd4'), align: 'CENTER' });
  tile.appendChild(tt);
  tile.description = 'Ficha de la pantalla Power ups. Cambiá el ícono con "Swap instance".';
  s.appendChild(text('FICHA', { font: FONT.semi, size: 22, ls: 12, fill: solid('#aa9762') }));
  s.appendChild(tile);
  close(s);

  // Paneles y controles
  s = section('Paneles y controles', 'Panel dorado de las pantallas de menú, con los controles que van adentro.');
  const pc = row(48);
  s.appendChild(pc);
  fillWidth(pc);
  const panel = figma.createComponent();
  await panelNode(panel, 60 * U, 30 * U, 'Panel');
  panel.description = 'Caja de menú (.panel). Estirala: el filete interior acompaña.';
  pc.appendChild(labeled(panel, 'Panel'));

  const field = figma.createComponent();
  field.name = 'Campo de texto';
  field.resize(28 * U, 4.4 * U);
  field.fills = [solid('#1d1b16')];
  field.strokes = [solid('#aa9762')];
  field.strokeWeight = 0.2 * U;
  field.layoutMode = 'HORIZONTAL';
  field.counterAxisAlignItems = 'CENTER';
  field.paddingLeft = field.paddingRight = 1.2 * U;
  field.primaryAxisSizingMode = 'FIXED';
  field.counterAxisSizingMode = 'FIXED';
  const ft = text('Huésped', { size: 2.2 * U, fill: solid('#efe9d6', 0.5) });
  field.appendChild(ft);
  const fk = field.addComponentProperty('Texto', 'TEXT', 'Huésped');
  ft.componentPropertyReferences = { characters: fk };
  field.description = 'Tu nombre. Sin texto muestra "Huésped" en gris.';
  pc.appendChild(labeled(field, 'Campo de texto'));

  // Selector segmentado
  const segOpt = async (on) => {
    const c = figma.createComponent();
    c.name = `Activo=${on ? 'Sí' : 'No'}`;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'AUTO';
    c.paddingLeft = c.paddingRight = 1.6 * U;
    c.paddingTop = c.paddingBottom = 0.6 * U;
    if (on) await c.setFillStyleIdAsync(PAINTS['Botón/Segmento activo'].id);
    else c.fills = [];
    const t = text('Automática', { size: 1.9 * U, fill: solid(on ? '#f3d88c' : '#aa9762') });
    c.appendChild(t);
    return c;
  };
  const so = await segOpt(true);
  const sf = await segOpt(false);
  const segHolder = row(16, false);
  pc.appendChild(segHolder);
  segHolder.appendChild(so);
  segHolder.appendChild(sf);
  const segSet = figma.combineAsVariants([so, sf], segHolder);
  segSet.name = 'Opción de selector';
  segSet.fills = [];
  segSet.layoutMode = 'HORIZONTAL';
  segSet.itemSpacing = 16;
  segSet.layoutSizingHorizontal = 'HUG';
  segSet.layoutSizingVertical = 'HUG';
  const sk = segSet.addComponentProperty('Texto', 'TEXT', 'Automática');
  for (const v of segSet.children) {
    const t = v.findOne((n) => n.type === 'TEXT');
    if (t) t.componentPropertyReferences = { characters: sk };
  }
  const seg = figma.createComponent();
  seg.name = 'Selector';
  seg.layoutMode = 'HORIZONTAL';
  seg.primaryAxisSizingMode = 'AUTO';
  seg.counterAxisSizingMode = 'AUTO';
  seg.fills = [];
  seg.strokes = [solid('#aa9762')];
  seg.strokeWeight = 0.2 * U;
  const a = so.createInstance();
  a.setProperties({ [sk]: 'Automática' });
  const b = sf.createInstance();
  b.setProperties({ [sk]: 'Manual' });
  seg.appendChild(a);
  seg.appendChild(b);
  seg.description = 'Elegir entre opciones (Sí/No, Automática/Manual, 1/2/3 barajas, idioma). Cambiá "Activo" en cada opción.';
  pc.appendChild(labeled(seg, 'Selector'));

  // Deslizador
  const slider = figma.createComponent();
  slider.name = 'Deslizador';
  slider.resize(28 * U, 2.4 * U);
  slider.fills = [];
  const track = figma.createRectangle();
  track.resize(28 * U, 6);
  track.y = 1.2 * U - 3;
  track.cornerRadius = 3;
  track.fills = [solid('#efe9d6', 0.25)];
  track.constraints = { horizontal: 'STRETCH', vertical: 'CENTER' };
  slider.appendChild(track);
  const fill = figma.createRectangle();
  fill.resize(28 * U * 0.8, 6);
  fill.y = track.y;
  fill.cornerRadius = 3;
  fill.fills = [solid('#d9a441')];
  fill.constraints = { horizontal: 'SCALE', vertical: 'CENTER' };
  slider.appendChild(fill);
  const knob = figma.createEllipse();
  knob.resize(2.2 * U, 2.2 * U);
  knob.x = 28 * U * 0.8 - 1.1 * U;
  knob.y = 0.1 * U;
  knob.fills = [solid('#d9a441')];
  knob.constraints = { horizontal: 'SCALE', vertical: 'CENTER' };
  slider.appendChild(knob);
  slider.description = 'Volumen.';
  pc.appendChild(labeled(slider, 'Deslizador'));

  // Avatar
  const avatar = figma.createComponent();
  avatar.name = 'Avatar';
  avatar.resize(7 * U, 7 * U);
  avatar.cornerRadius = 7 * U;
  avatar.fills = [Object.assign(vgrad([[0, '#f3d88c'], [1, '#a98f4e']]), { gradientTransform: [[0.34, 0.94, -0.14], [-0.94, 0.34, 0.8]] })];
  avatar.layoutMode = 'HORIZONTAL';
  avatar.primaryAxisAlignItems = 'CENTER';
  avatar.counterAxisAlignItems = 'CENTER';
  avatar.primaryAxisSizingMode = 'FIXED';
  avatar.counterAxisSizingMode = 'FIXED';
  const at = text('V', { font: FONT.display, size: 4 * U, fill: solid('#2d2a23') });
  avatar.appendChild(at);
  const ak = avatar.addComponentProperty('Inicial', 'TEXT', 'V');
  at.componentPropertyReferences = { characters: ak };
  avatar.description = 'Inicial del rival.';
  pc.appendChild(labeled(avatar, 'Avatar'));

  // Estrellas
  const star = (kind) => {
    const c = figma.createComponent();
    c.name = `Relleno=${kind}`;
    c.resize(3 * U, 3 * U);
    c.fills = [];
    const half = kind === 'Media' ? `<clipPath id="h"><rect width="12" height="24"/></clipPath><path d="${STAR}" fill="#f3d88c" clip-path="url(#h)"/>` : '';
    inline(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${3 * U}" height="${3 * U}" viewBox="0 0 24 24"><path d="${STAR}" fill="${kind === 'Llena' ? '#f3d88c' : 'none'}" stroke="#f3d88c" stroke-width="1.4"/>${half}</svg>`,
      c,
    );
    scaleChildren(c);
    return c;
  };
  const stars = [star('Llena'), star('Media'), star('Vacía')];
  const starHolder = row(12, false);
  pc.appendChild(starHolder);
  for (const st of stars) starHolder.appendChild(st);
  const starSet = figma.combineAsVariants(stars, starHolder);
  starSet.name = 'Estrella';
  starSet.description = 'Dificultad del rival, de a media estrella.';
  starSet.fills = [];
  starSet.layoutMode = 'HORIZONTAL';
  starSet.itemSpacing = 12;
  starSet.layoutSizingHorizontal = 'HUG';
  starSet.layoutSizingVertical = 'HUG';

  // Ficha de rival armada con las piezas
  const rival = figma.createComponent();
  await panelNode(rival, 78 * U, 12 * U, 'Ficha de rival', 'HORIZONTAL');
  rival.counterAxisAlignItems = 'CENTER';
  rival.itemSpacing = 3 * U;
  rival.paddingLeft = rival.paddingRight = 3.5 * U;
  rival.appendChild(avatar.createInstance());
  const who = autoLayout('VERTICAL', { name: 'Datos', itemSpacing: 0.6 * U });
  who.fills = [];
  rival.appendChild(who);
  who.layoutGrow = 1;
  const rn = text('Valentin Vane', { font: FONT.display, size: 3 * U, ls: 8, upper: true });
  await rn.setFillStyleIdAsync(PAINTS['Texto/Crema'].id);
  who.appendChild(rn);
  const sr = autoLayout('HORIZONTAL', { name: 'Estrellas', itemSpacing: 0.4 * U });
  sr.fills = [];
  sr.counterAxisAlignItems = 'CENTER';
  who.appendChild(sr);
  const llena = starSet.children.find((n) => n.name === 'Relleno=Llena');
  const media = starSet.children.find((n) => n.name === 'Relleno=Media');
  const vacia = starSet.children.find((n) => n.name === 'Relleno=Vacía');
  for (const m of [llena, media, vacia, vacia, vacia]) sr.appendChild(m.createInstance());
  const rec = text('0 V / 0 D', { size: 2 * U, fill: solid('#f3d88c') });
  sr.appendChild(rec);
  const bi = chico.createInstance();
  bi.setProperties({ [tk]: 'Desafiar' });
  rival.appendChild(bi);
  rival.description = 'Rival en la lista de Rivales.';
  s.appendChild(text('ARMADOS', { font: FONT.semi, size: 22, ls: 12, fill: solid('#aa9762') }));
  s.appendChild(rival);
  close(s);

  // Fondo y marco de pantalla
  s = section('Fondo de pantalla', 'Paño verde con luz al centro, trama en diagonal y marco dorado con esquinas. Sirve de base para armar pantallas nuevas.');
  const bg = figma.createComponent();
  bg.name = 'Fondo de pantalla';
  bg.resize(1440, 810);
  await bg.setFillStyleIdAsync(PAINTS['Mesa/Paño'].id);
  bg.clipsContent = true;
  const fr = figma.createRectangle();
  fr.name = 'Marco';
  fr.resize(1440 - 6 * U, 810 - 6 * U);
  fr.x = fr.y = 3 * U;
  fr.fills = [];
  fr.strokes = [solid('#aa9762')];
  fr.strokeWeight = 0.18 * U;
  fr.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  bg.appendChild(fr);
  const fr2 = figma.createRectangle();
  fr2.name = 'Filete';
  const o = 3 * U + 1.6 * U;
  fr2.resize(1440 - o * 2, 810 - o * 2);
  fr2.x = fr2.y = o;
  fr2.fills = [];
  fr2.strokes = [solid('#f3d88c', 0.5)];
  fr2.strokeWeight = 0.12 * U;
  fr2.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  bg.appendChild(fr2);
  const cs = 1.8 * U;
  for (const [x, y, h, v] of [
    [3 * U - cs / 2, 3 * U - cs / 2, 'MIN', 'MIN'],
    [1440 - 3 * U - cs / 2, 3 * U - cs / 2, 'MAX', 'MIN'],
    [3 * U - cs / 2, 810 - 3 * U - cs / 2, 'MIN', 'MAX'],
    [1440 - 3 * U - cs / 2, 810 - 3 * U - cs / 2, 'MAX', 'MAX'],
  ]) {
    const q = figma.createRectangle();
    q.name = 'Esquina';
    q.resize(cs, cs);
    q.x = x;
    q.y = y;
    q.fills = [solid('#f3d88c')];
    q.strokes = [solid('#3a321f')];
    q.strokeWeight = 0.3 * U;
    q.strokeAlign = 'INSIDE';
    q.constraints = { horizontal: h, vertical: v };
    bg.appendChild(q);
  }
  bg.description = 'Fondo de todas las pantallas menos la mesa (que no lleva marco).';
  s.appendChild(bg);
  close(s);
}

// ---------------------------------------------------------------- pantallas

const SCREEN_NAMES = {
  inicio: 'Inicio',
  'power-ups': 'Power ups',
  'power-up-detalle': 'Detalle de power up',
  opciones: 'Opciones',
  ajustes: 'Ajustes',
  reglas: 'Reglas',
  rivales: 'Rivales',
  preparacion: 'Preparación',
  'cuenta-regresiva': 'Mesa · cuenta regresiva',
  mesa: 'Mesa',
  pausa: 'Mesa · pausa',
  'confirmar-salida': 'Mesa · confirmar salida',
  chin: 'Mesa · Chin',
  resultado: 'Resultado',
};

async function screens(images) {
  for (const [dev, w, h, idx] of [
    ['escritorio', 1440, 810, 4],
    ['celular', 390, 844, 5],
  ]) {
    const mine = images.filter((i) => i.name.startsWith(dev)).sort((a, b) => a.name.localeCompare(b.name));
    if (!mine.length) continue;
    await page(dev === 'escritorio' ? 'Pantallas · Escritorio' : 'Pantallas · Celular', idx);
    const s = section(
      dev === 'escritorio' ? 'Escritorio · 1440 × 810' : 'Celular · 390 × 844',
      'Capturas del juego como imagen de fondo de cada marco. Sirven de referencia para dibujar encima con los componentes.',
      dev === 'escritorio' ? 4 * 1440 + 3 * 60 + 128 : 7 * 390 + 6 * 60 + 128,
    );
    const grid = row(60);
    s.appendChild(grid);
    fillWidth(grid);
    for (const img of mine) {
      const key = img.name.replace(/^(escritorio|celular)-(\d+-)?/, '').replace(/\.(jpe?g|png)$/i, '');
      const f = figma.createFrame();
      f.name = SCREEN_NAMES[key] || key;
      f.resize(w, h);
      f.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: figma.createImage(img.bytes).hash }];
      f.clipsContent = true;
      const col = autoLayout('VERTICAL', { name: f.name, itemSpacing: 12 });
      col.fills = [];
      col.appendChild(text(f.name, { font: FONT.display, size: 24, ls: 8, fill: solid('#f3d88c') }));
      col.appendChild(f);
      grid.appendChild(col);
    }
    close(s);
  }
}

// ---------------------------------------------------------------- animaciones y portada

const MOTION = [
  ['Pasar el mouse por una carta de la mano', 'Sube, crece un 5 % y se inclina hacia el puntero; le corre un brillo', '0,16 a 0,2 s'],
  ['Cartas de la mano en reposo', 'Flotan apenas, cada una a su ritmo', 'ciclo de 4,2 s'],
  ['Elegir una carta (toque o teclas 1 a 4)', 'Sube con rebote y se ilumina el borde', '0,24 s'],
  ['Arrastrar una carta', 'Crece un 12 %, se ladea según la velocidad y se endereza al frenar; los montones se iluminan', 'mientras dura'],
  ['Soltar fuera de un montón o jugada inválida', 'Vuelve a su lugar con rebote; si era inválida, además tiembla', '0,3 s'],
  ['Jugar una carta', 'Vuela de la mano al montón y cae con rebote; el montón suelta una onda', '0,15 a 0,3 s + 0,36 s'],
  ['Reponer una carta', 'Sale del mazo, vuela a la mano y gira para mostrarse; el número del mazo late', '0,32 s'],
  ['Reparto inicial', 'Las cuatro cartas salen del mazo de a una', '70 ms entre cada una'],
  ['Chin', 'La mesa se sacude, el cartel entra de golpe y los montones vuelan al mazo de quien se los lleva', '0,5 s + 0,38 s'],
  ['Usar un power up', 'El ícono estalla y se apaga; el aviso entra con rebote', '0,4 s'],
  ['Botones', 'Suben y crecen al pasar el mouse; se aplastan al apretar', '0,2 s'],
  ['Cambio de pantalla', 'Los bloques suben de a uno', '0,42 s, 70 ms entre cada uno'],
  ['Inicio', 'Las letras del título caen de a una y el abanico de cartas se abre', '0,6 s + 0,8 s'],
];

async function motion() {
  await page('Animaciones', 6);
  const s = section('Animaciones', 'El rebote es siempre la misma curva: cubic-bezier(0.3, 1.6, 0.5, 1) (--spring en src/app.css). Con "reducir movimiento" activado en el sistema, las animaciones se apagan.', 1800);
  for (const [what, how, time] of MOTION) {
    const r = autoLayout('HORIZONTAL', { name: what, itemSpacing: 32 });
    r.fills = [];
    s.appendChild(r);
    fillWidth(r);
    const a = text(what, { font: FONT.semi, size: 20, width: 420, fill: solid('#f3d88c') });
    const b = text(how, { size: 20, width: 900 });
    const c = text(time, { size: 20, width: 260, fill: solid('#aa9762') });
    r.appendChild(a);
    r.appendChild(b);
    r.appendChild(c);
  }
  close(s);
}

async function cover() {
  const p = figma.root.children[0];
  p.name = 'Portada';
  await figma.setCurrentPageAsync(p);
  p.backgrounds = [solid('#0a1a19')];
  for (const n of [...p.children]) n.remove();
  const f = figma.createFrame();
  f.name = 'Portada';
  f.resize(1600, 900);
  await f.setFillStyleIdAsync(PAINTS['Mesa/Paño'].id);
  f.layoutMode = 'VERTICAL';
  f.primaryAxisAlignItems = 'CENTER';
  f.counterAxisAlignItems = 'CENTER';
  f.primaryAxisSizingMode = 'FIXED';
  f.counterAxisSizingMode = 'FIXED';
  f.itemSpacing = 24;
  const logo = text('CHIN', { font: FONT.display, size: 200, ls: 8 });
  await logo.setFillStyleIdAsync(PAINTS['Texto/Plata'].id);
  f.appendChild(logo);
  const sub = text('Grand Hotel', { font: FONT.display, size: 34, ls: 60, upper: true });
  await sub.setFillStyleIdAsync(PAINTS['Texto/Crema'].id);
  f.appendChild(sub);
  const fan = autoLayout('HORIZONTAL', { name: 'Abanico', itemSpacing: -40 });
  fan.fills = [];
  f.appendChild(fan);
  const pick = (set, v) => set.children.find((n) => n.name === `Valor=${v}`);
  const hand = [pick(C.set.Oro, 1), pick(C.set.Copa, 7), pick(C.set.Espada, 12), C.comodin, pick(C.set.Basto, 9)];
  hand.forEach((c, i) => {
    if (!c) return;
    const inst = c.createInstance();
    fan.appendChild(inst);
    inst.rotation = (2 - i) * 8;
  });
  const idx = text(
    'Fundamentos: colores, degradés, tipografía y medidas  ·  Cartas: las 48 cartas, comodín, reverso, mazo y piezas  ·  Componentes: botones, mesa, power ups, paneles y controles  ·  Pantallas: capturas de escritorio y celular  ·  Animaciones',
    { size: 20, width: 1200, align: 'CENTER', fill: solid('#efe9d6', 0.85) },
  );
  f.appendChild(idx);
  figma.viewport.scrollAndZoomIntoView([f]);
}

// ---------------------------------------------------------------- todo junto

figma.ui.onmessage = async (msg) => {
  if (msg.type !== 'build') return;
  try {
    const ok = await loadFonts();
    say(ok ? 'Tipografías: Limelight y Josefin Sans.' : 'Ojo: faltan Limelight o Josefin Sans; se usa Inter en su lugar.');
    say('Colores, degradés y tipografía…');
    await foundations();
    say('Cartas…');
    await cards();
    say('Componentes…');
    await ui();
    say('Animaciones…');
    await motion();
    if (msg.images && msg.images.length) {
      say('Pantallas…');
      await screens(msg.images);
    }
    await cover();
    say('Listo.');
    figma.notify('CHIN Grand Hotel: diseño armado');
  } catch (e) {
    say('Error: ' + (e && e.message ? e.message : e));
    figma.notify('Algo falló: ' + (e && e.message ? e.message : e), { error: true });
  }
};
