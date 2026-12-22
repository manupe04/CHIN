import { CLEAR, type Palette } from './palette';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  key: string;
}

/**
 * Convierte una grilla en rectángulos de un solo color: junta los píxeles seguidos de cada fila y
 * después las tiras iguales de filas consecutivas. Así un dibujo pesa decenas de rectángulos, no cientos.
 */
export function gridToRects(grid: readonly string[]): Rect[] {
  const done: Rect[] = [];
  let open = new Map<string, Rect>();
  grid.forEach((row, y) => {
    const next = new Map<string, Rect>();
    for (let x = 0; x < row.length; ) {
      const key = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === key) end++;
      if (key !== CLEAR) {
        const id = `${x},${end - x},${key}`;
        const prev = open.get(id);
        if (prev) {
          prev.h++;
          open.delete(id);
          next.set(id, prev);
        } else next.set(id, { x, y, w: end - x, h: 1, key });
      }
      x = end;
    }
    done.push(...open.values());
    open = next;
  });
  done.push(...open.values());
  return done.sort((a, b) => a.y - b.y || a.x - b.x);
}

export interface Layer {
  fill: string;
  d: string;
}

/** Un trazado por color, listo para `<path fill d>`. */
export function toLayers(grid: readonly string[], palette: Palette): Layer[] {
  const byKey = new Map<string, string[]>();
  for (const r of gridToRects(grid)) {
    const list = byKey.get(r.key) ?? [];
    list.push(`M${r.x} ${r.y}h${r.w}v${r.h}h-${r.w}z`);
    byKey.set(r.key, list);
  }
  return [...byKey].map(([key, parts]) => ({ fill: palette[key], d: parts.join('') }));
}
