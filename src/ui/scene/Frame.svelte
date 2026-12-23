<!--
  LEGACY: the fixed scaled canvas, kept for the screens not yet on Shell.svelte (docs/adr/0005). Nothing new may
  use it. It goes away, with fit.ts, Scene.svelte and LongScene.svelte, when the last screen moves.

  Frame: the root of every legacy pixel screen, and the only place where the art canvas meets the viewport.

  THE FIT RULE (one rule, every screen; the arithmetic and its tests are in fit.ts):
    1. The art lives on a fixed canvas in art pixels (ap): 390 x 844 in portrait, 720 x 450 in landscape.
       Write the landscape layout of a screen under `@media (orientation: landscape)`, never a width breakpoint.
    2. One ap is `--n` CSS px, always an integer. When the canvas fits the viewport a whole number of times with
       little room to spare, the frame is drawn 1:1 at that density, centred, with dark bands around it.
    3. Otherwise the frame is drawn at the next density up and scaled down as a whole (`--fit` below 1, a uniform
       `transform: scale` with `image-rendering: pixelated`) until it touches the viewport on its tightest axis.
       That is what happens on a 360 x 640 phone, a phone on its side, or a 1366 x 768 laptop.
    4. The page never scrolls and the canvas is never cropped: this element is fixed to the viewport, and the frame
       always fits inside it. Content longer than the canvas scrolls inside its own panel (LongScene.svelte).

  Everything inside is positioned in art pixels from the frame's top-left (`.at` with --x / --y, see pixel.css).
  The frame also puts `.px` on its root, which is what switches the pixel component classes on.

  Props
    variant   'room' (default: menus, tall room over the table), 'stage' (gameplay: short room, deep table) or
              'bare' (no scene geometry; bring your own layers). Sets the geometry variables below.
    label     accessible name of the screen (aria-label of the <main>), optional.
    children  the layers and the content.

  Variables it provides to its content (all in ap): --sw, --sh canvas size; --sr room layer height; --yf far table
  edge; on 'stage' also --hud-y, --mid-y, --near-y.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    variant = 'room',
    label = undefined,
    children,
  }: { variant?: 'room' | 'stage' | 'bare'; label?: string; children: Snippet } = $props();
</script>

<main class="px scene" data-variant={variant} aria-label={label}>
  <div class="scene__frame">
    {@render children()}
  </div>
</main>

<style>
  .scene {
    --sw: 390;
    --sh: 844;
    --sr: 392;
    --yf: 412;
    position: fixed;
    inset: 0;
    z-index: 0;
    isolation: isolate;
    overflow: hidden;
    background: var(--ink-0);
  }
  .scene[data-variant='stage'] {
    --sr: 268;
    --yf: 288;
    --hud-y: 10;
    --mid-y: 360;
    --near-y: 680;
  }
  @media (orientation: landscape) {
    .scene {
      --sw: 720;
      --sh: 450;
      --sr: 214;
      --yf: 228;
    }
    .scene[data-variant='stage'] {
      --sr: 150;
      --yf: 164;
      --hud-y: 10;
      --mid-y: 180;
      --near-y: 316;
    }
  }
  /* The canvas. Its layout size is the full-density canvas; the transform only ever shrinks it, as one piece,
     around its centre. It is centred by its own offsets (so it stays centred when that layout size is larger than
     the viewport), rounded down to a whole pixel so that 1:1 art never lands on half a pixel. */
  .scene__frame {
    position: absolute;
    left: calc(50% - var(--px) * var(--sw) / 2);
    top: calc(50% - var(--px) * var(--sh) / 2);
    left: round(down, calc(50% - var(--px) * var(--sw) / 2), 1px);
    top: round(down, calc(50% - var(--px) * var(--sh) / 2), 1px);
    width: calc(var(--px) * var(--sw));
    height: calc(var(--px) * var(--sh));
    overflow: hidden;
    background: var(--wall-900);
    transform: scale(var(--fit));
    transform-origin: center;
    image-rendering: pixelated;
  }
</style>
