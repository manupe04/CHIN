/**
 * Pixel art that only the table uses, copied from the mockups (design/pixel/table.html and tutorial.html).
 * Every path is made of 1 art pixel tall runs; draw it at 1 art pixel per cell, never scaled.
 */
export interface ArtLayer {
  fill: string;
  d: string;
}

/** The glass of beer on both sides of the word on the Chin button: 16 x 21 art pixels. */
export const GLASS: ArtLayer[] = [
  { fill: '#1a100c', d: 'M0 0h16v1h-16zM0 1h1v1h-1zM15 1h1v1h-1zM0 2h1v1h-1zM15 2h1v1h-1zM0 3h1v1h-1zM15 3h1v1h-1zM0 4h1v1h-1zM15 4h1v1h-1zM0 5h1v1h-1zM15 5h1v1h-1zM0 6h1v1h-1zM15 6h1v1h-1zM0 7h1v1h-1zM15 7h1v1h-1zM0 8h1v1h-1zM15 8h1v1h-1zM0 9h1v1h-1zM15 9h1v1h-1zM1 10h1v1h-1zM14 10h1v1h-1zM1 11h1v1h-1zM14 11h1v1h-1zM1 12h1v1h-1zM14 12h1v1h-1zM1 13h1v1h-1zM14 13h1v1h-1zM1 14h1v1h-1zM14 14h1v1h-1zM1 15h1v1h-1zM14 15h1v1h-1zM1 16h1v1h-1zM14 16h1v1h-1zM1 17h1v1h-1zM14 17h1v1h-1zM1 18h1v1h-1zM14 18h1v1h-1zM2 19h1v1h-1zM13 19h1v1h-1zM3 20h10v1h-10z' },
  { fill: '#7cc6f2', d: 'M1 1h1v1h-1zM14 1h1v1h-1zM1 2h1v1h-1zM14 2h1v1h-1zM1 3h1v1h-1zM14 3h1v1h-1zM1 4h1v1h-1zM14 4h1v1h-1zM1 5h1v1h-1zM14 5h1v1h-1zM1 6h1v1h-1zM14 6h1v1h-1zM1 7h1v1h-1zM14 7h1v1h-1zM1 8h1v1h-1zM14 8h1v1h-1zM1 9h1v1h-1zM14 9h1v1h-1zM2 10h1v1h-1zM13 10h1v1h-1zM2 11h1v1h-1zM13 11h1v1h-1zM2 12h1v1h-1zM13 12h1v1h-1zM2 13h1v1h-1zM13 13h1v1h-1zM2 14h1v1h-1zM13 14h1v1h-1zM2 15h1v1h-1zM13 15h1v1h-1zM2 16h1v1h-1zM13 16h1v1h-1zM2 17h1v1h-1zM13 17h1v1h-1zM2 18h1v1h-1zM13 18h1v1h-1zM3 19h10v1h-10z' },
  { fill: '#dff3ff', d: 'M2 1h12v1h-12zM2 2h12v1h-12zM2 3h12v1h-12zM2 4h12v1h-12z' },
  { fill: '#fff1a8', d: 'M2 5h12v1h-12zM2 6h2v1h-2zM2 7h2v1h-2zM2 8h2v1h-2zM2 9h2v1h-2zM3 10h2v1h-2zM3 11h2v1h-2zM3 12h2v1h-2zM3 13h2v1h-2z' },
  { fill: '#f6c83a', d: 'M4 6h10v1h-10zM4 7h10v1h-10zM4 8h10v1h-10zM4 9h10v1h-10zM0 10h1v1h-1zM5 10h8v1h-8zM15 10h1v1h-1zM0 11h1v1h-1zM5 11h8v1h-8zM15 11h1v1h-1zM0 12h1v1h-1zM5 12h8v1h-8zM15 12h1v1h-1zM0 13h1v1h-1zM5 13h8v1h-8zM15 13h1v1h-1zM0 14h1v1h-1zM3 14h10v1h-10zM15 14h1v1h-1zM0 15h1v1h-1zM3 15h10v1h-10zM15 15h1v1h-1zM0 16h1v1h-1zM3 16h10v1h-10zM15 16h1v1h-1z' },
  { fill: '#d8901c', d: 'M0 17h1v1h-1zM3 17h10v1h-10zM15 17h1v1h-1zM0 18h1v1h-1zM3 18h10v1h-10zM15 18h1v1h-1zM0 19h2v1h-2zM14 19h2v1h-2z' },
];

/** The gold arrow of the lesson guide, pointing down at the thing to act on: 16 x 17 art pixels. */
export const POINTER: ArtLayer[] = [
  { fill: '#1a100c', d: 'M4 0h8v1h-8zM4 1h1v1h-1zM11 1h1v1h-1zM4 2h1v1h-1zM11 2h1v1h-1zM4 3h1v1h-1zM11 3h1v1h-1zM4 4h1v1h-1zM11 4h1v1h-1zM4 5h1v1h-1zM11 5h1v1h-1zM4 6h1v1h-1zM11 6h1v1h-1zM4 7h1v1h-1zM11 7h1v1h-1zM0 8h5v1h-5zM11 8h5v1h-5zM1 9h1v1h-1zM14 9h1v1h-1zM2 10h1v1h-1zM13 10h1v1h-1zM3 11h1v1h-1zM12 11h1v1h-1zM4 12h1v1h-1zM11 12h1v1h-1zM5 13h1v1h-1zM10 13h1v1h-1zM6 14h1v1h-1zM9 14h1v1h-1zM7 15h2v1h-2zM7 16h2v1h-2z' },
  { fill: '#fff1a8', d: 'M5 1h1v1h-1zM5 2h1v1h-1zM5 3h1v1h-1zM5 4h1v1h-1zM5 5h1v1h-1zM5 6h1v1h-1zM5 7h1v1h-1zM5 8h1v1h-1zM2 9h1v1h-1zM3 10h1v1h-1zM4 11h1v1h-1zM5 12h1v1h-1zM6 13h1v1h-1zM7 14h1v1h-1z' },
  { fill: '#f6c83a', d: 'M6 1h4v1h-4zM6 2h4v1h-4zM6 3h4v1h-4zM6 4h4v1h-4zM6 5h4v1h-4zM6 6h4v1h-4zM6 7h4v1h-4zM6 8h4v1h-4zM3 9h10v1h-10zM4 10h8v1h-8zM5 11h6v1h-6zM6 12h4v1h-4zM7 13h2v1h-2z' },
  { fill: '#d8901c', d: 'M10 1h1v1h-1zM10 2h1v1h-1zM10 3h1v1h-1zM10 4h1v1h-1zM10 5h1v1h-1zM10 6h1v1h-1zM10 7h1v1h-1zM10 8h1v1h-1zM13 9h1v1h-1zM12 10h1v1h-1zM11 11h1v1h-1zM10 12h1v1h-1zM9 13h1v1h-1zM8 14h1v1h-1z' },
];

/** Two bars: the pause icon, 16 x 16 art pixels, in the text colour. */
export const PAUSE_ICON = 'M3 2h4v12h-4zM9 2h4v12h-4z';
