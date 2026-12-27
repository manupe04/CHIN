/**
 * Pixel glyphs shared by the atoms: stars, state icons and the chevron.
 * Copied from the <symbol> blocks of the mockups (design/pixel/foundation.html, rivals.html, options.html);
 * every path is 1 x 1 art pixel rectangles. `body` is trusted static markup, rendered with {@html}.
 */
export interface Glyph {
  /** SVG viewBox, in art pixels. */
  box: string;
  /** The paths. Icons use `currentColor`; stars carry their own colours. */
  body: string;
}

export const GLYPHS = {
  'star-full': {
    box: '0 0 11 11',
    body: '<path fill="var(--ink-0)" d="M5 0h1v1h-1zM4 1h1v1h-1zM6 1h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM1 3h3v1h-3zM7 3h3v1h-3zM0 4h1v1h-1zM10 4h1v1h-1zM1 5h1v1h-1zM9 5h1v1h-1zM2 6h1v1h-1zM8 6h1v1h-1zM2 7h1v1h-1zM8 7h1v1h-1zM2 8h1v1h-1zM5 8h1v1h-1zM8 8h1v1h-1zM3 9h2v1h-2zM6 9h2v1h-2z"/><path fill="var(--gold-500)" d="M5 1h1v1h-1zM5 2h1v1h-1zM5 3h2v1h-2zM5 4h5v1h-5zM2 5h7v1h-7zM3 6h5v1h-5z"/><path fill="var(--gold-100)" d="M4 3h1v1h-1zM1 4h4v1h-4z"/><path fill="var(--gold-600)" d="M3 7h5v1h-5zM3 8h2v1h-2zM6 8h2v1h-2z"/>',
  },
  'star-half': {
    box: '0 0 11 11',
    body: '<path fill="var(--ink-0)" d="M5 0h1v1h-1zM4 1h1v1h-1zM6 1h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM1 3h3v1h-3zM7 3h3v1h-3zM0 4h1v1h-1zM10 4h1v1h-1zM1 5h1v1h-1zM9 5h1v1h-1zM2 6h1v1h-1zM8 6h1v1h-1zM2 7h1v1h-1zM8 7h1v1h-1zM2 8h1v1h-1zM5 8h1v1h-1zM8 8h1v1h-1zM3 9h2v1h-2zM6 9h2v1h-2z"/><path fill="var(--gold-500)" d="M5 1h1v1h-1zM5 2h1v1h-1zM5 3h1v1h-1zM5 4h1v1h-1zM2 5h4v1h-4zM3 6h3v1h-3z"/><path fill="var(--gold-100)" d="M4 3h1v1h-1zM1 4h4v1h-4z"/><path fill="var(--wood-800)" d="M6 3h1v1h-1zM6 4h4v1h-4zM6 5h3v1h-3zM6 6h2v1h-2zM6 7h2v1h-2zM6 8h2v1h-2z"/><path fill="var(--gold-600)" d="M3 7h3v1h-3zM3 8h2v1h-2z"/>',
  },
  'star-empty': {
    box: '0 0 11 11',
    body: '<path fill="var(--ink-0)" d="M5 0h1v1h-1zM4 1h1v1h-1zM6 1h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM1 3h3v1h-3zM7 3h3v1h-3zM0 4h1v1h-1zM10 4h1v1h-1zM1 5h1v1h-1zM9 5h1v1h-1zM2 6h1v1h-1zM8 6h1v1h-1zM2 7h1v1h-1zM8 7h1v1h-1zM2 8h1v1h-1zM5 8h1v1h-1zM8 8h1v1h-1zM3 9h2v1h-2zM6 9h2v1h-2z"/><path fill="var(--wood-800)" d="M5 1h1v1h-1zM5 2h1v1h-1zM4 3h3v1h-3zM1 4h9v1h-9zM2 5h7v1h-7zM3 6h5v1h-5zM3 7h5v1h-5zM3 8h2v1h-2zM6 8h2v1h-2z"/>',
  },
  'i-ok': {
    box: '0 0 16 16',
    body: '<path fill="currentColor" d="M14 3h2v1h-2zM13 4h3v1h-3zM12 5h3v1h-3zM2 6h2v1h-2zM11 6h3v1h-3zM2 7h3v1h-3zM10 7h3v1h-3zM3 8h3v1h-3zM9 8h3v1h-3zM4 9h3v1h-3zM8 9h3v1h-3zM5 10h5v1h-5zM6 11h3v1h-3zM7 12h1v1h-1z"/>',
  },
  'i-warn': {
    box: '0 0 16 16',
    body: '<path fill="currentColor" d="M7 1h2v1h-2zM7 2h2v1h-2zM6 3h4v1h-4zM6 4h4v1h-4zM5 5h2v1h-2zM9 5h2v1h-2zM5 6h2v1h-2zM9 6h2v1h-2zM4 7h3v1h-3zM9 7h3v1h-3zM4 8h3v1h-3zM9 8h3v1h-3zM3 9h4v1h-4zM9 9h4v1h-4zM3 10h10v1h-10zM2 11h4v1h-4zM10 11h4v1h-4zM2 12h12v1h-12zM1 13h14v1h-14z"/><path fill="#1a100c" d="M7 5h2v1h-2zM7 6h2v1h-2zM7 7h2v1h-2zM7 8h2v1h-2zM7 9h2v1h-2zM6 11h4v1h-4z"/>',
  },
  'i-error': {
    box: '0 0 16 16',
    body: '<path fill="currentColor" d="M2 2h2v1h-2zM12 2h2v1h-2zM2 3h3v1h-3zM11 3h3v1h-3zM3 4h3v1h-3zM10 4h3v1h-3zM4 5h3v1h-3zM9 5h3v1h-3zM5 6h6v1h-6zM6 7h4v1h-4zM6 8h4v1h-4zM5 9h6v1h-6zM4 10h3v1h-3zM9 10h3v1h-3zM3 11h3v1h-3zM10 11h3v1h-3zM2 12h3v1h-3zM11 12h3v1h-3zM2 13h2v1h-2zM12 13h2v1h-2z"/>',
  },
  'i-info': {
    box: '0 0 16 16',
    body: '<path fill="currentColor" d="M6 1h4v1h-4zM6 2h4v1h-4zM6 4h4v1h-4zM6 5h4v1h-4zM6 6h4v1h-4zM6 7h4v1h-4zM6 8h4v1h-4zM6 9h4v1h-4zM6 10h4v1h-4zM5 11h6v1h-6z"/>',
  },
  'i-chevron': {
    box: '0 0 6 11',
    body: '<path fill="currentColor" d="M0 0h1v1h-1zM0 1h2v1h-2zM1 2h2v1h-2zM2 3h2v1h-2zM3 4h2v1h-2zM4 5h2v1h-2zM3 6h2v1h-2zM2 7h2v1h-2zM1 8h2v1h-2zM0 9h2v1h-2zM0 10h1v1h-1z"/>',
  },
} satisfies Record<string, Glyph>;

export type GlyphName = keyof typeof GLYPHS;
