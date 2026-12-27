/** The cord of a Garland, in art pixels: a parabola tied at both ends. */

/** How far the cord is below its nails at column `x`. */
export function cordAt(x: number, width: number, sag: number): number {
  const t = x / (width - 1);
  return Math.round(4 * sag * t * (1 - t));
}

/** The cord as an SVG path one pixel thick, with no gap where it steps down. It leaves room for the nails (row 1). */
export function cordPath(width: number, sag: number): string {
  let d = '';
  for (let x = 0; x < width; x++) {
    const y = cordAt(x, width, sag);
    // on each side the column reaches the row of its neighbour nearer the nail
    const from = cordAt(x < width / 2 ? Math.max(0, x - 1) : Math.min(width - 1, x + 1), width, sag);
    const top = Math.min(y, from + 1);
    d += `M${x} ${top + 1}h1v${y - top + 1}h-1z`;
  }
  return d;
}
