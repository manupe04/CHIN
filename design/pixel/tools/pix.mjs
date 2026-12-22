// Tiny art-pixel canvas used by the scenery generators. One cell = one art pixel; export merges runs into SVG paths.
export const C = {
  ink0: '#1a100c', ink: '#2a1c16',
  w900: '#24120f', w800: '#331a15', wj: '#3a1d17', w700: '#442219', w600: '#572b1f',
  d900: '#40220f', d800: '#57301a', d700: '#6e3f22', d600: '#85502c', d500: '#a5673a', d300: '#d9a066', d100: '#ecc896',
  b100: '#fffaf0', b200: '#f3e9d0', b300: '#d6c193', b400: '#c9b690',
  s900: '#15221c', s800: '#1d2e26', s700: '#284036', chalk: '#e8e4d2', chalkd: '#b7c2b0',
  r100: '#ff9d8a', r500: '#e23b34', r600: '#c42b36', r700: '#a81f2e', r900: '#63121f',
  g100: '#fff1a8', g500: '#f6c83a', g600: '#d8901c', g700: '#8f5514',
  n100: '#c8ee8a', n500: '#5fbb4b', n700: '#2e8038', n900: '#164a24',
  u100: '#dff3ff', u300: '#7cc6f2', u500: '#3a86c8', u900: '#1f4c80',
  steel: '#c2c4c8', steeld: '#7d8088',
};
export const WOOD = [C.d900, C.d800, C.d700, C.d600, C.d500, C.d300, C.d100];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
export const bay = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
export const dlvl = (f, x, y) => Math.floor(f + bay(x, y)); // dithered rounding of a float level
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (n) => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.trunc(x); y = Math.trunc(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  hl(x, y, w, c) { for (let i = 0; i < w; i++) this.set(x + i, y, c); }
  vl(x, y, h, c) { for (let j = 0; j < h; j++) this.set(x, y + j, c); }
  line(x0, y0, x1, y1, c) { // Bresenham: stepped line
    let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (;;) { this.set(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  ellipse(cx, cy, rx, ry, c, outline) { // filled, optional 1px outline colour
    for (let y = -ry - 1; y <= ry + 1; y++) for (let x = -rx - 1; x <= rx + 1; x++) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry);
      if (d <= 1) this.set(cx + x, cy + y, c);
    }
    if (outline) for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -rx - 2; x <= rx + 2; x++) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry), d2 = (x * x) / ((rx + 1) * (rx + 1)) + (y * y) / ((ry + 1) * (ry + 1));
      if (d > 1 && d2 <= 1) this.set(cx + x, cy + y, outline);
    }
  }
  text(s, x, y, c, gap = 1) { for (const ch of s) { const g = FONT[ch]; if (g) { for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j][i] === '1') this.set(x + i, y + j, c); x += 3 + gap; } else x += 2 + gap; } return x; }
  svg(x0 = 0, y0 = 0, w = this.w, h = this.h) {
    const byColor = new Map(); let open = new Map();
    for (let y = 0; y < h; y++) {
      const next = new Map(); let x = 0;
      while (x < w) {
        const c = this.get(x0 + x, y0 + y); if (!c) { x++; continue; }
        let e = x + 1; while (e < w && this.get(x0 + e, y0 + y) === c) e++;
        const key = `${x},${e - x},${c}`; let r = open.get(key);
        if (r) r.h++; else { r = { x, y, w: e - x, h: 1, c }; if (!byColor.has(c)) byColor.set(c, []); byColor.get(c).push(r); }
        next.set(key, r); x = e;
      }
      open = next;
    }
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges">`;
    for (const [c, rs] of byColor) out += `<path fill="${c}" d="${rs.map((r) => `M${r.x} ${r.y}h${r.w}v${r.h}h-${r.w}z`).join('')}"/>`;
    return out + '</svg>\n';
  }
}
const G = (s) => s.split('/');
export const FONT = {
  A: G('010/101/111/101/101'), B: G('110/101/110/101/110'), C: G('011/100/100/100/011'), D: G('110/101/101/101/110'), E: G('111/100/110/100/111'),
  F: G('111/100/110/100/100'), G: G('011/100/101/101/011'), H: G('101/101/111/101/101'), I: G('111/010/010/010/111'), J: G('001/001/001/101/010'),
  K: G('101/101/110/101/101'), L: G('100/100/100/100/111'), M: G('101/111/111/101/101'), N: G('110/101/101/101/101'), O: G('111/101/101/101/111'),
  P: G('111/101/111/100/100'), Q: G('111/101/101/111/001'), R: G('110/101/110/101/101'), S: G('011/100/010/001/110'), T: G('111/010/010/010/010'),
  U: G('101/101/101/101/111'), V: G('101/101/101/101/010'), W: G('101/101/111/111/101'), X: G('101/101/010/101/101'), Y: G('101/101/010/010/010'), Z: G('111/001/010/100/111'),
  0: G('111/101/101/101/111'), 1: G('010/110/010/010/111'), 2: G('111/001/111/100/111'), 3: G('111/001/111/001/111'), 4: G('101/101/111/001/001'),
  5: G('111/100/111/001/111'), 6: G('111/100/111/101/111'), 7: G('111/001/001/001/001'), 8: G('111/101/111/101/111'), 9: G('111/101/111/001/111'),
  '$': G('011/110/010/011/110'), '.': G('000/000/000/000/010'), '-': G('000/000/111/000/000'), '!': G('010/010/010/000/010'),
};
