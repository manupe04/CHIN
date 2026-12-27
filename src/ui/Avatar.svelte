<script lang="ts">
  import { avatarSvg, type Portrait } from '../avatar/avatar';
  import { PHOTO_ART_SIDE, PHOTO_SIDE, photoGrid, pixelatePhoto } from '../lib/photo';

  /**
   * The pixel portrait, without a frame. A built Avatar is a 32 x 32 drawing. With `photo` that picture is shown
   * instead, pixelated to 64 x 64 (32 x 32 in a box that cannot hold 64 a whole number of times). Without `scale`
   * it fills the width of its container, which should then be a whole multiple of 32 art pixels; with `scale` it
   * sizes itself to that many screen pixels per art pixel of the 32 grid.
   */
  let {
    recipe,
    title = '',
    photo = null,
    scale,
  }: { recipe: Portrait; title?: string; photo?: string | null; scale?: 1 | 2 | 3 | 4 } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  let box = $state(0);
  const grid = $derived(photoGrid(box));

  // The stored picture keeps its full size; only what is drawn here is pixelated, so nothing is lost.
  $effect(() => {
    const target = canvas;
    const source = photo;
    const n = grid;
    if (!target || !source) return;
    let current = true;
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const full = Math.min(side, PHOTO_SIDE);
      const work = document.createElement('canvas');
      work.width = work.height = full;
      const read = work.getContext('2d', { willReadFrequently: true });
      if (!current || !read || !full) return;
      read.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, full, full);
      const pixels = pixelatePhoto(read.getImageData(0, 0, full, full), n);
      target.width = target.height = n;
      target.getContext('2d')?.putImageData(new ImageData(pixels, n, n), 0, 0);
    };
    img.src = source;
    return () => {
      current = false;
    };
  });
</script>

{#if photo}
  <!-- The picture is also the background, so it still shows if the canvas cannot be drawn. -->
  <canvas
    class="avatar photo"
    class:fixed={scale !== undefined}
    style:--scale={scale}
    style:background-image="url({photo})"
    width={PHOTO_ART_SIDE}
    height={PHOTO_ART_SIDE}
    role={title ? 'img' : undefined}
    aria-label={title || undefined}
    aria-hidden={title ? undefined : 'true'}
    bind:clientWidth={box}
    bind:this={canvas}
  ></canvas>
{:else}
  <span class="avatar" class:fixed={scale !== undefined} style:--scale={scale}>{@html avatarSvg(recipe, title)}</span>
{/if}

<style>
  .avatar {
    display: block;
    box-sizing: border-box;
    width: 100%;
    aspect-ratio: 1;
    flex: none;
    image-rendering: pixelated;
  }
  /* One art pixel is `--px` screen pixels (1 on a phone, 2 on a wide screen); `--scale` multiplies it by a whole number. */
  .fixed {
    width: calc(var(--px, 1px) * 32 * var(--scale));
  }
  .photo {
    background: #1a100c center / cover no-repeat;
  }
  .avatar :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    shape-rendering: crispEdges;
  }
</style>
