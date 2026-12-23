/**
 * Pixel art that only the table uses, copied from the mockups (design/pixel/table.html and tutorial.html).
 * Every path is made of 1 art pixel tall runs; draw it at 1 art pixel per cell, never scaled.
 */
export interface ArtLayer {
  fill: string;
  d: string;
}

/** The gold arrow of the lesson guide, pointing down at the thing to act on: 16 x 17 art pixels. */
export const POINTER: ArtLayer[] = [
  { fill: '#1a100c', d: 'M4 0h8v1h-8zM4 1h1v1h-1zM11 1h1v1h-1zM4 2h1v1h-1zM11 2h1v1h-1zM4 3h1v1h-1zM11 3h1v1h-1zM4 4h1v1h-1zM11 4h1v1h-1zM4 5h1v1h-1zM11 5h1v1h-1zM4 6h1v1h-1zM11 6h1v1h-1zM4 7h1v1h-1zM11 7h1v1h-1zM0 8h5v1h-5zM11 8h5v1h-5zM1 9h1v1h-1zM14 9h1v1h-1zM2 10h1v1h-1zM13 10h1v1h-1zM3 11h1v1h-1zM12 11h1v1h-1zM4 12h1v1h-1zM11 12h1v1h-1zM5 13h1v1h-1zM10 13h1v1h-1zM6 14h1v1h-1zM9 14h1v1h-1zM7 15h2v1h-2zM7 16h2v1h-2z' },
  { fill: '#fff1a8', d: 'M5 1h1v1h-1zM5 2h1v1h-1zM5 3h1v1h-1zM5 4h1v1h-1zM5 5h1v1h-1zM5 6h1v1h-1zM5 7h1v1h-1zM5 8h1v1h-1zM2 9h1v1h-1zM3 10h1v1h-1zM4 11h1v1h-1zM5 12h1v1h-1zM6 13h1v1h-1zM7 14h1v1h-1z' },
  { fill: '#f6c83a', d: 'M6 1h4v1h-4zM6 2h4v1h-4zM6 3h4v1h-4zM6 4h4v1h-4zM6 5h4v1h-4zM6 6h4v1h-4zM6 7h4v1h-4zM6 8h4v1h-4zM3 9h10v1h-10zM4 10h8v1h-8zM5 11h6v1h-6zM6 12h4v1h-4zM7 13h2v1h-2z' },
  { fill: '#d8901c', d: 'M10 1h1v1h-1zM10 2h1v1h-1zM10 3h1v1h-1zM10 4h1v1h-1zM10 5h1v1h-1zM10 6h1v1h-1zM10 7h1v1h-1zM10 8h1v1h-1zM13 9h1v1h-1zM12 10h1v1h-1zM11 11h1v1h-1zM10 12h1v1h-1zM9 13h1v1h-1zM8 14h1v1h-1z' },
];

/** Two bars: the pause icon, 16 x 16 art pixels, in the text colour. */
export const PAUSE_ICON = 'M3 2h4v12h-4zM9 2h4v12h-4z';
