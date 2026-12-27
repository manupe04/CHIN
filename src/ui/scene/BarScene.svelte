<!--
  BarScene: the bodegón seen from the customers' side: the wall, the Mozo behind the counter and a row of red stools
  in front of it. Only the welcome, Home and Options use it, inside <Shell background="bar">. Nothing scrolls: the
  counter takes a share of the height and the wall the rest.

  Two rooms with the same counter, stools and Mozo, who has one size and one height for a given screen (--mozo and
  --tall), so nothing moves when the player goes from one to the other:
    default  three columns: your `children` (a MenuBoard), your `head` (the logo) over the Mozo, and at the right the
             pennants over a plank of bottles.
    split    two halves: the Mozo at the left, with pennants behind him, a picture at one side and a couple of bottles
             on the counter at the other; your `children` at the right. Options and the tutorial. A heading (`.sign`)
             that is a direct child gets its size here, so every title is the same.

  Scale: every piece grows by the whole factor --art, set here for the pieces only: 2, or 3 from 1280x640. The Mozo has
  his own, --mozo. `head` keeps the --art of the shell.

  Art: PNG files in assets/pixel/scenery/ (wall/, bottles/, stool.png, mozo.png), drawn in Pixelorama.

  Props
    head      optional, not in `split`: what is over the Mozo, --head tall at most.
    children  the choices.
    split     see above.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import bitter from '../../assets/pixel/scenery/bottles/bitter.png';
  import fernet from '../../assets/pixel/scenery/bottles/fernet.png';
  import malbec from '../../assets/pixel/scenery/bottles/malbec.png';
  import soda from '../../assets/pixel/scenery/bottles/soda.png';
  import vermouth from '../../assets/pixel/scenery/bottles/vermouth.png';
  import mozo from '../../assets/pixel/scenery/mozo.png';
  import stool from '../../assets/pixel/scenery/stool.png';
  import diez from '../../assets/pixel/scenery/wall/frame-diez.png';
  import Garland from './Garland.svelte';

  let { head = undefined, children, split = false }: { head?: Snippet; children: Snippet; split?: boolean } = $props();

  /** Native widths; every bottle is 58 tall. Where not all fit, the last ones stay out. */
  const BOTTLES = [
    { src: fernet, w: 24 },
    { src: soda, w: 26 },
    { src: vermouth, w: 22 },
    { src: bitter, w: 24 },
    { src: malbec, w: 20 },
  ];
  const PENNANTS = ['pennant-3', 'pennant-argentina', 'pennant-4'];
  const STOOLS = 3;
</script>

{#snippet row(bottles: typeof BOTTLES)}
  {#each bottles as { src, w } (src)}<img class="bar__bottle" {src} alt="" style:--w={w} />{/each}
{/snippet}

{#snippet man()}
  <img class="bar__mozo" src={mozo} alt="" aria-hidden="true" />
{/snippet}

<div class={['bar', split && 'bar--split']}>
  <div class="bar__wall">
    {#if split}
      <div class="bar__half" aria-hidden="true">
        <div class="bar__garland"><Garland names={PENNANTS} width={128} /></div>
        <img class="bar__picture" src={diez} alt="" />
        <div class="bar__standing">{@render row(BOTTLES.slice(0, 3))}</div>
        {@render man()}
      </div>
      <div class="bar__choices">
        {@render children()}
      </div>
    {:else}
      <div class="bar__choices">{@render children()}</div>
      <div class="bar__middle">
        <div class="bar__head">{@render head?.()}</div>
        {@render man()}
      </div>
      <div class="bar__decor" aria-hidden="true">
        <Garland names={PENNANTS} width={128} />
        <div class="bar__plank">{@render row(BOTTLES)}</div>
      </div>
    {/if}
  </div>
  <div class="bar__counter" aria-hidden="true">
    {#each { length: STOOLS }, i (i)}<img class="bar__stool" src={stool} alt="" />{/each}
  </div>
</div>

<style>
  .bar {
    --piece: 2;
    --mozo: 2;
    /* how much of the height is counter */
    --front: max(60px, 20dvh);
    /* the height of `head`, and what is left under it for the Mozo, in whole pixels of his art. He is cut from below;
       the first rows of the art are empty. */
    --head: 92px;
    --tall: min(
      136px * var(--mozo),
      round(down, 100dvh - env(safe-area-inset-top, 0px) - var(--front) - var(--head), 1px * var(--mozo))
    );
    --left: env(safe-area-inset-left, 0px);
    --right: env(safe-area-inset-right, 0px);
    position: relative;
    isolation: isolate;
    flex: 1 1 0;
    min-height: 0;
    display: grid;
    grid-template-rows: minmax(0, 1fr) var(--front);
    grid-template-columns: minmax(0, 1fr);
    background: radial-gradient(60% 50% at 50% 22%, var(--c-glow), transparent) var(--wall-800);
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
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    column-gap: var(--s-4);
    min-height: 0;
    padding: env(safe-area-inset-top, 0px) calc(var(--right) + var(--s-4)) 0 calc(var(--left) + var(--s-4));
  }
  .bar__choices {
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
    --art: var(--piece);
  }

  .bar__middle {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 0;
  }
  .bar__head {
    position: relative;
    z-index: 2;
    flex: none;
    padding-top: var(--s-8);
  }
  .bar__mozo {
    flex: none;
    width: calc(96px * var(--mozo));
    height: var(--tall);
    margin-top: auto;
    object-fit: cover;
    object-position: top;
  }

  .bar__decor {
    --art: var(--piece);
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    min-height: 0;
    padding-block: var(--s-8) calc(6px * var(--art));
  }
  /* A short plank with a few bottles on it, never a wall to wall shelf. */
  .bar__plank {
    flex: none;
    display: flex;
    gap: calc(2px * var(--art));
    padding-inline: calc(2px * var(--art));
    border-bottom: calc(4px * var(--art)) solid var(--brass-500);
    background: linear-gradient(var(--brass-300), var(--brass-300)) bottom / 100% calc(2px * var(--art)) no-repeat;
    box-shadow: 0 calc(2px * var(--art)) 0 var(--ink-0);
  }
  .bar__bottle {
    flex: none;
    width: calc(var(--w) * 1px * var(--art));
    height: calc(58px * var(--art));
  }
  /* narrow phones, where five bottles are wider than their side of the wall */
  @container (max-width: 255px) {
    .bar__decor .bar__plank img:nth-child(5) {
      display: none;
    }
  }
  @container (max-width: 211px) {
    .bar__decor .bar__plank img:nth-child(4) {
      display: none;
    }
  }

  /* The counter: the tin top, the brass rail and the tiles. The stools are close to the eye, so only their seats come
     into view, always under the rail. */
  .bar__counter {
    --art: var(--piece);
    --tile: calc(12px * var(--art));
    position: relative;
    display: flex;
    justify-content: space-evenly;
    align-items: flex-start;
    padding-top: max(30px, var(--front) - 20px * var(--art));
    padding-inline: var(--left) var(--right);
    overflow: hidden;
    background:
      linear-gradient(
          var(--ink-0) 0 2px,
          var(--zinc-hi) 2px 4px,
          var(--zinc) 4px 10px,
          var(--zinc-lo) 10px 16px,
          var(--ink-0) 16px 18px,
          var(--brass-300) 18px 20px,
          var(--brass-500) 20px 22px,
          var(--ink-0) 22px 24px,
          transparent 24px
        )
        top / 100% 100% no-repeat,
      linear-gradient(90deg, var(--ink-0) 0 2px, transparent 2px) 0 24px / var(--tile) var(--tile),
      linear-gradient(var(--ink-0) 0 2px, transparent 2px) 0 24px / var(--tile) var(--tile),
      repeating-conic-gradient(
          color-mix(in srgb, var(--bone-400) 17%, var(--teal-900)) 0 25%,
          var(--teal-900) 0 50%
        )
        0 24px / calc(var(--tile) * 2) calc(var(--tile) * 2);
  }
  .bar__stool {
    flex: none;
    width: calc(48px * var(--art));
    height: calc(60px * var(--art));
    filter: drop-shadow(calc(3px * var(--art)) calc(1px * var(--art)) 0 color-mix(in srgb, var(--ink-0) 60%, transparent));
  }
  /* ---- split ---- */
  .bar--split {
    background: radial-gradient(45% 55% at 27% 30%, var(--c-glow), transparent) var(--wall-800);
  }
  .bar--split .bar__wall {
    grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
    column-gap: var(--s-8);
    padding-right: calc(var(--right) + var(--gutter));
  }
  .bar__half {
    container-type: size;
    position: relative;
  }
  .bar__half > :global(*) {
    position: absolute;
  }
  .bar__half .bar__mozo {
    bottom: 0;
    left: calc(50% - 48px * var(--mozo));
  }
  /* beside the back button, there or not, and behind his head */
  .bar__garland {
    --art: var(--piece);
    top: var(--s-8);
    left: 144px;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .bar__picture {
    --art: var(--piece);
    right: var(--s-4);
    bottom: calc(10px * var(--art));
    width: calc(56px * var(--art));
    height: calc(72px * var(--art));
    filter: drop-shadow(calc(2px * var(--art)) calc(3px * var(--art)) 0 var(--c-shadow));
  }
  /* on the tin of the counter, which starts where this half ends */
  .bar__standing {
    --art: var(--piece);
    z-index: 1;
    bottom: -7px;
    left: var(--s-8);
    display: flex;
    gap: calc(3px * var(--art));
  }
  @container (max-width: 859px) {
    .bar__standing .bar__bottle:nth-child(3) {
      display: none;
    }
  }
  /* a narrow phone: the Mozo needs the room */
  @container (max-width: 399px) {
    .bar__picture,
    .bar__standing .bar__bottle:nth-child(1) {
      display: none;
    }
  }
  .bar__choices > :global(.sign) {
    flex: none;
    font-size: var(--fs-h1);
    line-height: var(--lh-h1);
    white-space: normal;
    text-wrap: balance;
  }

  /* tied to the ceiling, so no tip touches his hair */
  @media (max-height: 639px) {
    .bar__garland {
      top: 0;
    }
  }
  @container (max-width: 299px) {
    .bar__garland {
      display: none;
    }
  }
  @media (max-height: 379px) {
    .bar--split .bar__choices {
      gap: var(--s-4);
    }
  }
  @media (min-height: 561px) {
    .bar {
      --mozo: 3;
    }
  }
  /* A tablet or a computer. */
  @media (min-width: 1000px) and (min-height: 640px) {
    .bar {
      --art: 2;
      --head: 176px;
    }
    .bar__choices {
      gap: var(--s-16);
    }
    .bar__choices > :global(.sign) {
      font-size: var(--fs-display);
      line-height: var(--lh-display);
    }
  }
  @media (min-width: 1280px) and (min-height: 640px) {
    .bar {
      --piece: 3;
    }
  }
  @media (min-width: 1280px) and (min-height: 860px) {
    .bar {
      --mozo: 4;
    }
  }
</style>
