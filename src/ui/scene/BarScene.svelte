<!--
  BarScene: the bodegón seen from the customers' side: the wall, the Mozo behind the counter and a row of red stools
  in front of it. Only the welcome, Home and Options use it, inside <Shell background="bar">. Nothing scrolls: the
  counter takes a share of the height and the wall the rest.

  Two halves: the room, with the Mozo in its middle, and your `children`. Home has the choices at the left and the logo
  over the Mozo; `split` (Options and the tutorial) has the room at the left. The Mozo has one size and one height for a
  given screen (--mozo and --tall), so he never changes when the player goes from one to the other.

  Depth, from far to near: the cabinet (BackBar, small and veiled), the Mozo with his shadow on it, the drinks on the
  tin of the counter, the stools. The cabinet is always taller than the Mozo, and the logo is on the wall over it.

  Scale: every piece grows by a whole factor, set here: --piece for what is near, --far for the cabinet, --mozo for him.
  --logo is for `head`. It goes by the height of the screen, and is not always whole on phones, where screens are dense.

  Art: PNG files in assets/pixel/scenery/ (wall/, bottles/, stool.png, mozo.png), drawn in Pixelorama.

  Props
    head      optional, not in `split`: the logo, 240 x 84 art pixels at --logo.
    children  the choices. In `split`, a heading (`.sign`) that is a direct child gets its size here, so every title is
              the same.
    split     see above.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import fernet from '../../assets/pixel/scenery/bottles/fernet.png';
  import malbec from '../../assets/pixel/scenery/bottles/malbec.png';
  import fernetCola from '../../assets/pixel/scenery/glasses/fernet-cola.png';
  import flute from '../../assets/pixel/scenery/glasses/flute.png';
  import whisky from '../../assets/pixel/scenery/glasses/whisky.png';
  import wine from '../../assets/pixel/scenery/glasses/wine.png';
  import mozo from '../../assets/pixel/scenery/mozo.png';
  import stool from '../../assets/pixel/scenery/stool.png';
  import BackBar from './BackBar.svelte';

  let { head = undefined, children, split = false }: { head?: Snippet; children: Snippet; split?: boolean } = $props();

  /** What is served on the counter, at each side of the Mozo and from him outwards, with native widths. It goes in
      sets: a bottle with its drink, then other drinks. A set that does not fit whole stays out. */
  const LEFT = [
    [{ src: fernet, w: 24 }, { src: fernetCola, w: 20 }],
    [{ src: flute, w: 14 }, { src: flute, w: 14 }],
  ];
  const RIGHT = [
    [{ src: malbec, w: 20 }, { src: wine, w: 20 }],
    [{ src: whisky, w: 24 }],
  ];
  const STOOLS = 3;
</script>

{#snippet row(sets: typeof LEFT)}
  {#each sets as set, s (s)}
    <div class="bar__set">
      {#each set as { src, w }, i (i)}<img class="bar__drink" {src} alt="" style:--w={w} />{/each}
    </div>
  {/each}
{/snippet}

<div class={['bar', split && 'bar--split']}>
  <div class="bar__wall">
    <div class="bar__room">
      <div class="bar__scenery" aria-hidden="true">
        <div class="bar__shelves"><BackBar /></div>
        <img class="bar__mozo" src={mozo} alt="" />
        <div class="bar__standing bar__standing--left">{@render row(LEFT)}</div>
        <div class="bar__standing bar__standing--right">{@render row(RIGHT)}</div>
      </div>
      {#if head}<div class="bar__head">{@render head()}</div>{/if}
    </div>
    <div class="bar__choices">{@render children()}</div>
  </div>
  <div class="bar__counter" aria-hidden="true">
    {#each { length: STOOLS }, i (i)}<img class="bar__stool" src={stool} alt="" />{/each}
  </div>
</div>

<style>
  .bar {
    --piece: 2;
    --far: 1;
    --mozo: 2;
    --logo: 1.25;
    /* how much of the height is counter */
    --front: max(56px, 16dvh);
    /* the wall over it; the cabinet, which takes what the logo leaves (its last rows are empty) up to three roomy
       shelves; and the Mozo, whose hair stays under the top of the cabinet. He is cut from below. */
    --wall: calc(100dvh - env(safe-area-inset-top, 0px) - var(--front));
    --cabinet: min(270px * var(--far), round(down, var(--wall) - 82px * var(--logo), 1px * var(--far)));
    --tall: min(136px * var(--mozo), round(down, var(--cabinet) - 2px * var(--mozo), 1px * var(--mozo)));
    --left: env(safe-area-inset-left, 0px);
    --right: env(safe-area-inset-right, 0px);
    position: relative;
    isolation: isolate;
    overflow: hidden;
    flex: 1 1 0;
    min-height: 0;
    display: grid;
    grid-template-rows: minmax(0, 1fr) var(--front);
    grid-template-columns: minmax(0, 1fr);
    background: radial-gradient(45% 55% at 68% 30%, var(--c-glow), transparent) var(--wall-800);
    /* the counter: tin mixed from chalk and slate, and small petrol and bone tiles, held back so the stools and the
       buttons stay the most visible things */
    --zinc-hi: color-mix(in srgb, var(--chalk) 72%, var(--teal-800));
    --zinc: color-mix(in srgb, var(--chalk-dim) 52%, var(--slate-700));
    --zinc-lo: color-mix(in srgb, var(--chalk-dim) 30%, var(--slate-800));
  }
  /* The dim: the corners go toward black. Scenery sits under it, content over it. */
  .bar::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: radial-gradient(100% 100% at 50% 46%, transparent 55%, var(--c-dim) 125%);
  }

  .bar__wall {
    display: grid;
    grid-template-columns: minmax(0, 9fr) minmax(calc(240px * var(--logo)), 11fr);
    grid-template-rows: minmax(0, 1fr);
    column-gap: var(--s-8);
    min-height: 0;
    padding: env(safe-area-inset-top, 0px) var(--right) 0 calc(var(--left) + var(--s-8));
  }
  .bar__room {
    grid-area: 1 / 2;
    position: relative;
    min-width: 0;
  }
  .bar__choices {
    grid-area: 1 / 1;
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--s-8);
    min-width: 0;
    min-height: 0;
    padding-inline: var(--s-6);
    --art: 2;
  }
  .bar--split {
    background: radial-gradient(45% 55% at 27% 30%, var(--c-glow), transparent) var(--wall-800);
  }
  .bar--split .bar__wall {
    grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
    padding: env(safe-area-inset-top, 0px) calc(var(--right) + var(--gutter)) 0 var(--left);
  }
  .bar--split .bar__room {
    grid-area: 1 / 1;
  }
  .bar--split .bar__choices {
    grid-area: 1 / 2;
  }

  .bar__head {
    position: absolute;
    top: 0;
    left: 50%;
    translate: -50%;
    z-index: 2;
  }
  .bar__scenery {
    container-type: size;
    position: absolute;
    inset: 0;
  }
  .bar__scenery > * {
    position: absolute;
  }
  /* out to the edge of the screen */
  .bar__shelves {
    --art: var(--far);
    --post: calc(-7px * var(--far));
    inset: auto calc(var(--post) - var(--right)) 0 0;
    height: var(--cabinet);
  }
  /* no logo over it here: up to the back button */
  .bar--split .bar__shelves {
    height: min(290px * var(--far), round(down, var(--wall) - 74px, 1px * var(--far)));
    inset: auto 0 0 calc(var(--post) - var(--left));
  }
  .bar__mozo {
    bottom: 0;
    left: calc(50% - 48px * var(--mozo));
    width: calc(96px * var(--mozo));
    height: var(--tall);
    object-fit: cover;
    object-position: top;
    filter: drop-shadow(calc(5px * var(--mozo)) calc(3px * var(--mozo)) 0 color-mix(in srgb, var(--ink-0) 55%, transparent));
  }
  /* On the tin, which starts where the wall ends: nearer than the Mozo, so they are in front of his sleeves.
     A set that does not fit whole wraps to a second line, which is out of sight. */
  .bar__standing {
    --art: var(--piece);
    z-index: 1;
    bottom: -14px;
    height: calc(58px * var(--art));
    display: flex;
    flex-wrap: wrap;
    gap: calc(5px * var(--art));
    overflow: hidden;
  }
  .bar__set {
    flex: none;
    display: flex;
    flex-direction: inherit;
    gap: calc(2px * var(--art));
  }
  .bar__standing--left {
    left: 0;
    right: calc(50% + 42px * var(--mozo));
    flex-direction: row-reverse;
  }
  .bar__standing--right {
    left: calc(50% + 42px * var(--mozo));
    right: 0;
    padding-right: calc(3px * var(--art));
  }
  /* a box as tall as a bottle, so every line of them is */
  .bar__drink {
    flex: none;
    width: calc(var(--w) * 1px * var(--art));
    height: calc(58px * var(--art));
    object-fit: contain;
    object-position: bottom;
    filter: drop-shadow(calc(3px * var(--art)) 0 0 color-mix(in srgb, var(--ink-0) 45%, transparent));
  }

  /* The counter: the tin top, deep enough for the bottles to stand on it, the brass rail and the tiles. The stools are close to the eye, so only their seats come
     into view, always under the rail. */
  .bar__counter {
    --art: var(--piece);
    --tile: calc(12px * var(--art));
    position: relative;
    display: flex;
    justify-content: space-evenly;
    align-items: flex-start;
    padding-top: max(38px, var(--front) - 20px * var(--art));
    padding-inline: var(--left) var(--right);
    overflow: hidden;
    background:
      linear-gradient(
          var(--ink-0) 0 2px,
          var(--zinc-hi) 2px 4px,
          var(--zinc) 4px 18px,
          var(--zinc-lo) 18px 24px,
          var(--ink-0) 24px 26px,
          var(--brass-300) 26px 28px,
          var(--brass-500) 28px 30px,
          var(--ink-0) 30px 32px,
          transparent 32px
        )
        top / 100% 100% no-repeat,
      linear-gradient(90deg, var(--ink-0) 0 2px, transparent 2px) 0 32px / var(--tile) var(--tile),
      linear-gradient(var(--ink-0) 0 2px, transparent 2px) 0 32px / var(--tile) var(--tile),
      repeating-conic-gradient(
          color-mix(in srgb, var(--bone-400) 17%, var(--teal-900)) 0 25%,
          var(--teal-900) 0 50%
        )
        0 32px / calc(var(--tile) * 2) calc(var(--tile) * 2);
  }
  .bar__stool {
    flex: none;
    width: calc(48px * var(--art));
    height: calc(60px * var(--art));
    filter: drop-shadow(calc(3px * var(--art)) calc(1px * var(--art)) 0 color-mix(in srgb, var(--ink-0) 60%, transparent));
  }
  .bar__choices > :global(.sign) {
    flex: none;
    font-size: var(--fs-h1);
    line-height: var(--lh-h1);
    white-space: normal;
    text-wrap: balance;
  }

  @media (max-height: 379px) {
    .bar--split .bar__choices {
      gap: var(--s-4);
    }
  }
  /* the shortest phones: the bow tie of the Mozo comes before the logo */
  @media (max-height: 339px) {
    .bar {
      --logo: 1.125;
    }
  }
  @media (min-height: 380px) {
    .bar {
      --logo: calc(4 / 3);
    }
  }
  @media (min-height: 416px) {
    .bar {
      --logo: calc(5 / 3);
    }
  }
  /* A tablet or a computer. */
  @media (min-height: 561px) {
    .bar {
      --piece: 3;
      --far: 2;
      --mozo: 3;
      --logo: 2;
      --front: 14dvh;
    }
  }
  @media (min-width: 900px) and (min-height: 720px) {
    .bar {
      --logo: 2.5;
    }
  }
  @media (min-width: 1000px) and (min-height: 820px) {
    .bar {
      --logo: 3;
    }
  }
  @media (min-width: 1000px) and (min-height: 640px) {
    .bar__choices {
      gap: var(--s-16);
    }
    .bar__choices > :global(.sign) {
      font-size: var(--fs-display);
      line-height: var(--lh-display);
    }
  }
  @media (min-width: 1280px) and (min-height: 640px) {
    .bar__choices {
      --art: 3;
    }
  }
  @media (min-width: 1280px) and (min-height: 950px) {
    .bar {
      --mozo: 4;
    }
  }
  @media (min-width: 1500px) and (min-height: 1040px) {
    .bar {
      --logo: 4;
    }
  }
</style>
