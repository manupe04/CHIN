import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inflateSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The power up art: `design/pixel/sources/powerups/*.pxo` is the source and `npm run powerups` writes what the
 * game loads. If the last test here fails, a source changed and the exports did not: run `npm run powerups`.
 */

const ROOT = process.cwd();
const SOURCES = join(ROOT, 'design/pixel/sources/powerups');
const EXPORTS = join(ROOT, 'src/assets/pixel/powerups');
const IDS = ['estocada', 'escudo', 'ojo', 'cerrojo', 'servicio', 'niebla', 'espejismo', 'barajar'];

interface Strip {
  w: number;
  h: number;
  ms: number[];
  tags: Record<string, [number, number]>;
}

// The tools are plain JavaScript, so they are loaded by URL and stay out of the type check.
const load = (file: string) => import(/* @vite-ignore */ pathToFileURL(join(ROOT, 'design/pixel/tools', file)).href);
let pxo: any;
let tool: any;
let tmp: string;
beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'power-art-'));
  pxo = await load('pxo.mjs');
  tool = await load('powerups.mjs');
});
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** Decodes an 8-bit RGBA PNG. A decoder of its own, so the encoder is not checked against itself. */
function decodePng(file: string) {
  const b = readFileSync(file);
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  expect([b[24], b[25], b[28]], `${file}: 8-bit RGBA, not interlaced`).toEqual([8, 6, 0]);
  const idat: Buffer[] = [];
  for (let at = 8; at < b.length; at += 12 + b.readUInt32BE(at))
    if (b.toString('latin1', at + 4, at + 8) === 'IDAT') idat.push(b.subarray(at + 8, at + 8 + b.readUInt32BE(at)));
  const raw = inflateSync(Buffer.concat(idat));
  const row = w * 4;
  const data = new Uint8Array(row * h);
  for (let y = 0; y < h; y++)
    for (let i = 0; i < row; i++) {
      const left = i < 4 ? 0 : data[y * row + i - 4];
      const up = y ? data[(y - 1) * row + i] : 0;
      const corner = y && i >= 4 ? data[(y - 1) * row + i - 4] : 0;
      const p = left + up - corner;
      const [dl, du, dc] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
      const paeth = dl <= du && dl <= dc ? left : du <= dc ? up : corner;
      const add = [0, left, up, (left + up) >> 1, paeth][raw[y * (row + 1)]];
      data[y * row + i] = raw[y * (row + 1) + 1 + i] + add;
    }
  return { w, h, data };
}

/** The pixels as `x,y: colour` for the opaque ones only: an empty pixel has no colour worth comparing. */
function pixels({ w, data }: { w: number; data: Uint8Array }): string[] {
  const out: string[] = [];
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 3]) out.push(`${(i / 4) % w},${Math.floor(i / 4 / w)}: ${[...data.subarray(i, i + 4)].join(' ')}`);
  return out;
}

const RED = '#e23b34';
const BLUE = '#3a86c8';
const dot = (colour: string, x: number, y: number) => pxo.grid(['#'], { '#': colour }, x, y);
const rgba = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).concat(255).join(' ');

/** A 4 x 2 drawing with two frames; `layers` are listed from the bottom up. */
function save(name: string, layers: object[], more: object = {}) {
  const file = join(tmp, name);
  writeFileSync(file, pxo.encodePxo({ w: 4, h: 2, ms: [60, 150], layers, tags: { all: [0, 1] }, ...more }));
  return file;
}
const shown = (file: string) => {
  const art = tool.toStrip(pxo.readPxo(file), 'test');
  return pixels({ w: art.w * art.ms.length, data: art.data });
};

describe('reading a file saved by Pixelorama', () => {
  it('gives the same pixels Pixelorama exported, frame by frame', () => {
    const project = pxo.readPxo(join(ROOT, 'design/pixel/sources/table/chin-spill.pxo'));
    const art = tool.toStrip(project, 'chin-spill');
    const png = decodePng(join(ROOT, 'src/assets/pixel/scenery/table/chin-spill.png'));
    expect([art.w * art.ms.length, art.h]).toEqual([png.w, png.h]);
    expect(art.ms).toEqual(Array(10).fill(60));
    expect(pixels({ w: png.w, data: art.data })).toEqual(pixels(png));
  });
});

describe('a file written by pxo.mjs', () => {
  it('keeps names, offsets, tags and the time of each frame', () => {
    const file = save('names.pxo', [{ name: 'object', cels: [dot(RED, 3, 1), dot(BLUE, 0, 0)] }], {
      tags: { ready: [0, 0], pick: [1, 1] },
    });
    const art = tool.toStrip(pxo.readPxo(file), 'names');
    expect(art).toMatchObject({ w: 4, h: 2, ms: [60, 150], tags: { ready: [0, 0], pick: [1, 1] } });
    expect(shown(file)).toEqual([`4,0: ${rgba(BLUE)}`, `3,1: ${rgba(RED)}`]);
    expect(pxo.readPxo(file).layers.map((l: any) => l.name)).toEqual(['object']);
  });

  it('puts the upper layer on top', () => {
    const file = save('order.pxo', [
      { name: 'below', cels: [dot(RED, 1, 0), null] },
      { name: 'above', cels: [dot(BLUE, 1, 0), null] },
    ]);
    expect(shown(file)).toEqual([`1,0: ${rgba(BLUE)}`]);
  });

  it('leaves out hidden layers and everything inside a hidden group', () => {
    const cels = (x: number) => [dot(RED, x, 0), null];
    const file = save('groups.pxo', [
      { name: 'in hidden group', parent: 'inner', cels: cels(0) },
      { name: 'inner', group: true, parent: 'outer' },
      { name: 'outer', group: true, visible: false },
      { name: 'in shown group', parent: 'shown', cels: cels(1) },
      { name: 'shown', group: true },
      { name: 'hidden', visible: false, cels: cels(2) },
      { name: 'free', cels: cels(3) },
    ]);
    expect(shown(file)).toEqual([`1,0: ${rgba(RED)}`, `3,0: ${rgba(RED)}`]);
  });

  it('blends the opacity of a layer over an opaque one', () => {
    const file = save('opacity.pxo', [
      { name: 'below', cels: [dot('#000000', 0, 0), null] },
      { name: 'above', opacity: 0.5, cels: [dot('#ffffff', 0, 0), null] },
    ]);
    expect(shown(file)).toEqual(['0,0: 128 128 128 255']);
  });

  it('is the same bytes every time and holds no path of this computer', () => {
    const layers = () => [{ name: 'object', cels: [dot(RED, 0, 0), null] }];
    const [a, b] = [readFileSync(save('a.pxo', layers())), readFileSync(save('b.pxo', layers()))];
    expect(a.equals(b)).toBe(true);
    expect(pxo.unzip(a).get('data.json').toString()).not.toMatch(/[A-Z]:\\|\/Users\//);
  });
});

describe('what the exporter refuses, naming the file and the layer', () => {
  const cels = () => [dot(RED, 0, 0), null];
  it.each([
    ['a blend mode', { blendMode: 3 }, /test.*glow.*blend mode/],
    ['a clipping mask', { clippingMask: true }, /test.*glow.*clipping mask/],
    ['half transparent pixels', { opacity: 0.5 }, /test.*half transparent/],
  ])('%s', (_, change, message) => {
    const file = save('refused.pxo', [{ name: 'glow', cels: cels(), ...change }]);
    expect(() => shown(file)).toThrow(message);
  });

  it('but not when the layer is hidden', () => {
    expect(shown(save('ok.pxo', [{ name: 'glow', visible: false, blendMode: 3, cels: cels() }]))).toEqual([]);
  });

  it('a missing tag or a wrong canvas, before it writes anything', () => {
    const [from, to] = [mkdtempSync(join(tmp, 'from-')), mkdtempSync(join(tmp, 'to-'))];
    writeFileSync(join(from, 'escudo.pxo'), readFileSync(save('escudo.pxo', [{ name: 'object', cels: cels() }])));
    expect(() => tool.exportAll(from, to)).toThrow(/escudo.*32 x 32[^]*escudo.*ready/);
    expect(readdirSync(to)).toEqual([]);
  });
});

describe('what the exporter asks of an effect', () => {
  /** Exports one empty effect alone and gives back its warnings. */
  const effect = (name: string, w: number, ms: number[], tags: object) => {
    const [from, to] = [mkdtempSync(join(tmp, 'fx-')), mkdtempSync(join(tmp, 'fx-to-'))];
    const layers = [{ name: 'object', cels: ms.map(() => null) }];
    writeFileSync(join(from, `${name}.pxo`), pxo.encodePxo({ w, h: 64, ms, layers, tags }));
    return tool.exportAll(from, to).warnings as string[];
  };

  it('a canvas as wide as a card or as the Mano', () => {
    for (const w of [64, 96, 160]) expect(() => effect('niebla-fx', w, [100], { use: [0, 0] }), String(w)).not.toThrow();
    expect(() => effect('niebla-fx', 128, [100], { use: [0, 0] })).toThrow(/niebla-fx.*128 x 64/);
  });

  it('the frame where the Estocada hits, inside its use', () => {
    expect(() => effect('estocada-fx', 64, [80, 40, 90], { use: [0, 2] })).toThrow(/estocada-fx.*hit/);
    expect(() => effect('estocada-fx', 64, [80, 40, 90], { use: [0, 1], hit: [2, 2] })).toThrow(/estocada-fx.*"hit".*"use"/);
    expect(effect('estocada-fx', 64, [80, 40, 90], { use: [0, 2], hit: [1, 1] })).toEqual([]);
  });

  it('700 ms at most for each of its tags, or it warns with the total', () => {
    const tags = { use: [0, 1], block: [2, 3] };
    expect(effect('escudo-fx', 64, [350, 350, 300, 400], tags)).toEqual([]);
    expect(effect('escudo-fx', 64, [350, 350, 300, 410], tags)).toEqual([expect.stringMatching(/escudo-fx: "block" lasts 710 ms/)]);
  });
});

// These export all the drawings for real: seconds of work, and more with the whole suite running beside them.
describe('the exports the game loads', { timeout: 30_000 }, () => {
  const art = (): Record<string, Strip> => JSON.parse(readFileSync(join(EXPORTS, 'art.json'), 'utf8'));

  it('cover the frame and an icon and an effect for each power up', () => {
    expect(Object.keys(art()).sort()).toEqual(['frame', 'status', ...IDS, ...IDS.map((id) => `${id}-fx`)].sort());
  });

  it('are up to date with the sources: run `npm run powerups` if this fails', () => {
    const fresh = mkdtempSync(join(tmp, 'fresh-'));
    tool.exportAll(SOURCES, fresh);
    expect(art()).toEqual(JSON.parse(readFileSync(join(fresh, 'art.json'), 'utf8')));
    for (const name of Object.keys(art())) {
      const [committed, now] = [EXPORTS, fresh].map((dir) => decodePng(join(dir, `${name}.png`)));
      expect([committed.w, committed.h], name).toEqual([now.w, now.h]);
      expect(Buffer.compare(committed.data, now.data), `${name}.png`).toBe(0);
    }
  });

  it('are not written again when nothing changed', () => {
    const dir = mkdtempSync(join(tmp, 'twice-'));
    expect(tool.exportAll(SOURCES, dir).written.length).toBeGreaterThan(0);
    const before = readdirSync(dir).map((f) => statSync(join(dir, f)).mtimeMs);
    expect(tool.exportAll(SOURCES, dir).written).toEqual([]);
    expect(readdirSync(dir).map((f) => statSync(join(dir, f)).mtimeMs)).toEqual(before);
  });
});
