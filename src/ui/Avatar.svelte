<script lang="ts">
  import { avatarSvg, type Portrait } from '../avatar/avatar';
  import { PORTRAIT_SIDE } from '../lib/photo';

  /**
   * The 32 x 32 pixel portrait, without a frame. With `photo` that picture is shown instead, reduced to the
   * same 32 x 32 grid. Without `scale` it fills the width of its container, which should then be a whole
   * multiple of 32 art pixels; with `scale` it sizes itself to that many screen pixels per art pixel.
   */
  let {
    recipe,
    title = '',
    photo = null,
    scale,
  }: { recipe: Portrait; title?: string; photo?: string | null; scale?: 1 | 2 | 3 | 4 } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();

  // The stored picture keeps its full size; only what is drawn here is reduced, so nothing is lost.
  $effect(() => {
    const target = canvas;
    const source = photo;
    if (!target || !source) return;
    let current = true;
    const img = new Image();
    img.onload = () => {
      const ctx = target.getContext('2d');
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      if (!current || !ctx || !side) return;
      ctx.clearRect(0, 0, PORTRAIT_SIDE, PORTRAIT_SIDE);
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, PORTRAIT_SIDE, PORTRAIT_SIDE);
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
    width={PORTRAIT_SIDE}
    height={PORTRAIT_SIDE}
    role={title ? 'img' : undefined}
    aria-label={title || undefined}
    aria-hidden={title ? undefined : 'true'}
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
