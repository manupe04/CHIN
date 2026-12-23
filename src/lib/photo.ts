/** Lado, en píxeles, de la imagen propia ya recortada. Alcanza para el tamaño más grande en que se muestra. */
export const PHOTO_SIDE = 256;

/** Side, in art pixels, of the pixelated own picture. */
export const PHOTO_ART_SIDE = 64;

/**
 * The grid to draw an own picture on inside a square box `box` CSS pixels wide: 64 when the box holds it a whole
 * number of times, otherwise the 32 of a built Avatar, so art pixels stay the same size. An unmeasured box gets 64.
 */
export const photoGrid = (box: number): 32 | 64 => (box % PHOTO_ART_SIDE === 0 ? 64 : 32);

/** The game's colours (styles/tokens.css section 3 and the avatar ramps), written out as values. */
const GAME = (
  '#1a100c #2a1c16 #24120f #331a15 #442219 #572b1f #40220f #57301a #6e3f22 #85502c #a5673a #d9a066 #ecc896 ' +
  '#fffaf0 #f3e9d0 #d6c193 #c9b690 #15221c #1d2e26 #284036 #d5ddce #b7c2b0 #ff9d8a #e23b34 #c42b36 #a81f2e ' +
  '#63121f #fff1a8 #f6c83a #d8901c #8f5514 #c8ee8a #5fbb4b #2e8038 #164a24 #dff3ff #7cc6f2 #3a86c8 #1f4c80 ' +
  '#f0c8a4 #fbe3cc #c8906c #5a301a #3a1d0e #c4551f'
).split(' ');

/**
 * Halfway tones between two game colours. The game has few skin steps and no grey, and without these a face
 * breaks into bands and a grey wall turns blue.
 */
const BLENDS = [
  ['#f0c8a4', '#d9a066'], ['#d9a066', '#c8906c'], ['#c8906c', '#a5673a'], ['#a5673a', '#85502c'],
  ['#85502c', '#6e3f22'], ['#fbe3cc', '#f0c8a4'], ['#f0c8a4', '#c8906c'], ['#c8906c', '#63121f'],
  // warm to cool greys, dark to light
  ['#2a1c16', '#284036'], ['#57301a', '#284036'], ['#85502c', '#284036'], ['#85502c', '#b7c2b0'],
  ['#a5673a', '#d5ddce'], ['#c9b690', '#284036'], ['#c9b690', '#1f4c80'], ['#d5ddce', '#1f4c80'],
  ['#b7c2b0', '#1a100c'], ['#d5ddce', '#c9b690'],
];

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Every colour a pixelated picture may use. */
export const PHOTO_PALETTE: readonly string[] = [
  ...GAME,
  ...BLENDS.map(([a, b]) => {
    const other = channels(b);
    return '#' + channels(a).map((v, i) => Math.round((v + other[i]) / 2).toString(16).padStart(2, '0')).join('');
  }),
];

type Triple = [number, number, number];

/** sRGB (0-255) to Oklab, where distance is close to how different two colours look. */
function oklab(r: number, g: number, b: number): Triple {
  const lin = (v: number) => (v <= 10.31 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const SWATCHES = PHOTO_PALETTE.map((hex) => {
  const rgb = channels(hex) as Triple;
  return { rgb, lab: oklab(...rgb) };
});

function nearest(r: number, g: number, b: number): Triple {
  const [L, A, B] = oklab(r, g, b);
  let best = SWATCHES[0];
  let distance = Infinity;
  for (const swatch of SWATCHES) {
    const [l, a, c] = swatch.lab;
    // Hue counts more than lightness: a face a shade darker is still a face, a yellow or blue one is not.
    const d = (l - L) ** 2 + 2.5 * ((a - A) ** 2 + (c - B) ** 2);
    if (d < distance) [best, distance] = [swatch, d];
  }
  return best.rgb;
}

/**
 * Turns an RGBA picture into pixel art: centre square, averaged down to `n` x `n` (64 by default), contrast stretched and edges
 * sharpened so eyes and mouth survive, then every pixel mapped to the game's palette. No dithering: at this size
 * it reads as noise on skin. Returns a new opaque RGBA buffer.
 */
export function pixelatePhoto(
  { data, width, height }: { data: ArrayLike<number>; width: number; height: number },
  n: number = PHOTO_ART_SIDE,
): Uint8ClampedArray<ArrayBuffer> {
  const side = Math.min(width, height);
  const left = Math.floor((width - side) / 2);
  const top = Math.floor((height - side) / 2);
  const small = new Float32Array(n * n * 3);
  for (let y = 0; y < n; y++) {
    const y0 = top + Math.floor((y * side) / n);
    const y1 = Math.max(y0 + 1, top + Math.floor(((y + 1) * side) / n));
    for (let x = 0; x < n; x++) {
      const x0 = left + Math.floor((x * side) / n);
      const x1 = Math.max(x0 + 1, left + Math.floor(((x + 1) * side) / n));
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let sy = y0; sy < y1; sy++) for (let sx = x0; sx < x1; sx++) sum += data[(sy * width + sx) * 4 + c];
        small[(y * n + x) * 3 + c] = sum / ((y1 - y0) * (x1 - x0));
      }
    }
  }

  // Levels: the darkest and lightest 1 % go to black and white. Capped, so a flat picture is not blown apart.
  const luma: number[] = [];
  for (let i = 0; i < small.length; i += 3) luma.push(0.299 * small[i] + 0.587 * small[i + 1] + 0.114 * small[i + 2]);
  luma.sort((a, b) => a - b);
  const low = luma[Math.floor(luma.length * 0.01)];
  const high = luma[Math.floor(luma.length * 0.99)];
  const gain = Math.min(1.2, 255 / Math.max(1, high - low));
  const black = gain < 1.2 ? low : Math.min(low, 16);

  const out = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const rgb: number[] = [];
      for (let c = 0; c < 3; c++) {
        const at = (xx: number, yy: number) => small[(Math.min(n - 1, Math.max(0, yy)) * n + Math.min(n - 1, Math.max(0, xx))) * 3 + c];
        const around = (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) / 4;
        rgb.push((at(x, y) + 0.5 * (at(x, y) - around) - black) * gain);
      }
      out.set([...nearest(rgb[0], rgb[1], rgb[2]), 255], (y * n + x) * 4);
    }
  }
  return out;
}

/**
 * Convierte un archivo de imagen en la imagen propia del jugador: recorte cuadrado al centro,
 * achicada y comprimida. El resultado se guarda en el dispositivo y nunca se envía (ADR 0003).
 */
export async function fileToPhoto(file: Blob): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('not an image');
  const bitmap = await createImageBitmap(file);
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = PHOTO_SIDE;
    const ctx = canvas.getContext('2d');
    if (!ctx || !side) throw new Error('cannot draw');
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, PHOTO_SIDE, PHOTO_SIDE);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    bitmap.close();
  }
}
