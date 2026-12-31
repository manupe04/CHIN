<script lang="ts">
  import { SIDE, avatarPixels, type Portrait } from '../avatar/avatar';
  import { PHOTO_ART_SIDE, PHOTO_SIDE, photoGrid, pixelatePhoto } from '../lib/photo';

  /**
   * The pixel portrait, without a frame. A built Avatar is a 64 x 64 drawing. With `photo` that picture is shown
   * instead, pixelated to 64 x 64 (32 x 32 in a box that cannot hold 64 a whole number of times). Without `scale` it
   * fills the width of its container; with `scale` it sizes itself to 32 times that many screen pixels.
   */
  let {
    recipe,
    title = '',
    photo = null,
    scale,
  }: { recipe: Portrait; title?: string; photo?: string | null; scale?: 1 | 2 | 3 | 4 } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  let box = $state(0);
  let density = $state(1);
  const grid = $derived(photoGrid(box));
  /**
   * How many screen pixels an art pixel takes. When it is a fraction under 3, whole art pixels would come out of
   * visibly different sizes, or go missing under 1, and that eats the eyes first: there the browser blends them.
   */
  const each = $derived((box * density) / SIDE);
  const soft = $derived(!photo && box > 0 && each < 3 && Math.abs(each - Math.round(each)) > 0.01);

  $effect(() => {
    if (canvas && !photo) canvas.getContext('2d')?.putImageData(new ImageData(avatarPixels(recipe), SIDE, SIDE), 0, 0);
  });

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

<svelte:window bind:devicePixelRatio={density} />

<!-- A canvas each: the picture changes the size of its own. It is also the background, in case the canvas cannot be drawn. -->
{#key photo === null}
  <canvas
    class="avatar"
    class:fixed={scale !== undefined}
    class:photo
    class:soft
    style:--scale={scale}
    style:background-image={photo ? `url(${photo})` : undefined}
    width={photo ? PHOTO_ART_SIDE : SIDE}
    height={photo ? PHOTO_ART_SIDE : SIDE}
    role={title ? 'img' : undefined}
    aria-label={title || undefined}
    aria-hidden={title ? undefined : 'true'}
    bind:clientWidth={box}
    bind:this={canvas}
  ></canvas>
{/key}

<style>
  .avatar {
    display: block;
    box-sizing: border-box;
    width: 100%;
    aspect-ratio: 1;
    flex: none;
    image-rendering: pixelated;
  }
  .soft {
    image-rendering: auto;
  }
  /* `--px` is 1 on a phone and 2 on a wide screen; `--scale` multiplies it by a whole number. */
  .fixed {
    width: calc(var(--px, 1px) * 32 * var(--scale));
  }
  .photo {
    background: #1a100c center / cover no-repeat;
  }
</style>
