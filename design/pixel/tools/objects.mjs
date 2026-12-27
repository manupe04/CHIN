// Bottles and table props, drawn pixel by pixel. All names and labels are invented parodies: category cues only
// (colour blocking, label shape), never a real brand name or logo.
import { C, WOOD } from './pix.mjs';

export const SIZES = { L: { H: 44, bw: 14, nw: 4 }, M: { H: 34, bw: 10, nw: 4 }, S: { H: 26, bw: 8, nw: 2 } };

// Each kind: glass colours, cap, silhouette fractions and the label recipe.
export const KINDS = {
  fernet: { name: 'Fernet Bronca', body: C.ink, hi: C.d600, sh: C.ink0, spec: C.d500, cap: C.g600, caph: C.g500, nhF: 0.26, shF: 0.12, bwAdd: 0,
    collar: C.g600, label: { y0: 0.5, y1: 0.88, bg: C.b200, border: C.g600, band: C.r700, glyph: 'B', gc: C.r700 } },
  chamuyo: { name: 'Cerveza Chamuyo', neck: C.u500, body: C.g700, hi: C.g600, sh: C.d800, spec: C.g500, cap: C.u900, caph: C.u500, nhF: 0.3, shF: 0.14, bwAdd: 0,
    label: { y0: 0.48, y1: 0.8, bg: C.b100, border: C.u900, band: C.u500, glyph: 'C', gc: C.u900 } },
  mufa: { name: 'Birra Mufa', neck: C.g500, body: C.n900, hi: C.n700, sh: C.ink0, spec: C.n500, cap: C.r700, caph: C.r500, nhF: 0.3, shF: 0.14, bwAdd: 0,
    label: { y0: 0.48, y1: 0.8, bg: C.r700, border: C.g600, band: C.g500, glyph: 'M', gc: C.g500 } },
  malbec: { name: 'Malbec Don Fulano', body: '#10301a', hi: C.n700, sh: C.ink0, spec: C.n500, cap: C.r900, caph: C.r700, nhF: 0.36, shF: 0.1, bwAdd: 0, foil: true,
    label: { y0: 0.56, y1: 0.9, bg: C.b200, border: C.r900, band: C.r900, glyph: 'D', gc: C.r900, grapes: true } },
  vermut: { name: 'Vermut Palermo', body: C.r900, hi: C.r700, sh: C.ink0, spec: C.r500, cap: C.g600, caph: C.g500, nhF: 0.2, shF: 0.14, bwAdd: 2,
    label: { y0: 0.44, y1: 0.84, bg: C.b300, border: C.g700, band: C.r700, glyph: 'V', gc: C.r900 } },
};

export function darken(c, n = 2) { const i = WOOD.indexOf(c); return i >= 0 ? WOOD[Math.max(0, i - n)] : C.ink0; }
export function shadow(p, cx, by, rx, ry, n = 2) { // hard cast shadow: remaps what is already under it one or two ramp steps darker
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) {
    const c = p.get(cx + x, by + y); if (c) p.set(cx + x, by + y, darken(c, n));
  }
}

export function bottleSize(kind, size) {
  const s = SIZES[size], k = KINDS[kind];
  return { H: s.H, bw: s.bw + (k.bwAdd || 0), nw: s.nw };
}

// cx = centre x, by = y of the bottom pixel row (the bottle stands on by).
export function bottle(p, kind, size, cx, by) {
  const k = KINDS[kind], { H, bw, nw } = bottleSize(kind, size);
  const y0 = by - H + 1, nh = Math.round(H * k.nhF), sh = Math.max(2, Math.round(H * k.shF));
  const widths = [];
  for (let r = 0; r < H; r++) {
    let w;
    if (r < 3) w = nw + 2; else if (r < nh) w = nw;
    else if (r < nh + sh) w = nw + 2 * Math.round(((r - nh + 1) / sh) * ((bw - nw) / 2)); else w = bw;
    if (r === H - 1) w = bw - 2;
    widths.push(w);
  }
  p.rect(cx - widths[0] / 2 - 1, y0 - 1, widths[0] + 2, 1, C.ink0);
  for (let r = 0; r < H; r++) p.rect(cx - widths[r] / 2 - 1, y0 + r, widths[r] + 2, 1, C.ink0);
  p.rect(cx - widths[H - 1] / 2 - 1, by + 1, widths[H - 1] + 2, 1, C.ink0);
  for (let r = 0; r < H; r++) {
    const w = widths[r], l = cx - w / 2;
    if (r < 3) { p.rect(l, y0 + r, w, 1, k.cap); p.set(l, y0 + r, k.caph); continue; }
    p.rect(l, y0 + r, w, 1, k.body);
    if (r < H - 1) p.set(l, y0 + r, k.hi);
    if (r >= nh) { p.set(l + w - 1, y0 + r, k.sh); if (size === 'L' && w > 10) p.set(l + w - 2, y0 + r, k.sh); }
  }
  if (k.foil) p.rect(cx - nw / 2, y0 + 3, nw, Math.max(1, nh - 5), k.cap); // capsule over the neck
  if (k.collar) p.rect(cx - nw / 2, y0 + nh - 3, nw, 2, k.collar);
  // specular streak on the shoulder and body
  const sx = cx - bw / 2 + 2;
  p.vl(sx, y0 + nh + sh, Math.max(3, Math.round(H * 0.18)), k.spec);
  if (size !== 'S') { p.vl(cx - nw / 2, y0 + 4, Math.max(2, nh - 4), k.spec); p.hl(cx - bw / 2 + 1, by - 1, bw - 3, k.sh); } // neck glint, darker base
  if (k.neck && size !== 'S') { p.rect(cx - nw / 2, y0 + nh - 4, nw, 2, k.neck); p.hl(cx - nw / 2, y0 + nh - 5, nw, C.ink0); } // neck label
  // label
  const lb = k.label, ly0 = y0 + Math.round(H * lb.y0), ly1 = y0 + Math.round(H * lb.y1), lx = cx - bw / 2 + 1, lw = bw - 2, lh = ly1 - ly0;
  p.rect(lx, ly0, lw, lh, lb.bg);
  p.hl(lx, ly0, lw, lb.border); p.hl(lx, ly1 - 1, lw, lb.border); p.hl(lx, ly1, lw, k.sh);
  p.set(lx, ly0, k.body); p.set(lx + lw - 1, ly0, k.body); // rounded label corners
  if (size === 'L' && lh >= 11) {
    p.hl(lx, ly0 + 1, lw, lb.band);
    p.text(lb.glyph, cx - 1 - (bw > 12 ? 0 : 0), ly0 + 3, lb.gc);
    if (lb.grapes) { p.set(cx - 1, ly1 - 4, C.r700); p.set(cx, ly1 - 4, C.r700); p.set(cx + 1, ly1 - 4, C.r700); p.set(cx, ly1 - 3, C.r700); }
    else p.hl(lx, ly1 - 3, lw, lb.band);
    if (lh >= 13) for (let x = lx + 1; x < lx + lw - 1; x += 2) p.set(x, ly0 + 9, lb.gc); // small print
  } else {
    p.hl(lx, ly0 + Math.floor(lh / 2), lw, lb.band);
    if (lh >= 7) p.rect(cx - 1, ly0 + 2, 2, 2, lb.gc);
  }
  return { top: y0, h: H, w: bw };
}

// Soda siphon: glass body, steel head with lever and spout, label band reading SODA.
export function siphon(p, size, cx, by) {
  const d = { L: { W: 18, Hb: 28, Hh: 14 }, M: { W: 14, Hb: 22, Hh: 11 }, S: { W: 10, Hb: 16, Hh: 9 } }[size];
  const y0 = by - d.Hb + 1, l = cx - d.W / 2;
  for (let r = 0; r < d.Hb; r++) {
    const w = r < 3 ? d.W - 8 + r * 3 : r === d.Hb - 1 ? d.W - 2 : d.W, x = cx - w / 2;
    p.rect(x - 1, y0 + r, w + 2, 1, C.ink0);
    p.rect(x, y0 + r, w, 1, C.u500); p.set(x, y0 + r, C.u300);
    p.set(x + w - 1, y0 + r, C.u900); if (d.W > 10) p.set(x + w - 2, y0 + r, C.u900);
  }
  p.rect(l, by + 1, d.W - 2, 1, C.ink0);
  p.vl(l + 2, y0 + 4, Math.round(d.Hb * 0.4), C.u100);
  if (size !== 'S') { p.rect(l + 1, y0 + Math.round(d.Hb * 0.4), d.W - 2, Math.round(d.Hb * 0.34), C.u100); p.hl(l + 1, y0 + Math.round(d.Hb * 0.4), d.W - 2, C.u900); p.hl(l + 1, y0 + Math.round(d.Hb * 0.4) + Math.round(d.Hb * 0.34) - 1, d.W - 2, C.u900);
    if (size === 'L') p.text('SODA', l + 2, y0 + Math.round(d.Hb * 0.4) + 3, C.u900); else p.hl(l + 3, y0 + Math.round(d.Hb * 0.4) + 3, d.W - 6, C.u900); }
  else p.rect(l + 1, y0 + 6, d.W - 2, 4, C.u100);
  // neck + head
  const hy = y0 - d.Hh + 3, hw = Math.round(d.W * 0.56);
  p.rect(cx - 2, hy + d.Hh - 4, 4, 5, C.ink0); p.rect(cx - 1, hy + d.Hh - 4, 2, 5, C.steel);
  p.rect(cx - hw / 2 - 1, hy, hw + 2, d.Hh - 3, C.ink0); p.rect(cx - hw / 2, hy + 1, hw, d.Hh - 5, C.steel);
  p.vl(cx - hw / 2, hy + 1, d.Hh - 5, C.b100); p.vl(cx + hw / 2 - 1, hy + 1, d.Hh - 5, C.steeld);
  p.rect(cx + hw / 2, hy + 2, Math.max(4, Math.round(d.W * 0.4)), 3, C.ink0); p.rect(cx + hw / 2, hy + 3, Math.max(3, Math.round(d.W * 0.4) - 1), 1, C.steel); // spout
  p.rect(cx - hw / 2 + 1, hy - 3, hw - 2, 3, C.ink0); p.rect(cx - hw / 2 + 2, hy - 2, hw - 4, 1, C.d500); // lever
  return { top: hy - 3, h: by - hy + 3, w: d.W };
}

// Demijohn (damajuana) of table wine: round green glass, wicker base, paper tag, cork.
export function damajuana(p, size, cx, by) {
  const d = { L: { rx: 13, ry: 14, nk: 12 }, M: { rx: 10, ry: 11, nk: 9 }, S: { rx: 8, ry: 9, nk: 6 } }[size];
  const cy = by - d.ry, top = cy - d.ry - d.nk;
  p.rect(cx - 3, top, 6, d.nk + 4, C.ink0); p.rect(cx - 2, top + 1, 4, d.nk + 3, C.n700); p.vl(cx - 2, top + 1, d.nk + 3, C.n500); p.vl(cx + 1, top + 1, d.nk + 3, C.n900);
  p.rect(cx - 4, top + 3, 8, 2, C.ink0); p.rect(cx - 3, top + 3, 6, 1, C.n500); // neck ring
  p.rect(cx - 3, top - 3, 6, 4, C.ink0); p.rect(cx - 2, top - 2, 4, 2, C.d300); p.set(cx - 2, top - 2, C.d100); // cork
  p.ellipse(cx, cy, d.rx, d.ry, C.n700, C.ink0);
  const wk = Math.round(d.ry * 0.42);
  for (let y = -d.ry; y <= d.ry; y++) for (let x = -d.rx; x <= d.rx; x++) if ((x * x) / (d.rx * d.rx) + (y * y) / (d.ry * d.ry) <= 1) {
    if (x < -d.rx * 0.5) p.set(cx + x, cy + y, C.n500); else if (x > d.rx * 0.35) p.set(cx + x, cy + y, C.n900); else if (x > d.rx * 0.65) p.set(cx + x, cy + y, C.ink0);
    if (y > wk) { const wv = ((x >> 1) + (y >> 1)) & 1; p.set(cx + x, cy + y, x > d.rx * 0.35 ? (wv ? C.d800 : C.d700) : wv ? C.d500 : C.d300); }
  }
  for (let x = -d.rx + 1; x < d.rx; x++) if ((x * x) / (d.rx * d.rx) + (wk * wk) / (d.ry * d.ry) <= 1) p.set(cx + x, cy + wk, C.ink0);
  p.rect(cx - 5, cy - d.ry + 3, 3, 2, C.n100); p.set(cx - 6, cy - d.ry + 5, C.n100); // glass glint
  if (size !== 'S') { p.rect(cx - 4, cy - 6, 8, 8, C.b200); p.hl(cx - 4, cy - 6, 8, C.r700); p.hl(cx - 4, cy + 1, 8, C.r700); p.hl(cx - 4, cy + 2, 8, C.ink0); if (size === 'L') p.text('V', cx - 1, cy - 4, C.r900); }
  for (const sx of [-1, 1]) { const x0 = cx + sx * (d.rx - 1); p.rect(x0 + (sx > 0 ? 0 : -3), cy - d.ry + 3, 4, 1, C.ink0); p.rect(x0 + (sx > 0 ? 3 : -3), cy - d.ry + 3, 1, 6, C.ink0); p.rect(x0 + (sx > 0 ? 0 : -3), cy - d.ry + 8, 4, 1, C.ink0); } // rope handles
  return { top: top - 3, h: d.ry * 2 + d.nk + 4, w: d.rx * 2 };
}

// Penguin jug ("jarra pingüino"): black body, bone belly, gold beak and feet.
export function penguin(p, size, cx, by) {
  const d = { L: { rx: 8, ry: 12 }, M: { rx: 7, ry: 10 }, S: { rx: 5, ry: 8 } }[size];
  const cy = by - d.ry - 2;
  p.ellipse(cx, cy, d.rx, d.ry, C.ink, C.ink0);
  p.ellipse(cx, cy + 2, Math.round(d.rx * 0.6), Math.round(d.ry * 0.7), C.b200);
  p.ellipse(cx - 1, cy + 1, Math.round(d.rx * 0.3), Math.round(d.ry * 0.5), C.b100);
  p.rect(cx - 3, cy - d.ry + 2, 7, 2, C.ink); // head band
  p.set(cx - 3, cy - d.ry + 4, C.b100); p.set(cx + 2, cy - d.ry + 4, C.b100);
  p.rect(cx - 1, cy - d.ry + 5, 3, 2, C.g600); p.set(cx, cy - d.ry + 7, C.g600);
  p.rect(cx - d.rx - 3, cy - 2, 3, 8, C.ink0); p.rect(cx - d.rx - 2, cy - 1, 2, 7, C.ink); // flipper / handle
  p.rect(cx + d.rx + 1, cy - 2, 3, 8, C.ink0); p.rect(cx + d.rx + 1, cy - 1, 2, 7, C.ink);
  p.rect(cx - 5, by - 1, 4, 2, C.g600); p.rect(cx + 1, by - 1, 4, 2, C.g600); p.hl(cx - 5, by + 1, 4, C.ink0); p.hl(cx + 1, by + 1, 4, C.ink0);
  return { top: cy - d.ry - 1, h: d.ry * 2 + 4, w: d.rx * 2 + 6 };
}

// Glasses.
export function tumbler(p, cx, by) { // fernet con cola, tall
  p.rect(cx - 6, by - 17, 12, 18, C.ink0); p.rect(cx - 5, by - 16, 10, 15, C.u100); p.rect(cx - 5, by - 12, 10, 11, C.d900); p.hl(cx - 5, by - 13, 10, C.b200);
  p.rect(cx - 4, by - 10, 3, 3, C.u300); p.rect(cx + 1, by - 6, 3, 3, C.u300); p.vl(cx - 5, by - 16, 15, C.b100); p.hl(cx - 5, by - 1, 10, C.u300);
  p.rect(cx + 2, by - 22, 2, 8, C.r500); p.set(cx + 2, by - 22, C.r100); // straw
}
export function chopp(p, cx, by) { // beer mug with foam
  p.rect(cx - 6, by - 14, 12, 15, C.ink0); p.rect(cx - 5, by - 13, 10, 13, C.g600); p.vl(cx - 5, by - 11, 10, C.g500); p.rect(cx - 5, by - 13, 10, 4, C.b100); p.hl(cx - 5, by - 9, 10, C.b300);
  p.rect(cx + 6, by - 11, 4, 2, C.ink0); p.rect(cx + 8, by - 11, 2, 8, C.ink0); p.rect(cx + 6, by - 4, 4, 2, C.ink0); p.rect(cx + 7, by - 10, 1, 1, C.u100); p.rect(cx + 7, by - 5, 1, 1, C.u100);
  p.rect(cx - 6, by, 12, 1, C.ink0);
}
export function copa(p, cx, by) { // wine glass
  p.rect(cx - 5, by - 16, 10, 9, C.ink0); p.rect(cx - 4, by - 15, 8, 7, C.u100); p.rect(cx - 4, by - 12, 8, 4, C.r700); p.hl(cx - 4, by - 12, 8, C.r500); p.vl(cx - 4, by - 15, 3, C.b100);
  p.rect(cx - 1, by - 7, 3, 7, C.ink0); p.rect(cx, by - 7, 1, 6, C.u100); p.rect(cx - 4, by - 1, 8, 2, C.ink0); p.rect(cx - 3, by - 1, 6, 1, C.u100);
}
export function cortado(p, cx, by) { // small coffee on a saucer
  p.rect(cx - 12, by - 2, 24, 3, C.ink0); p.rect(cx - 11, by - 2, 22, 2, C.b200); p.hl(cx - 10, by, 20, C.b300);
  p.rect(cx - 7, by - 12, 14, 11, C.ink0); p.rect(cx - 6, by - 11, 12, 9, C.b200); p.vl(cx - 6, by - 11, 9, C.b100); p.vl(cx + 5, by - 11, 9, C.b300);
  p.rect(cx - 6, by - 11, 12, 2, C.d900); p.hl(cx - 4, by - 11, 4, C.d500);
  p.rect(cx + 7, by - 9, 4, 2, C.ink0); p.rect(cx + 9, by - 9, 2, 5, C.ink0); p.rect(cx + 7, by - 5, 4, 2, C.ink0);
  p.rect(cx - 3, by - 17, 1, 4, C.b200); p.rect(cx + 1, by - 18, 1, 5, C.b200); // steam
}
// Flat props: drawn as foreshortened ellipses / trapezoids on the table plane.
export function ashtray(p, cx, by) {
  p.ellipse(cx, by - 3, 11, 4, C.steel, C.ink0); p.ellipse(cx, by - 3, 8, 2, C.steeld); p.hl(cx - 7, by - 1, 14, C.steeld);
  p.rect(cx - 12, by - 3, 3, 1, C.ink0); p.rect(cx + 9, by - 3, 3, 1, C.ink0); // rests
  p.rect(cx - 6, by - 5, 10, 2, C.b100); p.rect(cx + 2, by - 5, 3, 2, C.g600); p.set(cx - 6, by - 5, C.r500);
  p.rect(cx + 4, by - 10, 1, 4, C.b400); p.rect(cx + 5, by - 14, 1, 4, C.b400); p.rect(cx + 3, by - 17, 1, 3, C.b400); // smoke
}
export function peanuts(p, cx, by) { // maní bowl
  p.ellipse(cx, by - 5, 12, 5, C.d900, C.ink0); p.ellipse(cx, by - 6, 10, 3, C.d300);
  for (const [x, y] of [[-6, -7], [-3, -8], [0, -7], [3, -8], [6, -7], [-4, -5], [1, -5], [5, -5], [-1, -9], [-7, -5]]) { p.rect(cx + x, by + y, 2, 2, C.d100); p.set(cx + x, by + y + 1, C.d500); }
  p.hl(cx - 9, by - 1, 18, C.d700); p.hl(cx - 7, by, 14, C.ink0);
}
export function scorepad(p, cx, by) { // anotador with pencil: a trapezoid widening toward the viewer
  for (let r = 0; r < 16; r++) { const w = 26 + Math.floor(r / 2), x = cx - Math.floor(w / 2); p.rect(x - 1, by - 16 + r, w + 2, 1, C.ink0); p.rect(x, by - 16 + r, w, 1, C.b200); }
  p.hl(cx - 14, by, 28, C.ink0);
  p.hl(cx - 13, by - 1, 26, C.b300);
  for (const r of [3, 6, 9, 12]) p.hl(cx - 10, by - 16 + r, 20, C.u300);
  p.text('15', cx - 9, by - 13, C.r700); p.text('9', cx + 1, by - 13, C.ink);
  p.rect(cx - 14, by - 13, 2, 11, C.r700);
  p.line(cx + 4, by - 4, cx + 15, by - 8, C.ink0); p.line(cx + 4, by - 5, cx + 15, by - 9, C.g500); p.set(cx + 16, by - 9, C.ink); p.set(cx + 3, by - 4, C.r100);
}
export function cruets(p, cx, by) { // aceitero + vinagrera in a small steel rack
  p.rect(cx - 8, by - 2, 16, 3, C.ink0); p.rect(cx - 7, by - 2, 14, 1, C.steel); p.rect(cx - 7, by - 1, 14, 1, C.steeld); p.vl(cx, by - 9, 7, C.ink0);
  p.rect(cx - 7, by - 12, 5, 10, C.ink0); p.rect(cx - 6, by - 11, 3, 9, C.g500); p.vl(cx - 6, by - 11, 9, C.g100); p.rect(cx - 6, by - 14, 3, 3, C.steel);
  p.rect(cx + 2, by - 12, 5, 10, C.ink0); p.rect(cx + 3, by - 11, 3, 9, C.r700); p.vl(cx + 3, by - 11, 9, C.r500); p.rect(cx + 3, by - 14, 3, 3, C.steel);
}
export function napkins(p, cx, by) { // servilletero
  p.rect(cx - 6, by - 11, 12, 12, C.ink0); p.rect(cx - 5, by - 10, 10, 10, C.steel); p.vl(cx - 5, by - 10, 10, C.b100); p.vl(cx + 4, by - 10, 10, C.steeld); p.hl(cx - 5, by - 4, 10, C.steeld);
  p.rect(cx - 4, by - 15, 8, 5, C.ink0); p.rect(cx - 3, by - 14, 6, 4, C.b100); p.hl(cx - 3, by - 12, 6, C.b300); p.set(cx - 1, by - 7, C.r700); p.set(cx, by - 7, C.r700);
}
