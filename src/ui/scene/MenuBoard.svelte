<!--
  MenuBoard: the house's chalkboard in its wooden frame, with a title and the choices written under it. The same board
  is the menu of Home and of Options, so both read as one place. The frame is pixel art (board-frame.png, cut in
  slices of 8) and grows with --art; the content is real buttons.

  Props
    title     what the board is headed with.
    label     accessible name of the navigation. The title when absent.
    children  the choices: Btn, one under the other.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import frame from '../../assets/pixel/scenery/wall/board-frame.png';

  let {
    title,
    label = undefined,
    children,
  }: { title: string; label?: string; children: Snippet } = $props();
</script>

<div class="board" style:border-image-source="url({frame})">
  <h2 class="board__title">{title}</h2>
  <nav class="board__list" aria-label={label ?? title}>{@render children()}</nav>
</div>

<style>
  .board {
    --row: clamp(44px, 12.5dvh, 60px);
    box-sizing: border-box;
    width: 100%;
    max-width: 26rem;
    padding: var(--s-4) var(--s-8) var(--s-4);
    border: calc(8px * var(--art)) solid;
    border-image-slice: 8 fill;
    border-image-width: 1;
    border-image-repeat: stretch;
    image-rendering: pixelated;
    filter: drop-shadow(calc(2px * var(--art)) calc(3px * var(--art)) 0 var(--c-shadow));
  }
  .board__title {
    margin: 0 0 var(--s-8);
    padding-bottom: var(--s-4);
    border-bottom: 2px solid color-mix(in srgb, var(--chalk) 55%, var(--slate-800));
    font: 400 var(--fs-h1) / 1 var(--font-display);
    text-align: center;
    color: var(--chalk);
  }
  .board__list {
    display: grid;
    gap: var(--s-6);
  }
  .board__list :global(.btn) {
    width: 100%;
    min-height: var(--row);
    padding-inline: var(--s-16);
  }
  /* the shortest phones: a thin frame, so four rows fit over the counter */
  @media (max-height: 379px) {
    .board {
      --art: 1;
      padding-block: 0 var(--s-2);
    }
    .board__title {
      margin-bottom: var(--s-4);
      padding-bottom: 0;
      font-size: var(--fs-lead);
    }
    .board__list {
      gap: var(--s-4);
    }
    .board__list :global(.btn) {
      padding-inline: var(--s-4);
    }
  }
  @media (min-width: 1000px) and (min-height: 640px) {
    .board {
      --row: clamp(60px, 10dvh, 84px);
      max-width: 34rem;
      padding: var(--s-8) var(--s-16) var(--s-12);
    }
    .board__title {
      margin-bottom: var(--s-16);
      font-size: var(--fs-display);
    }
    .board__list {
      gap: var(--s-12);
    }
    .board__list :global(.btn) {
      font-size: var(--fs-h1);
    }
  }
  /* under a sign (Options) the board's own line is smaller, and the board leaves the sign its height */
  :global(.sign) + .board .board__title {
    font-size: var(--fs-lead);
  }
  @media (max-height: 560px) {
    :global(.sign) + .board {
      --row: clamp(44px, 10dvh, 56px);
    }
  }
  @media (max-height: 429px) {
    :global(.sign) + .board {
      --art: 1;
      --row: 44px;
      padding-block: 0;
    }
    :global(.sign) + .board .board__title {
      margin-bottom: var(--s-4);
      padding-bottom: var(--s-2);
      font-size: var(--fs-h2);
    }
    :global(.sign) + .board .board__list {
      gap: var(--s-2);
    }
  }
  /* the shortest phones only have height for the sign and the choices */
  @media (max-height: 349px) {
    :global(.sign) + .board .board__title {
      display: none;
    }
  }
  @media (min-width: 1000px) and (min-height: 640px) {
    :global(.sign) + .board .board__title {
      margin-bottom: var(--s-12);
      font-size: var(--fs-h1);
    }
  }
</style>
