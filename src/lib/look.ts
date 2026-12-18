/**
 * La apariencia que elige la persona: tema, tapete, tamaños y la opción de no depender del color.
 * Acá están las opciones y cómo se vuelcan a la página; los colores en sí se usan desde el CSS.
 */

export const THEMES = ['esmeralda', 'medianoche', 'borgona', 'onix', 'marfil'] as const;
export const FELTS = ['pano', 'madera', 'marmol', 'ninguno'] as const;
export const SIZES = [0, 1, 2] as const;
/** Dónde transcurre el juego: el hotel de siempre o el bodegón, con su mesa en 3D. */
export const AMBIENTS = ['hotel', 'bodegon'] as const;

export type Theme = (typeof THEMES)[number];
export type Felt = (typeof FELTS)[number];
export type Size = (typeof SIZES)[number];
export type Ambient = (typeof AMBIENTS)[number];

export interface Look {
  theme: Theme;
  felt: Felt;
  /** Tamaño del texto: normal, grande o muy grande. */
  text: Size;
  /** Tamaño del número de las cartas. */
  num: Size;
  /** Suma forma y contraste a lo que de otro modo se distingue solo por color. */
  noColor: boolean;
  /** La Ambientación elegida. */
  ambient: Ambient;
}

export const defaultLook = (): Look => ({ theme: 'esmeralda', felt: 'pano', text: 0, num: 0, noColor: false, ambient: 'hotel' });

/** Cuánto crece el texto en cada paso. */
export const TEXT_SCALE = [1, 1.12, 1.25];
/** Cuánto crece el número de las cartas en cada paso. */
export const NUM_SCALE = [1, 1.09, 1.18];

interface Palette {
  /** Fondo: centro, medio y borde. */
  bg: [string, string, string];
  /** Texto apoyado directamente sobre el fondo, y su versión tenue. */
  on: string;
  onDim: string;
  /** Degradado de los títulos. */
  title: [string, string];
  /** Líneas del marco y detalles finos sobre el fondo. */
  line: string;
  /** Trama de rombos del fondo. */
  weave: string;
  light: boolean;
}

export const PALETTES: Record<Theme, Palette> = {
  esmeralda: {
    bg: ['#1e4b47', '#143330', '#0c211f'],
    on: '#efe9d6',
    onDim: '#aa9762',
    title: ['#ffffff', '#9c9c9c'],
    line: '#aa9762',
    weave: 'rgba(255, 255, 255, 0.018)',
    light: false,
  },
  medianoche: {
    bg: ['#24356b', '#162147', '#0b1128'],
    on: '#efe9d6',
    onDim: '#b3a47a',
    title: ['#ffffff', '#a3a9bd'],
    line: '#b3a47a',
    weave: 'rgba(255, 255, 255, 0.02)',
    light: false,
  },
  borgona: {
    bg: ['#6b2233', '#451421', '#240a11'],
    on: '#f3ead8',
    onDim: '#c9b27a',
    title: ['#ffffff', '#c9b4b4'],
    line: '#c9b27a',
    weave: 'rgba(255, 255, 255, 0.022)',
    light: false,
  },
  onix: {
    bg: ['#1c1c1c', '#0d0d0d', '#000000'],
    on: '#ffffff',
    onDim: '#e6cf8c',
    title: ['#ffffff', '#d0d0d0'],
    line: '#e6cf8c',
    weave: 'rgba(255, 255, 255, 0.03)',
    light: false,
  },
  marfil: {
    bg: ['#fbf6e6', '#efe6cc', '#dccfa9'],
    on: '#2d2a23',
    onDim: '#6b5a2e',
    title: ['#3a321f', '#7a6330'],
    line: '#8a7338',
    weave: 'rgba(90, 67, 32, 0.05)',
    light: true,
  },
};

const oneOf = <T>(v: unknown, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

/** Completa y corrige una apariencia guardada, que puede venir incompleta o de otra versión. */
export function cleanLook(saved: Partial<Look> | null | undefined): Look {
  const d = defaultLook();
  return {
    theme: oneOf(saved?.theme, THEMES, d.theme),
    felt: oneOf(saved?.felt, FELTS, d.felt),
    text: oneOf(saved?.text, SIZES, d.text),
    num: oneOf(saved?.num, SIZES, d.num),
    noColor: saved?.noColor === true,
    ambient: oneOf(saved?.ambient, AMBIENTS, d.ambient),
  };
}

/** Las variables de CSS que corresponden a una apariencia. */
export function lookVars(look: Look): Record<string, string> {
  const p = PALETTES[look.theme];
  return {
    '--bg1': p.bg[0],
    '--bg2': p.bg[1],
    '--bg3': p.bg[2],
    '--on-bg': p.on,
    '--on-bg-dim': p.onDim,
    '--title-a': p.title[0],
    '--title-b': p.title[1],
    '--line': p.line,
    '--weave': p.weave,
    '--ts': String(TEXT_SCALE[look.text]),
  };
}

/** Vuelca la apariencia a la página. */
export function applyLook(look: Look, root: HTMLElement = document.documentElement) {
  for (const [name, value] of Object.entries(lookVars(look))) root.style.setProperty(name, value);
  root.dataset.theme = look.theme;
  root.dataset.felt = look.felt;
  root.classList.toggle('nocolor', look.noColor);
  root.style.colorScheme = PALETTES[look.theme].light ? 'light' : 'dark';
}
