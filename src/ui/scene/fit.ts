/**
 * LEGACY: only the screens still on Frame.svelte use this; new screens use the fluid Shell.svelte (docs/adr/0005).
 *
 * THE FIT RULE: how the fixed art canvas meets any viewport. Every screen uses it through `Frame.svelte`;
 * nothing else in the app decides a size from the viewport.
 *
 * 1. Canvas. The art is drawn on a fixed canvas measured in art pixels (ap): 390 x 844 in portrait ("phone"),
 *    720 x 450 in landscape ("wide"). The choice is the CSS `orientation` media query, so a screen writes its wide
 *    layout under `@media (orientation: landscape)` and never under a width breakpoint.
 * 2. Density. One ap is `--n` CSS px, always an integer. `fit` = how many times the canvas fits the viewport
 *    (the smaller of the two axes). When the whole number below `fit` wastes at most SNAP of the screen, that is the
 *    density and the frame is drawn 1:1, crisp, with dark bands around it.
 * 3. Scale. Otherwise the frame is drawn at the next density up and scaled down as a whole (`--fit`, a uniform
 *    `transform: scale` below 1 on the frame, `image-rendering: pixelated`) until it touches the viewport on its
 *    tightest axis. That covers every viewport smaller than the canvas (360 x 640, a phone on its side) and the
 *    in-between desktops (1366 x 768, 1920 x 1080).
 *
 * So the canvas is never cropped and the page never scrolls: the frame always fits inside the viewport, and
 * content longer than the canvas scrolls inside its own panel (`LongScene.svelte`).
 */

export type Layout = 'phone' | 'wide';
export interface Fit {
  layout: Layout;
  /** CSS px per art pixel, an integer. */
  n: number;
  /** Uniform scale applied to the whole frame, 1 or less. */
  scale: number;
}

/** The canvas of each layout, in art pixels. */
export const CANVAS: Record<Layout, { w: number; h: number }> = {
  phone: { w: 390, h: 844 },
  wide: { w: 720, h: 450 },
};

/** How much of the viewport an integer density may leave empty before the frame is scaled instead. */
const SNAP = 1.15;

/** The fit for a viewport of `width` x `height` CSS px. */
export function fitFor(width: number, height: number): Fit {
  if (!(width > 0 && height > 0)) return { layout: 'phone', n: 1, scale: 1 };
  const layout: Layout = width > height ? 'wide' : 'phone';
  const canvas = CANVAS[layout];
  const raw = Math.min(width / canvas.w, height / canvas.h);
  const whole = Math.floor(raw);
  if (whole >= 1 && raw / whole <= SNAP) return { layout, n: whole, scale: 1 };
  const n = whole + 1;
  return { layout, n, scale: raw / n };
}

/** The fit in use, for code that has to turn screen distances into art pixels (pointer maths, flights). */
export let currentFit: Fit = { layout: 'phone', n: 1, scale: 1 };

/**
 * Keeps `--n` and `--fit` on the root element in step with the viewport. Call it once, before the app mounts,
 * so the first paint already has the right density.
 */
export function installFit(root: HTMLElement = document.documentElement): () => void {
  const apply = () => {
    currentFit = fitFor(window.innerWidth, window.innerHeight);
    root.style.setProperty('--n', String(currentFit.n));
    root.style.setProperty('--fit', currentFit.scale.toFixed(5));
    root.dataset.layout = currentFit.layout;
  };
  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', apply);
  return () => {
    window.removeEventListener('resize', apply);
    window.removeEventListener('orientationchange', apply);
  };
}
