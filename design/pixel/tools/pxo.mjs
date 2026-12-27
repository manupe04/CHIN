/**
 * Reads and writes Pixelorama projects (.pxo, format 8, Pixelorama 1.2.5). No dependencies.
 *
 *   import { grid, tokens, writePxo, readPxo } from './pxo.mjs';
 *   const T = tokens();
 *   writePxo('bell.pxo', {
 *     w: 32, h: 32,
 *     ms: [100, 60, 60],                                 // how long each frame lasts
 *     tags: { ready: [0, 0], pick: [1, 2] },             // first and last frame, from 0, both included
 *     layers: [                                          // from the bottom up
 *       { name: 'shadow', cels: [a, a, a] },             // one image or null for each frame
 *       { name: 'dome', parent: 'bell', cels: [b, c, b] },
 *       { name: 'bell', group: true },                   // a group goes above the layers it holds
 *     ],
 *   });
 *
 * An image is `{ x, y, w, h, data }`: RGBA bytes and where its corner falls on the canvas. `grid()` makes one from
 * rows of characters. It may be larger than the canvas; what falls outside is cut.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateRawSync, deflateSync, inflateRawSync } from 'node:zlib';

const FORMAT = 8;
const RGBA8 = 5;
const LAYER = { pixel: 0, group: 1 };
/** Blend modes as Pixelorama numbers them: a group normally lets its layers through. */
export const NORMAL = 0;
export const PASS_THROUGH = -2;

/* Images ----------------------------------------------------------------------------------------------------- */

export const image = (w, h, x = 0, y = 0) => ({ x, y, w, h, data: new Uint8Array(w * h * 4) });

const rgba = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).concat(255);

/** An image from rows of characters. Each character is a key of `colours` (`#rrggbb`); a dot or a space is empty. */
export function grid(rows, colours, x = 0, y = 0) {
  const out = image(rows[0].length, rows.length, x, y);
  rows.forEach((row, j) => {
    if (row.length !== out.w) throw new Error(`grid: row ${j} has ${row.length} characters, not ${out.w}`);
    [...row].forEach((key, i) => {
      if (key === '.' || key === ' ') return;
      if (!colours[key]) throw new Error(`grid: no colour for "${key}" (row ${j}, column ${i})`);
      out.data.set(rgba(colours[key]), (j * out.w + i) * 4);
    });
  });
  return out;
}

/** The colours of section 3 of `src/styles/tokens.css`, by token name without the dashes: `{ 'ink-0': '#1a100c' }`. */
export function tokens(file = new URL('../../../src/styles/tokens.css', import.meta.url)) {
  return Object.fromEntries([...readFileSync(file, 'utf8').matchAll(/^\s*--([a-z0-9-]+):\s*(#[0-9a-f]{6});/gm)].map((m) => [m[1], m[2]]));
}

/** The image cut to the canvas and to its drawn pixels, as Pixelorama stores it. */
function crop(img, w, h) {
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let j = 0; j < img.h; j++)
    for (let i = 0; i < img.w; i++) {
      const [x, y] = [img.x + i, img.y + j];
      if (x < 0 || y < 0 || x >= w || y >= h || !img.data[(j * img.w + i) * 4 + 3]) continue;
      [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    }
  if (x1 < 0) return image(1, 1); // Pixelorama cannot hold an image of no size
  const out = image(x1 - x0 + 1, y1 - y0 + 1, x0, y0);
  for (let j = 0; j < out.h; j++) {
    const at = ((y0 + j - img.y) * img.w + x0 - img.x) * 4;
    out.data.set(img.data.subarray(at, at + out.w * 4), j * out.w * 4);
  }
  return out;
}

/* Zip -------------------------------------------------------------------------------------------------------- */

/** The files of a zip, by name. */
export function unzip(buf) {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip file (Pixelorama 0.x projects have to be saved again)');
  const files = new Map();
  let at = buf.readUInt32LE(end + 16);
  for (let n = buf.readUInt16LE(end + 10); n > 0; n--) {
    const [method, size, nameLength, local] = [
      buf.readUInt16LE(at + 10), buf.readUInt32LE(at + 20), buf.readUInt16LE(at + 28), buf.readUInt32LE(at + 42),
    ];
    const name = buf.toString('utf8', at + 46, at + 46 + nameLength);
    const from = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const body = buf.subarray(from, from + size);
    if (method !== 0 && method !== 8) throw new Error(`${name}: unknown zip compression ${method}`);
    files.set(name, method ? inflateRawSync(body) : body);
    at += 46 + nameLength + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
  }
  return files;
}

/** A zip with a fixed date, so the same files give the same bytes. */
function zip(files) {
  const DATE = (1 << 5) | 1; // 1 January 1980
  const [bodies, index] = [[], []];
  let at = 0;
  for (const [name, data] of files) {
    const [id, body] = [Buffer.from(name), deflateRawSync(data, { level: 9 })];
    const head = Buffer.alloc(26); // the part both headers share
    [20, 0, 8, 0, DATE].forEach((v, i) => head.writeUInt16LE(v, i * 2));
    [crc32(data), body.length, data.length].forEach((v, i) => head.writeUInt32LE(v, 10 + i * 4));
    head.writeUInt16LE(id.length, 22);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(at, 10);
    bodies.push(Buffer.from('PK\x03\x04', 'latin1'), head, id, body);
    index.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), head, tail, id);
    at += 30 + id.length + body.length;
  }
  const list = Buffer.concat(index);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(list.length, 12);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...bodies, list, end]);
}

/* PNG -------------------------------------------------------------------------------------------------------- */

/** An 8-bit RGBA PNG of `{ w, h, data }`. */
export function encodePng({ w, h, data }) {
  const chunk = (type, body) => {
    const out = Buffer.alloc(12 + body.length);
    out.writeUInt32BE(body.length, 0);
    out.write(type, 4, 'latin1');
    out.set(body, 8);
    out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)), 8 + body.length);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 6, 0, 0, 0], 8);
  const rows = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) rows.set(data.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const start = Buffer.from('\x89PNG\r\n\x1a\n', 'latin1');
  return Buffer.concat([start, chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/** The image `n` times larger, each pixel a square. */
export function scale({ w, h, data }, n) {
  const out = image(w * n, h * n);
  for (let y = 0; y < out.h; y++)
    for (let x = 0; x < out.w; x++) {
      const at = (Math.floor(y / n) * w + Math.floor(x / n)) * 4;
      out.data.set(data.subarray(at, at + 4), (y * out.w + x) * 4);
    }
  return out;
}

/* Projects --------------------------------------------------------------------------------------------------- */

/** `Vector2i(3, 4)` or `(3, 4)`, as Godot writes them. */
function pair(text, what) {
  const found = /\(\s*(-?\d+)(?:\.0+)?\s*,\s*(-?\d+)(?:\.0+)?\s*\)/.exec(text ?? '');
  if (!found) throw new Error(`${what}: cannot read "${text}"`);
  return [Number(found[1]), Number(found[2])];
}

/**
 * A project as `{ w, h, ms, tags, layers }`, the same shape `writePxo` takes, plus what each layer has on that can
 * change its look. `cels` hold `{ x, y, w, h, data, opacity, z }`; those of a group are null.
 */
export function readPxo(source) {
  const files = unzip(typeof source === 'string' || source instanceof URL ? readFileSync(source) : source);
  if (!files.has('data.json')) throw new Error('no data.json: this is not a Pixelorama project');
  const d = JSON.parse(files.get('data.json').toString('utf8'));
  if (d.pxo_version !== FORMAT) throw new Error(`format ${d.pxo_version}, not ${FORMAT}: open it in Pixelorama 1.2.5 and save it`);
  if (d.color_mode !== RGBA8) throw new Error('indexed colour mode: change it to RGBA in Pixelorama (Image > Color Mode)');
  const layers = d.layers.map((l, i) => {
    const type = l.type ?? LAYER.pixel;
    const cels = d.frames.map((frame, f) => {
      if (type !== LAYER.pixel) return null;
      const cel = frame.cels[i];
      const where = `layer "${l.name}", frame ${f + 1}`;
      const [w, h] = pair(cel.image_size, where);
      const [x, y] = pair(cel.offset, where);
      const data = files.get(`image_data/frames/${f + 1}/layer_${i + 1}`) ?? Buffer.alloc(0);
      if (data.length !== w * h * 4) throw new Error(`${where}: ${data.length} bytes for ${w} x ${h} pixels`);
      return { x, y, w, h, data: new Uint8Array(data), opacity: cel.opacity ?? 1, z: cel.z_index ?? 0 };
    });
    return {
      name: l.name,
      type,
      group: type === LAYER.group,
      parent: l.parent >= 0 ? d.layers[l.parent].name : null,
      visible: l.visible,
      /** Whether it shows once the groups around it are taken into account. */
      shown: (function shown(k) {
        return k < 0 || (d.layers[k].visible && shown(d.layers[k].parent));
      })(i),
      opacity: l.opacity,
      blendMode: l.blend_mode,
      clippingMask: l.clipping_mask,
      effects: (l.effects ?? []).filter((e) => e.enabled !== false).length,
      /** Pixelorama can animate the opacity with keyframes: an empty list means it does not. */
      keyframes: /\{\s*"?\d+"?\s*:/.test(l.animated_params ?? ''),
      cels,
    };
  });
  return {
    w: d.size_x,
    h: d.size_y,
    ms: d.frames.map((f) => Math.round((f.duration * 1000) / d.fps)),
    // A tag listed twice would silently win over the first.
    tags: d.tags.reduce((all, t) => {
      if (all[t.name]) throw new Error(`the tag "${t.name}" is there twice`);
      return { ...all, [t.name]: [t.from - 1, t.to - 1] };
    }, {}),
    layers,
  };
}

const TAG_COLOURS = ['ff5fbb4b', 'ffe23b34', 'ff3a86c8', 'fff6c83a'];
const NO_COLOUR = '(0.0, 0.0, 0.0, 0.0)';

/** The bytes of a project. See the top of this file for the shape of `art`. */
export function encodePxo({ w, h, ms, tags = {}, layers }) {
  const FPS = 10; // a frame of duration 1 lasts 100 ms, so durations read as tenths of a second
  layers.forEach((l, i) => {
    if (layers.findIndex((other) => other.name === l.name) !== i) throw new Error(`two layers are called "${l.name}"`);
    if (l.parent && layers.findIndex((g) => g.group && g.name === l.parent) <= i)
      throw new Error(`"${l.name}": its group "${l.parent}" has to come after it in the list`);
    if (!l.group && l.cels.length !== ms.length) throw new Error(`"${l.name}": ${l.cels.length} images for ${ms.length} frames`);
  });
  const cels = ms.map((_, f) => layers.map((l) => (l.group ? null : crop(l.cels[f] ?? image(1, 1), w, h))));
  const data = {
    author_company: '', author_contact: '', author_display_name: '', author_real_name: '',
    brushes: [], color_mode: RGBA8, current_frame: 0, current_layer: 0, export_profile: {}, fps: FPS,
    frames: ms.map((time, f) => ({
      cels: cels[f].map((cel) => ({
        ...(cel && { image_size: `Vector2i(${cel.w}, ${cel.h})` }),
        metadata: {}, offset: cel ? `(${cel.x}, ${cel.y})` : '(0, 0)', opacity: 1, ui_color: NO_COLOUR, z_index: 0,
      })),
      duration: (time * FPS) / 1000,
      metadata: {},
    })),
    guides: [], include_blended_images: false,
    layers: layers.map((l) => ({
      animated_params: 'Dictionary[String, Dictionary]({\n"opacity": {}\n})',
      blend_mode: l.blendMode ?? (l.group ? PASS_THROUGH : NORMAL),
      clipping_mask: l.clippingMask ?? false, effects: [], ...(l.group && { expanded: true }), locked: false,
      metadata: {}, name: l.name, new_cels_linked: false, opacity: l.opacity ?? 1,
      parent: l.parent ? layers.findIndex((g) => g.name === l.parent) : -1,
      type: l.group ? LAYER.group : LAYER.pixel, ui_color: NO_COLOUR, use_cel_image_for_effects: false,
      visible: l.visible ?? true,
    })),
    license: '', metadata: {}, next_keyframe_id: 0, palettes: [], pixelorama_version: 'v1.2.5-stable',
    project_current_palette_name: '', pxo_version: FORMAT, reference_images: [], size_x: w, size_y: h,
    symmetry_points: [w - 1, h - 1, `Vector2(${w / 2}, ${h / 2})`, `Vector2(${w / 2}, ${h / 2})`],
    tags: Object.entries(tags).map(([name, [from, to]], i) => ({
      color: TAG_COLOURS[i % TAG_COLOURS.length], from: from + 1, name, to: to + 1,
    })),
    tile_mode_x_basis_x: w, tile_mode_x_basis_y: 0, tile_mode_y_basis_x: 0, tile_mode_y_basis_y: h,
    tilesets: [], user_data: '', vanishing_points: [],
  };
  const files = [['data.json', Buffer.from(JSON.stringify(data))], ['mimetype', Buffer.from('application/x-pixelorama')]];
  // The picture a file manager shows: the first frame.
  const first = image(w, h);
  layers.forEach((l, i) => {
    const cel = cels[0][i];
    if (cel && l.visible !== false) paste(first, cel);
  });
  files.push(['preview.png', encodePng(scale(first, Math.max(1, Math.floor(256 / Math.max(w, h)))))]);
  cels.forEach((row, f) =>
    row.forEach((cel, i) => {
      if (!cel) return;
      files.push([`image_data/frames/${f + 1}/layer_${i + 1}`, Buffer.from(cel.data)]);
      files.push([`image_data/frames/${f + 1}/indices_layer_${i + 1}`, Buffer.alloc(1)]);
    }),
  );
  return zip(files);
}

export const writePxo = (file, art) => writeFileSync(file, encodePxo(art));

/** Lays `img` over `base` at its place plus (dx, dy), blending what is not opaque. Returns `base`. */
export function paste(base, img, dx = 0, dy = 0, opacity = 1) {
  for (let j = 0; j < img.h; j++)
    for (let i = 0; i < img.w; i++) {
      const [x, y] = [img.x + i + dx - base.x, img.y + j + dy - base.y];
      if (x < 0 || y < 0 || x >= base.w || y >= base.h) continue;
      const [from, to] = [(j * img.w + i) * 4, (y * base.w + x) * 4];
      const a = (img.data[from + 3] / 255) * opacity;
      if (!a) continue;
      const under = (base.data[to + 3] / 255) * (1 - a);
      for (let c = 0; c < 3; c++)
        base.data[to + c] = Math.round((img.data[from + c] * a + base.data[to + c] * under) / (a + under));
      base.data[to + 3] = Math.round((a + under) * 255);
    }
  return base;
}
