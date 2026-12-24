<!--
  Shell: the root of every fluid screen (docs/adr/0005). It fills the viewport, respects the safe areas and never
  scrolls the page: only `.shell__body` scrolls, when the content does not fit. Nothing is scaled.

  Sizes inside a shell are real CSS sizes: the type and control tokens of styles/tokens.css section 4b (rem and
  px), and --s-* where 1 step is 1 CSS px. Only images grow, by the whole factor --art (1, or 2 on big screens).
  The shell puts `.px` on its root, so the component classes of styles/pixel.css work inside it (box-sizing is
  content-box there: set border-box on your own boxes).

  Props
    label       accessible name of the screen (aria-label of the <main>).
    background  'plain' (default: every screen that is not a scene) | 'bar' (the bodegón: welcome, Home, Options).
                'plain' centres the content in a column; 'bar' is full bleed and expects a BarScene inside.
    width       'narrow' (default, --content-narrow) | 'wide' (--content-wide). The column of a 'plain' screen.
    onback      when given, the back button is drawn top-left and stays put while the content scrolls.
    children    the content. It is a flex column that is at least as tall as the space left.
    foot        optional: actions that stay at the bottom instead of scrolling.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import BackButton from '../atoms/BackButton.svelte';

  let {
    label,
    background = 'plain',
    width = 'narrow',
    onback = undefined,
    children,
    foot = undefined,
  }: {
    label: string;
    background?: 'plain' | 'bar';
    width?: 'narrow' | 'wide';
    onback?: () => void;
    children: Snippet;
    foot?: Snippet;
  } = $props();
</script>

<main class="px shell shell--{background} shell--{width}" class:shell--back={onback} aria-label={label}>
  {#if onback}
    <header class="shell__top"><BackButton onclick={onback} /></header>
  {/if}
  <div class="shell__body">
    <div class="shell__column">{@render children()}</div>
  </div>
  {#if foot}
    <div class="shell__foot">{@render foot()}</div>
  {/if}
</main>

<style>
  .shell {
    --safe-top: env(safe-area-inset-top, 0px);
    --safe-right: env(safe-area-inset-right, 0px);
    --safe-bottom: env(safe-area-inset-bottom, 0px);
    --safe-left: env(safe-area-inset-left, 0px);
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    isolation: isolate;
    background-color: var(--c-plain-bg);
    image-rendering: pixelated;
  }
  /* The plain background: flat plaster with a sparse 2px speckle every 24px (no lines), darker toward the edges,
     under a border of small bone and petrol tiles with a brass line. */
  .shell--plain {
    background-image:
      linear-gradient(var(--brass-500) 2px, transparent 2px),
      repeating-linear-gradient(90deg, var(--teal-700) 0 8px, var(--bone-300) 8px 16px),
      radial-gradient(120% 90% at 50% 40%, transparent 40%, var(--c-dim) 120%),
      linear-gradient(90deg, transparent 2px, var(--c-plain-bg) 2px),
      linear-gradient(var(--c-plain-dot) 2px, transparent 2px);
    background-size:
      100% 2px,
      100% 8px,
      100% 100%,
      24px 24px,
      24px 24px;
    background-position:
      0 8px,
      0 0,
      0 0,
      0 0,
      0 0;
    background-repeat: no-repeat, repeat-x, no-repeat, repeat, repeat;
  }
  .shell__top {
    flex: none;
    display: flex;
    padding: calc(var(--safe-top) + var(--s-12)) var(--gutter) var(--s-8) calc(var(--safe-left) + var(--gutter));
  }
  /* On a scene the button has no band of its own: it lies on the wall, which reaches the top edge and keeps
     --shell-top free for it (BarScene). A band in the flat colour left a seam against the dimmed wall. */
  .shell--bar .shell__top {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 3;
  }
  .shell--bar.shell--back {
    --shell-top: calc(var(--safe-top) + var(--s-12) + var(--h-ctl) + var(--s-4) + var(--s-8));
  }
  .shell--bar .shell__body {
    scroll-padding-top: var(--shell-top, 0px);
  }
  .shell__body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
  }
  .shell__column {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    box-sizing: border-box;
  }
  .shell--plain .shell__column {
    gap: var(--s-16);
    max-width: calc(var(--content-narrow) + var(--gutter) * 2);
    margin-inline: auto;
    padding: var(--s-12) calc(var(--safe-right) + var(--gutter)) calc(var(--safe-bottom) + var(--s-16))
      calc(var(--safe-left) + var(--gutter));
  }
  .shell--plain.shell--wide .shell__column {
    max-width: calc(var(--content-wide) + var(--gutter) * 2);
  }
  .shell__foot {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--s-12);
    padding: var(--s-8) var(--gutter) calc(var(--safe-bottom) + var(--s-12));
  }
</style>
