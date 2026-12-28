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
    title       the heading (h1) of a 'plain' screen, centred on the same row as the back button.
    tone        'gold' | 'cold': the colour of `title`, for a victory or a defeat. Bone when absent.
    top         instead of `title`: your own content for the rest of that row (a search field, who plays whom).
                Neither is drawn on a 'bar' screen, where the button lies on the wall.
    children    the content. It is a flex column that is at least as tall as the space left.
    foot        optional: actions that stay at the bottom instead of scrolling.

  The game is landscape only (App.svelte covers an upright screen), so height is what a screen runs out of. Two
  sizes of layout: a phone lying down, `@media (max-height: 560px)`, and everything else.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Motes from '../motion/Motes.svelte';
  import BackButton from '../atoms/BackButton.svelte';

  let {
    label,
    background = 'plain',
    width = 'narrow',
    onback = undefined,
    title = undefined,
    tone = undefined,
    top = undefined,
    children,
    foot = undefined,
  }: {
    label: string;
    background?: 'plain' | 'bar';
    width?: 'narrow' | 'wide';
    onback?: () => void;
    title?: string;
    tone?: 'gold' | 'cold';
    top?: Snippet;
    children: Snippet;
    foot?: Snippet;
  } = $props();
</script>

<main class="px shell shell--{background} shell--{width}" class:shell--back={onback} class:shell--foot={foot} aria-label={label}>
  {#if background === 'plain'}<div class="shell__air"><Motes lamp={false} /></div>{/if}
  {#if onback || title || top}
    <header class="shell__top">
      {#if onback}<BackButton onclick={onback} />{/if}
      {#if top}
        <div class="shell__lead">{@render top()}</div>
      {:else if title}
        <h1 class={['sign shell__title', tone && `sign--${tone}`]}>{title}</h1>
      {/if}
    </header>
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
  /* Dust, between the plaster and everything on it. */
  .shell__air {
    position: absolute;
    inset: 0;
    z-index: -1;
  }
  .shell__top {
    flex: none;
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--s-16);
    padding: calc(var(--safe-top) + var(--s-16)) calc(var(--safe-right) + var(--gutter)) var(--s-8)
      calc(var(--safe-left) + var(--gutter));
  }
  .shell__lead {
    flex: 1 1 0;
    min-width: 0;
  }
  /* Centred on the screen, not on what the back button leaves. */
  .shell__title {
    position: absolute;
    left: 50%;
    /* level with the face of the button, which keeps 4px under it for its shadow */
    translate: -50% -2px;
    font-size: var(--fs-display);
    line-height: var(--lh-display);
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
  /* the home indicator is under the foot, not under the content */
  .shell--foot .shell__body {
    --safe-bottom: 0px;
  }
  .shell__foot {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--s-12);
    padding: var(--s-8) calc(var(--safe-right) + var(--gutter)) calc(var(--safe-bottom) + var(--s-12))
      calc(var(--safe-left) + var(--gutter));
  }
  @media (max-height: 560px) and (max-width: 720px) {
    .shell__title {
      font-size: var(--fs-h1);
      line-height: var(--lh-h1);
    }
  }
  @media (max-height: 560px) {
    .shell__top {
      padding-top: calc(var(--safe-top) + var(--s-12) + 2px);
      padding-bottom: var(--s-4);
    }
    .shell--plain .shell__column {
      gap: var(--s-8);
      padding-block: var(--s-4) calc(var(--safe-bottom) + var(--s-8));
    }
    .shell__foot {
      padding-block: var(--s-4) calc(var(--safe-bottom) + var(--s-6));
    }
  }
</style>
