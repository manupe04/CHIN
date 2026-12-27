// Generates the perspective scene art: node scene.mjs <assets/scenery dir>
// Output: scene-{phone,wide}-{room,table}.svg (+ bottles/*.svg and props/*.svg sprites). Everything is placed on the
// art-pixel grid, stepped lines only (1:2 edges, converging plank seams), no gradients, no blur.
import { writeFileSync, mkdirSync } from 'node:fs';
import { C, WOOD, Pix, bay, dlvl, hash } from './pix.mjs';
import * as O from './objects.mjs';

const out = process.argv[2] || '.'; mkdirSync(`${out}/bottles`, { recursive: true }); mkdirSync(`${out}/props`, { recursive: true });
const FLOOR = [C.ink0, C.ink, '#4a3f2e', '#6b5a41', '#8c7a5a'];

const phone = {
  name: 'phone', W: 390, H: 844, R: 392, lampX: 195, cord: 52, counterTop: 316, tileTop: 258, shelfY: 300,
  t: { yf: 412, yn: 800, xfL: 70, xfR: 320, sl: 0.5, planW: 88, poolX: 195, poolY: 535, poolRx: 190, poolRy: 118, face: 24 },
  stools: [[40, 380, 408], [118, 380, 408], [272, 380, 408], [350, 380, 408]],
  decor: [['board', 8, 14, 100, 66], ['calendar', 122, 22], ['clock', 243, 34], ['picture', 276, 14, 58, 68], ['pennant', 4, 198, 58, 24], ['sign', 332, 200]],
  counter: [['siphon', 'M', 28], ['bottle', 'fernet', 'M', 48], ['bottle', 'chamuyo', 'M', 64], ['bottle', 'malbec', 'M', 326], ['bottle', 'vermut', 'M', 344], ['siphon', 'M', 364]],
  shelfBottles: true,
  props: [
    ['bottle', 'fernet', 'S', 82, 446], ['bottle', 'chamuyo', 'S', 95, 450], ['dama', 'S', 116, 456],
    ['bottle', 'malbec', 'S', 274, 452], ['bottle', 'vermut', 'S', 288, 450], ['siphon', 'S', 306, 456],
    ['cruets', 172, 458], ['ashtray', 198, 464], ['napkins', 224, 458],
    ['peng', 'M', 28, 584], ['tumbler', 46, 616], ['bottle', 'malbec', 'L', 352, 566], ['copa', 370, 604], ['chopp', 350, 618],
    ['scorepad', 28, 706], ['peanuts', 362, 706],
  ],
};
const wide = {
  name: 'wide', W: 720, H: 450, R: 214, lampX: 360, cord: 6, counterTop: 186, tileTop: 146, shelfY: 180,
  t: { yf: 228, yn: 424, xfL: 210, xfR: 510, sl: 0.8, planW: 84, poolX: 360, poolY: 312, poolRx: 200, poolRy: 78, face: 16 },
  stools: [[70, 198, 224], [150, 198, 224], [570, 198, 224], [650, 198, 224]],
  decor: [['board', 24, 14, 108, 70], ['calendar', 154, 22], ['clock', 556, 36], ['picture', 600, 12, 58, 68], ['pennant', 20, 112, 62, 26], ['sign', 640, 114]],
  counter: [['siphon', 'M', 40], ['bottle', 'fernet', 'M', 60], ['bottle', 'chamuyo', 'M', 76], ['bottle', 'malbec', 'M', 640], ['bottle', 'vermut', 'M', 658], ['siphon', 'M', 680]],
  shelfBottles: true,
  props: [
    ['bottle', 'fernet', 'S', 226, 248], ['bottle', 'chamuyo', 'S', 240, 251], ['dama', 'S', 258, 254],
    ['bottle', 'malbec', 'S', 462, 251], ['bottle', 'vermut', 'S', 476, 248], ['siphon', 'S', 494, 254],
    ['cruets', 334, 241], ['ashtray', 362, 243], ['napkins', 390, 241],
    ['dama', 'L', 168, 318], ['peng', 'L', 140, 352], ['tumbler', 198, 340], ['copa', 206, 304],
    ['bottle', 'malbec', 'L', 560, 322], ['bottle', 'fernet', 'L', 584, 344], ['chopp', 528, 316], ['cortado', 536, 360],
    ['scorepad', 116, 406], ['peanuts', 604, 406],
  ],
};

const stagePhone = {
  name: 'stage-phone', W: 390, H: 844, R: 268, lampX: 195, cord: 6, counterTop: 192, tileTop: 134, shelfY: 176,
  t: { yf: 288, yn: 800, xfL: 70, xfR: 320, sl: 0.5, planW: 88, poolX: 195, poolY: 540, poolRx: 200, poolRy: 130, face: 24 },
  stools: [[40, 256, 284], [350, 256, 284]],
  decor: [['board', 8, 64, 100, 60], ['calendar', 122, 66], ['clock', 243, 94], ['picture', 276, 62, 58, 68], ['sign', 334, 88]],
  counter: phone.counter, shelfBottles: true,
  props: [
    ['bottle', 'fernet', 'S', 80, 334], ['bottle', 'mufa', 'S', 93, 338], ['dama', 'S', 112, 344],
    ['bottle', 'malbec', 'S', 278, 340], ['bottle', 'vermut', 'S', 292, 336], ['siphon', 'S', 310, 342],
    ['peng', 'M', 22, 474], ['tumbler', 22, 528], ['bottle', 'malbec', 'M', 368, 486], ['copa', 368, 530], ['chopp', 354, 574],
    ['scorepad', 28, 652], ['peanuts', 362, 652],
  ],
};
const stageWide = {
  name: 'stage-wide', W: 720, H: 450, R: 150, lampX: 360, cord: 4, counterTop: 122, tileTop: 84, shelfY: 116,
  t: { yf: 164, yn: 424, xfL: 220, xfR: 500, sl: 0.8, planW: 84, poolX: 360, poolY: 300, poolRx: 230, poolRy: 90, face: 16 },
  decor: [['board', 186, 10, 96, 58], ['calendar', 298, 14], ['clock', 436, 36], ['picture', 468, 8, 52, 62], ['sign', 548, 34], ['pennant', 8, 64, 52, 18]],
  counter: [['siphon', 'M', 40], ['bottle', 'fernet', 'M', 60], ['bottle', 'chamuyo', 'M', 76], ['bottle', 'malbec', 'M', 640], ['bottle', 'vermut', 'M', 658], ['siphon', 'M', 680]],
  shelfBottles: true,
  props: [
    ['bottle', 'fernet', 'S', 236, 188], ['bottle', 'mufa', 'S', 249, 191], ['dama', 'S', 266, 194],
    ['bottle', 'malbec', 'S', 456, 191], ['bottle', 'vermut', 'S', 470, 188], ['siphon', 'S', 488, 194],
    ['dama', 'L', 126, 326], ['peng', 'L', 108, 366], ['tumbler', 168, 356], ['copa', 158, 296],
    ['bottle', 'malbec', 'L', 596, 326], ['chopp', 566, 366], ['cortado', 620, 392], ['peanuts', 90, 414],
  ],
};

// ---------- room ----------
function wall(p, c) {
  for (let y = 0; y < c.R; y++) for (let x = 0; x < c.W; x++) {
    let col = (x % 24 === 23 || y % 24 === 23) ? C.wj : C.w800;
    const h = hash(x * 7919 + y * 104729);
    if (h < 0.006) col = C.w900; else if (h > 0.996) col = C.w700;
    if (y < 30 && bay(x, y) < ((30 - y) / 30) * 0.9) col = C.w900;
    p.set(x, y, col);
  }
  // plaster glow from the lamp: dithered ellipse in three steps
  const gx = c.lampX, gy = c.cord + 62, rx = c.W * 0.46, ry = 108;
  for (let y = 0; y < c.R; y++) for (let x = 0; x < c.W; x++) {
    const d = ((x - gx) / rx) ** 2 + ((y - gy) / ry) ** 2; if (d >= 1) continue;
    const l = dlvl(2.3 * (1 - d), x, y), cur = p.get(x, y);
    if (cur === C.w900 || cur === C.wj || cur === C.w800 || cur === C.w700) p.set(x, y, [cur, C.w700, C.w600][Math.min(l, 2)] === cur ? cur : [cur, C.w700, C.w600][Math.min(l, 2)]);
  }
}
function lamp(p, c) {
  const cx = c.lampX; p.rect(cx - 1, 0, 2, c.cord, C.ink0); p.vl(cx - 1, 0, c.cord, C.d700);
  const y0 = c.cord; p.rect(cx - 2, y0, 4, 6, C.ink0); p.rect(cx - 1, y0 + 1, 2, 4, C.d700);
  const bell = [10, 14, 18, 22, 26, 30, 34, 36, 38]; let y = y0 + 6;
  for (const w of bell) { p.rect(cx - w / 2 - 1, y, w + 2, 2, C.ink0); y += 2; }
  y = y0 + 6;
  for (const w of bell) { p.rect(cx - w / 2, y, w, 2, C.n700); p.rect(cx - w / 2, y, 2, 2, C.n500); p.rect(cx + w / 2 - 4, y, 4, 2, C.n900); p.rect(cx + w / 2 - 6, y, 2, 2, '#1f5e2a'); y += 2; }
  p.rect(cx - 21, y, 42, 4, C.ink0); p.rect(cx - 20, y + 1, 40, 2, C.g600);
  p.rect(cx - 12, y + 4, 24, 8, C.ink0); p.rect(cx - 11, y + 5, 22, 6, C.g500); p.rect(cx - 7, y + 6, 14, 4, C.g100); p.rect(cx - 3, y + 7, 6, 2, C.b100);
}
function frame(p, x, y, w, h, hi, mid, lo) {
  p.rect(x - 1, y - 1, w + 2, h + 2, C.ink0); p.rect(x, y, w, h, mid);
  p.hl(x, y, w, hi); p.vl(x, y, h, hi); p.hl(x, y + h - 1, w, lo); p.vl(x + w - 1, y, h, lo);
}
function board(p, x, y, w, h) { // chalkboard menu
  frame(p, x, y, w, h, C.d300, C.d500, C.d900); p.rect(x + 1, y + 1, w - 2, h - 2, C.d500); p.rect(x + 3, y + 3, w - 6, h - 6, C.ink0); p.rect(x + 4, y + 4, w - 8, h - 8, C.s800);
  for (let j = 0; j < h - 8; j++) for (let i = 0; i < w - 8; i++) if (hash(i * 31 + j * 57 + x) > 0.965) p.set(x + 4 + i, y + 4 + j, C.s700);
  p.text('MENU', x + Math.floor(w / 2) - 7, y + 7, C.g500); p.hl(x + 8, y + 14, w - 16, C.chalkd);
  const rows = [['MILA', '30'], ['FLAN', '12'], ['FERNET', '9'], ['SODA', '3']];
  rows.slice(0, Math.floor((h - 24) / 8)).forEach(([a, b], i) => { const ty = y + 18 + i * 8; p.text(a, x + 8, ty, C.chalk); const e = a.length * 4 + x + 8; for (let q = e + 1; q < x + w - 18; q += 2) p.set(q, ty + 4, C.chalkd); p.text(b, x + w - 8 - b.length * 4 + 1, ty, C.chalk); });
}
function calendar(p, x, y) {
  p.rect(x - 1, y - 1, 38, 50, C.ink0); p.rect(x, y, 36, 48, C.b200); p.rect(x, y, 36, 12, C.r700); p.hl(x, y, 36, C.r600);
  p.text('DIC', x + 12, y + 3, C.b100); p.text('22', x + 14, y + 20, C.ink);
  p.hl(x + 3, y + 36, 30, C.b300); p.hl(x + 3, y + 40, 30, C.b300); p.hl(x + 3, y + 44, 20, C.b300);
  p.rect(x + 16, y - 4, 4, 5, C.ink0); p.rect(x + 17, y - 3, 2, 3, C.steel);
  p.vl(x + 35, y + 12, 36, C.b300);
}
function clock(p, cx, cy) {
  p.ellipse(cx, cy, 13, 13, C.d500, C.ink0); p.ellipse(cx, cy, 11, 11, C.d700); p.ellipse(cx, cy, 9, 9, C.b200, C.ink0);
  p.rect(cx - 1, cy - 8, 2, 2, C.ink); p.rect(cx - 1, cy + 6, 2, 2, C.ink); p.rect(cx - 8, cy - 1, 2, 2, C.ink); p.rect(cx + 6, cy - 1, 2, 2, C.ink);
  p.line(cx, cy, cx - 3, cy - 3, C.ink0); p.line(cx, cy, cx + 4, cy - 4, C.ink0); p.set(cx, cy, C.r700); p.hl(cx - 7, cy - 11, 4, C.d300);
}
function picture(p, x, y, w, h) { // framed night view of the Obelisco (no brand, no logo)
  frame(p, x, y, w, h, C.g500, C.g600, C.g700); p.rect(x + 3, y + 3, w - 6, h - 6, C.b300); p.rect(x + 5, y + 5, w - 10, h - 10, C.ink0);
  const ix = x + 6, iy = y + 6, iw = w - 12, ih = h - 12; p.rect(ix, iy, iw, ih, C.u900);
  for (let j = 0; j < ih; j++) for (let i = 0; i < iw; i++) if (j > ih * 0.55 && bay(i, j) < (j - ih * 0.55) / (ih * 0.45) * 0.6) p.set(ix + i, iy + j, C.u500);
  const cx = ix + Math.floor(iw / 2) + 2, base = iy + ih - 6;
  for (let r = 0; r < 34; r++) { const hw = r < 3 ? 0 : 1 + Math.floor((r - 3) / 7); p.rect(cx - hw - 1, base - 34 + r, 2 * hw + 2, 1, C.b300); p.set(cx - hw - 1, base - 34 + r, C.b100); }
  p.rect(cx - 1, base - 36, 2, 2, C.b100);
  p.rect(ix, base, iw, 6, C.ink0); p.hl(ix, base, iw, C.n900);
  for (let i = 0; i < 6; i++) p.set(ix + 3 + i * 7, iy + 4 + (i * 5) % 11, C.b100);
  p.ellipse(ix + 8, iy + 10, 3, 3, C.g100);
}
function pennant(p, x, y, len, h) { // soccer pennant, invented colours, no real crest
  p.rect(x, y - 2, 3, h + 4, C.ink0); p.rect(x, y - 2, 2, h + 4, C.d500);
  for (let r = 0; r < h; r++) { const w = Math.round(len * (1 - Math.abs(r - h / 2 + 0.5) / (h / 2))); p.rect(x + 3, y + r, Math.max(2, w), 1, C.r700); }
  for (let r = 0; r < h; r++) { const w = Math.round(len * (1 - Math.abs(r - h / 2 + 0.5) / (h / 2))); if (r === 7 || r === 8 || r === h - 8 || r === h - 9) p.hl(x + 3, y + r, Math.max(2, w), C.b200); p.set(x + 3 + Math.max(2, w), y + r, C.ink0); p.set(x + 3, y + r, C.r600); }
  p.rect(x + 8, y + Math.floor(h / 2) - 2, 5, 4, C.g500); p.set(x + 10, y + Math.floor(h / 2) - 3, C.g500); p.set(x + 10, y + Math.floor(h / 2) + 2, C.g500);
}
function sign(p, x, y) { // "NO SE FIA" wooden plaque
  frame(p, x, y, 52, 24, C.d300, C.d700, C.d900); p.rect(x + 2, y + 2, 48, 20, C.b300); p.rect(x + 2, y + 2, 48, 1, C.b400);
  p.text('NO SE', x + 15, y + 5, C.r900); p.text('FIA', x + 21, y + 13, C.r900); p.rect(x + 4, y + 4, 1, 1, C.ink); p.rect(x + 47, y + 4, 1, 1, C.ink); p.rect(x + 4, y + 18, 1, 1, C.ink); p.rect(x + 47, y + 18, 1, 1, C.ink);
}
function backBar(p, c) {
  // tile wainscot (azulejo band), rail, shelf with bottles
  for (let y = c.tileTop; y < c.counterTop; y++) for (let x = 0; x < c.W; x++) {
    const tx = (x + (Math.floor((y - c.tileTop) / 8) % 2) * 7) % 14, ty = (y - c.tileTop) % 8; let col = C.n900;
    if (tx === 13 || ty === 7) col = C.w900; else if (ty === 0 || tx === 0) col = C.n700;
    if (hash(x * 13 + y * 29) > 0.97) col = C.n700;
    p.set(x, y, col);
  }
  p.rect(0, c.tileTop - 3, c.W, 3, C.d700); p.hl(0, c.tileTop - 3, c.W, C.d300); p.hl(0, c.tileTop - 1, c.W, C.d900); p.hl(0, c.tileTop - 4, c.W, C.ink0);
  const sy = c.shelfY;
  p.hl(0, sy + 4, c.W, C.ink0); p.rect(0, sy, c.W, 4, C.d700); p.hl(0, sy, c.W, C.d300); p.hl(0, sy + 1, c.W, C.d500); p.hl(0, sy + 3, c.W, C.d900);
  p.hl(0, sy + 5, c.W, C.ink0); for (let x = 0; x < c.W; x++) if (bay(x, 1) < 0.5) p.set(x, sy + 5, C.ink0); // cast shadow, dithered
  for (let x = 14; x < c.W; x += 60) { p.rect(x, sy + 4, 3, 5, C.ink0); p.rect(x, sy + 4, 2, 4, C.d500); }
  const seq = ['fernet', 'chamuyo', 'malbec', 'siphon', 'vermut', 'mufa', 'dama', 'fernet', 'malbec', 'chamuyo', 'vermut', 'siphon'];
  let i = 0; for (let x = 10; x < c.W - 6; x += 13 + Math.floor(hash(x) * 6)) {
    const k = seq[i++ % seq.length];
    if (k === 'siphon') { O.siphon(p, 'S', x + 4, sy - 1); x += 3; } else if (k === 'dama') { O.damajuana(p, 'S', x + 6, sy - 1); x += 8; } else O.bottle(p, k, 'S', x + 4, sy - 1);
  }
}
function counter(p, c) {
  const y0 = c.counterTop, fh = c.R - y0 - 6;
  p.hl(0, y0 - 1, c.W, C.ink0); p.hl(0, y0, c.W, C.d300); p.rect(0, y0 + 1, c.W, 2, C.d500); p.rect(0, y0 + 3, c.W, 2, C.d700); p.hl(0, y0 + 5, c.W, C.ink0);
  for (let y = y0 + 6; y < c.R; y++) for (let x = 0; x < c.W; x++) p.set(x, y, C.d800);
  for (let x = 0; x < c.W; x += 44) { // framed panels between posts
    p.rect(x, y0 + 6, 3, fh, C.d900); const m = fh > 40 ? 10 : 3; p.rect(x + 6, y0 + m, 32, fh - 2 * m, C.d700);
    p.hl(x + 6, y0 + m, 32, C.d600); p.vl(x + 6, y0 + m, fh - 2 * m, C.d600); p.hl(x + 6, y0 + fh - m - 1, 32, C.d900); p.vl(x + 37, y0 + m, fh - 2 * m, C.d900);
    if (fh > 40) { p.rect(x + 8, y0 + 12, 28, fh - 24, C.d800); p.hl(x + 8, y0 + 12, 28, C.d900); }
  }
  const ry = c.R - 22; p.hl(0, ry, c.W, C.ink0); p.hl(0, ry + 1, c.W, C.g100); p.rect(0, ry + 2, c.W, 2, C.g600); p.hl(0, ry + 4, c.W, C.g700); p.hl(0, ry + 5, c.W, C.ink0);
  for (let x = 20; x < c.W; x += 88) { p.rect(x, ry + 5, 3, 12, C.ink0); p.rect(x, ry + 5, 2, 11, C.g700); }
  p.rect(0, c.R - 5, c.W, 5, C.ink0); p.hl(0, c.R - 5, c.W, C.d900);
  for (const it of c.counter) {
    const by = y0 - 1;
    if (it[0] === 'siphon') O.siphon(p, it[1], it[2], by); else O.bottle(p, it[1], it[2], it[3], by);
  }
}

// ---------- floor and table ----------
const tableEdges = (c) => { const t = c.t; return { xl: (y) => t.xfL - (y - t.yf) * t.sl, xr: (y) => t.xfR + (y - t.yf) * t.sl, vy: t.yf - (c.lampX - t.xfL) / t.sl }; };
function floor(p, c) {
  const t = c.t, { xl, xr, vy } = tableEdges(c), K1 = (c.R - vy) / 28, K2 = (c.R - vy) ** 2 / 9, front = t.yn + t.face;
  for (let y = c.R; y < c.H; y++) for (let x = 0; x < c.W; x++) {
    const dy = y - vy, col = Math.floor(((x - c.lampX) / dy) * K1), row = Math.floor(K2 / dy), tile = (col + row) & 1;
    let f = tile ? 1.8 : 0.9; // lit tile / dark tile, as a float in FLOOR
    if (y < t.yf) f -= 0.9 * (1 - (y - c.R) / (t.yf - c.R)); // dark under the bar
    const dx = y >= t.yf && y < front ? Math.max(xl(y) - x, x - xr(y)) : -1;
    if (dx > -1e9 && y >= t.yf && y < front) f -= Math.max(0, 1 - dx / 34) * 3.2;
    if (y >= front - 2) f -= 3; // under the table front: black
    f -= 0.6 * Math.max(0, 1 - Math.abs(x - c.lampX) / (c.W * 0.5)) * 0 - 0; // reserved
    p.set(x, y, FLOOR[Math.max(0, Math.min(4, dlvl(f, x, y)))]);
  }
}
function table(p, c) {
  const t = c.t, { xl, xr, vy } = tableEdges(c), yn = t.yn, cx = c.lampX, span = yn - vy;
  for (let y = t.yf; y < yn; y++) {
    const a = Math.round(xl(y)), b = Math.round(xr(y)), sx = t.planW * (y - vy) / span;
    for (let x = a; x < b; x++) {
      const u = ((x + 0.5 - cx) / (y - vy)) * span, q = u / t.planW + 0.5, k = Math.floor(q), pos = (q - k) * sx;
      const tone = hash(k + 31) < 0.35 ? 1 : 0;
      let lvl = 0; const d = ((x - t.poolX) / t.poolRx) ** 2 + ((y - t.poolY) / t.poolRy) ** 2;
      if (d < 1) lvl = dlvl(4.2 * (1 - d), x, y);
      let s = 1 + tone + lvl;
      if (y < t.yf + 16 && bay(x, y) > (y - t.yf) / 16) s -= 1; // far end fades into shade
      s = Math.max(0, Math.min(5, s));
      let col = WOOD[s];
      if (pos < 1) col = C.ink0;                                   // seam
      else if (pos < 2) col = WOOD[Math.min(6, s + 1)];             // lit plank edge
      else if (pos > sx - 1.2 && sx > 6) col = WOOD[Math.max(0, s - 1)];
      else {
        for (let g = 0; g < 3; g++) { // grain lines converge with the seams
          const gq = 0.18 + g * 0.3 + hash(k * 5 + g) * 0.1;
          if (Math.abs(pos - gq * sx) < 0.5 && ((y * 7 + k * 13 + g * 5) % 14) < 8) col = WOOD[Math.max(0, s - 1)];
        }
        const yj = t.yf + 24 + hash(k * 3 + 7) * (yn - t.yf - 60); // butt joint across this plank
        if (Math.floor(yj) === y) col = C.d900; else if (Math.floor(yj) + 1 === y) col = WOOD[Math.min(6, s + 1)];
        if (hash(x * 31 + y * 17) > 0.994) col = WOOD[Math.min(6, s + 1)]; // flecks
      }
      if (y === t.yf) col = WOOD[Math.min(6, s + 3)]; else if (y === t.yf + 1) col = WOOD[Math.min(6, s + 2)];
      else if (x < a + 1) col = WOOD[Math.min(6, s + 3)]; else if (x < a + 2) col = WOOD[Math.min(6, s + 2)];
      else if (x >= b - 1) col = WOOD[Math.min(6, s + 3)]; else if (x >= b - 2) col = WOOD[Math.min(6, s + 1)];
      p.set(x, y, col);
    }
    p.set(a - 1, y, C.ink0); p.set(a - 2, y, C.ink0); p.set(b, y, C.ink0); p.set(b + 1, y, C.ink0);
  }
  const a0 = Math.round(xl(t.yf)), b0 = Math.round(xr(t.yf)); p.hl(a0 - 2, t.yf - 1, b0 - a0 + 4, C.ink0);
  // near edge: lip, thickness (front face with board ends), hard shadow under it
  const a1 = Math.round(xl(yn)), b1 = Math.round(xr(yn));
  p.hl(a1 - 1, yn, b1 - a1 + 2, C.ink0); p.hl(a1, yn + 1, b1 - a1, C.d300); p.hl(a1, yn + 2, b1 - a1, C.d500); p.hl(a1, yn + 3, b1 - a1, C.d600);
  for (let y = yn + 4; y < yn + t.face; y++) for (let x = a1; x < b1; x++) {
    let col = y < yn + 4 + (t.face - 8) / 2 ? C.d700 : C.d800; if (y >= yn + t.face - 4) col = C.d900;
    if ((x - a1) % 96 === 0) col = C.ink0; else if ((x - a1) % 96 === 1) col = C.d600;
    if (hash(x * 13 + y * 7) > 0.985) col = C.d600;
    p.set(x, y, col);
  }
  p.hl(a1, yn + t.face, b1 - a1, C.ink0); p.vl(a1 - 1, yn, t.face + 1, C.ink0); p.vl(b1, yn, t.face + 1, C.ink0);
  p.vl(a1, yn + 4, t.face - 4, C.d500); p.vl(b1 - 1, yn + 4, t.face - 4, C.d900);
}
function stool(p, cx, seat, floorY) { // bar stool: red cushion, steel pole, foot ring
  p.rect(cx - 2, seat + 6, 5, floorY - seat - 6, C.ink0); p.rect(cx - 1, seat + 6, 3, floorY - seat - 6, C.steel); p.vl(cx - 1, seat + 6, floorY - seat - 6, C.b100); p.vl(cx + 1, seat + 6, floorY - seat - 6, C.steeld);
  p.ellipse(cx, floorY, 10, 3, C.steeld, C.ink0); p.ellipse(cx, floorY - 1, 8, 2, C.steel); p.hl(cx - 6, floorY - 1, 5, C.b100);
  p.ellipse(cx, seat + Math.round((floorY - seat) * 0.6), 8, 2, null, C.ink0);
  p.ellipse(cx, seat + 3, 11, 4, C.r900, C.ink0); p.rect(cx - 11, seat, 23, 4, C.r900);
  p.ellipse(cx, seat, 11, 4, C.r700, C.ink0); p.ellipse(cx - 2, seat - 1, 7, 2, C.r500); p.hl(cx - 6, seat - 2, 5, C.r100);
}
function knots(p, c) {
  for (const [x, y] of c.knots || []) for (let j = -4; j <= 4; j++) for (let i = -7; i <= 7; i++) {
    const d = (i * i) / 49 + (j * j) / 16, col = p.get(x + i, y + j); if (!col || !WOOD.includes(col)) continue;
    if (d < 0.1) p.set(x + i, y + j, O.darken(col, 2)); else if (d > 0.35 && d < 0.5) p.set(x + i, y + j, O.darken(col, 1)); else if (d > 0.75 && d < 0.95) p.set(x + i, y + j, O.darken(col, 1));
  }
}
function stains(p, c) { // glass rings and a burn mark on the wood: stepped ellipses one step darker
  for (const [x, y, rx, ry] of c.stains) for (let j = -ry - 1; j <= ry + 1; j++) for (let i = -rx - 1; i <= rx + 1; i++) {
    const d = (i * i) / (rx * rx) + (j * j) / (ry * ry), e = (i * i) / ((rx - 1.4) ** 2) + (j * j) / ((ry - 0.9) ** 2);
    if (d <= 1.15 && e >= 1) { const col = p.get(x + i, y + j); if (col && WOOD.includes(col)) p.set(x + i, y + j, O.darken(col, 1)); }
  }
}
function placeProps(p, c) {
  const ordered = [...c.props].sort((a, b) => a[a.length - 1] - b[b.length - 1]);
  for (const it of ordered) {
    const kind = it[0], by = it[it.length - 1], cx = it[it.length - 2], dir = cx < c.lampX ? -1 : 1;
    const sz = { bottle: it[2], dama: it[1], siphon: it[1], peng: it[1] }[kind];
    const half = { S: 5, M: 7, L: 9 }[sz] || 12, tall = { S: 4, M: 6, L: 8 }[sz] || 5;
    O.shadow(p, cx + dir * Math.round(tall * 0.8), by, half + tall, kind === 'scorepad' ? 3 : 3);
    if (kind === 'bottle') O.bottle(p, it[1], it[2], cx, by); else if (kind === 'siphon') O.siphon(p, it[1], cx, by);
    else if (kind === 'dama') O.damajuana(p, it[1], cx, by); else if (kind === 'peng') O.penguin(p, it[1], cx, by);
    else O[{ cruets: 'cruets', napkins: 'napkins', ashtray: 'ashtray', peanuts: 'peanuts', scorepad: 'scorepad', tumbler: 'tumbler', chopp: 'chopp', copa: 'copa', cortado: 'cortado' }[kind]](p, cx, by);
  }
}

function build(c) {
  const p = new Pix(c.W, c.H);
  wall(p, c); for (const d of c.decor) ({ board, calendar, clock, picture, pennant, sign })[d[0]](p, ...d.slice(1));
  backBar(p, c); counter(p, c); lamp(p, c); floor(p, c); for (const st of c.stools || []) stool(p, ...st); table(p, c); stains(p, c); knots(p, c); placeProps(p, c);
  return p;
}
stagePhone.stains = [[150, 330, 8, 3], [260, 420, 8, 3], [120, 610, 9, 3]];
stageWide.stains = [[260, 210, 8, 3], [470, 330, 7, 3]];
phone.knots = [[110, 560], [286, 628], [150, 740]]; wide.knots = [[300, 380], [440, 262]]; stagePhone.knots = [[120, 400], [270, 700]]; stageWide.knots = [[250, 360]];
phone.stains = [[132, 438, 9, 3], [268, 520, 8, 3], [118, 660, 9, 3], [300, 680, 7, 3]];
wide.stains = [[250, 270, 8, 3], [480, 296, 7, 3], [190, 380, 8, 3]];
for (const c of [phone, wide, stagePhone, stageWide]) {
  const p = build(c);
  writeFileSync(`${out}/scene-${c.name}-room.svg`, p.svg(0, 0, c.W, c.R));
  writeFileSync(`${out}/scene-${c.name}-table.svg`, p.svg(0, c.R, c.W, c.H - c.R));
}

// ---------- individual sprites (size L, on transparent background) ----------
function sprite(file, w, h, draw) { const p = new Pix(w, h); draw(p); writeFileSync(`${out}/${file}`, p.svg()); }
const bm = { fernet: 'fernet-bronca', chamuyo: 'cerveza-chamuyo', mufa: 'birra-mufa', malbec: 'malbec-don-fulano', vermut: 'vermut-palermo' };
for (const [k, f] of Object.entries(bm)) sprite(`bottles/${f}.svg`, 20, 50, (p) => O.bottle(p, k, 'L', 10, 47));
sprite('bottles/sifon-chispa.svg', 28, 50, (p) => O.siphon(p, 'L', 10, 47));
sprite('bottles/damajuana-vino-de-la-casa.svg', 34, 54, (p) => O.damajuana(p, 'L', 17, 51));
sprite('bottles/jarra-pinguino.svg', 28, 36, (p) => O.penguin(p, 'L', 14, 31));
sprite('props/vaso-fernet.svg', 16, 28, (p) => O.tumbler(p, 8, 25));
sprite('props/chopp.svg', 20, 20, (p) => O.chopp(p, 8, 17));
sprite('props/copa-vino.svg', 14, 20, (p) => O.copa(p, 7, 17));
sprite('props/cortado.svg', 28, 24, (p) => O.cortado(p, 14, 21));
sprite('props/cenicero.svg', 28, 24, (p) => O.ashtray(p, 14, 21));
sprite('props/mani.svg', 28, 16, (p) => O.peanuts(p, 14, 13));
sprite('props/anotador.svg', 36, 22, (p) => O.scorepad(p, 15, 19));
console.log('scene ok');
