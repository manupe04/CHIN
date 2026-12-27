<!--
  Say: somebody speaking from a chalkboard (the Mozo in the tutorial and in Options, a Rival on the result
  screen). One box for the five variants the mockups carry (`.say`, `.opt__say`, `.mozo__say`, `.rs-say`,
  `.coach`): a `.panel--chalk` with an optional name tag on its top edge and an optional stepped tail that points
  left, at the portrait. The portrait itself is a separate Portrait, placed on its own.

  Props
    who       name on the gold tag ("El Mozo"). Screen readers hear it before the line. Optional.
    tail      true = draw the tail on the left edge, pointing at a portrait standing to the left.
              Default false.
    live      true = announce new text politely (a coach bubble whose line changes). Default false.
    class     extra classes: the placement (`at`) and your own class for --x / --y / width.
    children  what is said: one or more <p>.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    who = undefined,
    tail = false,
    live = false,
    class: cls = '',
    children,
  }: { who?: string; tail?: boolean; live?: boolean; class?: string; children: Snippet } = $props();
</script>

<div class="say panel panel--chalk {cls}" class:say--tail={tail} aria-live={live ? 'polite' : undefined}>
  {#if who}<span class="tag tag--gold say__who">{who}<span class="sr-only">:</span></span>{/if}
  {@render children()}
</div>

<style>
  .say {
    box-sizing: border-box;
    margin: 0;
    padding: var(--s-8) var(--s-12);
  }
  .say :global(p) {
    margin: 0;
    color: var(--c-chalk);
  }
  .say__who {
    position: absolute;
    top: calc(var(--px) * -14);
    left: calc(var(--px) * 12);
    margin: 0;
    z-index: 2;
  }
  /* Tail pointing at the portrait: four stepped columns in brass, one ink outline behind them (a 1 ap larger copy). */
  .say--tail::before,
  .say--tail::after {
    content: '';
    position: absolute;
    background-repeat: no-repeat;
    pointer-events: none;
  }
  .say--tail::before {
    z-index: 1;
    left: calc(var(--px) * -12);
    top: calc(var(--px) * 22);
    width: calc(var(--px) * 12);
    height: calc(var(--px) * 16);
    background-image:
      linear-gradient(var(--c-frame), var(--c-frame)), linear-gradient(var(--c-frame), var(--c-frame)),
      linear-gradient(var(--c-frame), var(--c-frame)), linear-gradient(var(--c-frame), var(--c-frame));
    background-size:
      calc(var(--px) * 3) calc(var(--px) * 4),
      calc(var(--px) * 3) calc(var(--px) * 8),
      calc(var(--px) * 3) calc(var(--px) * 12),
      calc(var(--px) * 3) calc(var(--px) * 16);
    background-position:
      0 calc(var(--px) * 6),
      calc(var(--px) * 3) calc(var(--px) * 4),
      calc(var(--px) * 6) calc(var(--px) * 2),
      calc(var(--px) * 9) 0;
  }
  .say--tail::after {
    z-index: -1;
    left: calc(var(--px) * -13);
    top: calc(var(--px) * 21);
    width: calc(var(--px) * 13);
    height: calc(var(--px) * 18);
    background-image:
      linear-gradient(var(--ink-0), var(--ink-0)), linear-gradient(var(--ink-0), var(--ink-0)),
      linear-gradient(var(--ink-0), var(--ink-0)), linear-gradient(var(--ink-0), var(--ink-0));
    background-size:
      calc(var(--px) * 4) calc(var(--px) * 6),
      calc(var(--px) * 3) calc(var(--px) * 10),
      calc(var(--px) * 3) calc(var(--px) * 14),
      calc(var(--px) * 3) calc(var(--px) * 18);
    background-position:
      0 calc(var(--px) * 6),
      calc(var(--px) * 4) calc(var(--px) * 4),
      calc(var(--px) * 7) calc(var(--px) * 2),
      calc(var(--px) * 10) 0;
  }
</style>
