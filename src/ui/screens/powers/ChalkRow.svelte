<!--
  ChalkRow: one row of a chalkboard list, shared by the power ups and the rules: slate in a brass frame, chalk text.
  The chosen row is boxed by hand in chalk and points to its sheet with an arrow, so it is told without colour.
  Anything else (role, aria, tabindex, onclick) goes on the button.

  Props
    name     the text of the row.
    chosen   true = its sheet is the open one.
    lead     what stands before the name (an icon, a number).
    extra    optional: what stands after it.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import Icon from '../../atoms/Icon.svelte';

  let {
    name,
    chosen = false,
    lead,
    extra = undefined,
    ...button
  }: { name: string; chosen?: boolean; lead: Snippet; extra?: Snippet } & HTMLButtonAttributes = $props();
</script>

<button {...button} class="row" class:row--chosen={chosen} type="button">
  <span class="row__lead">{@render lead()}</span>
  <span class="row__name">{name}</span>
  {#if extra}<span class="row__kind">{@render extra()}</span>{/if}
  <span class="row__mark" aria-hidden="true">{#if chosen}<Icon name="i-chevron" />{/if}</span>
</button>

<style>
  .row {
    position: relative;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    grid-template-areas: 'icon name kind mark';
    align-items: center;
    column-gap: var(--s-8);
    box-sizing: border-box;
    min-width: 0;
    padding: 0 var(--s-8);
    text-align: start;
    color: var(--chalk);
    background: var(--slate-800);
    border: var(--row-frame, var(--s-3)) solid var(--c-frame);
    box-shadow:
      var(--pix-outline),
      inset 0 0 0 var(--px) var(--ink-0),
      calc(var(--px) * 3) calc(var(--px) * 3) 0 0 var(--c-shadow);
    cursor: pointer;
  }
  .row--chosen {
    background: var(--slate-700);
    border-color: var(--c-frame-hi);
  }
  /* Four strokes of chalk, broken here and there and running past each other at the corners. */
  .row--chosen::after {
    --across: repeating-linear-gradient(90deg, var(--chalk) 0 23px, transparent 23px 25px, var(--chalk) 25px 38px, transparent 38px 41px);
    --down: repeating-linear-gradient(0deg, var(--chalk) 0 17px, transparent 17px 19px, var(--chalk) 19px 29px, transparent 29px 31px);
    content: '';
    position: absolute;
    inset: var(--px);
    pointer-events: none;
    background:
      var(--across) left 0 top var(--s-1) / calc(100% - var(--s-6)) var(--s-2) no-repeat,
      var(--across) right 0 bottom 0 / calc(100% - var(--s-4)) var(--s-2) no-repeat,
      var(--down) left var(--s-1) top 0 / var(--s-2) calc(100% - var(--s-3)) no-repeat,
      var(--down) right 0 bottom 0 / var(--s-2) calc(100% - var(--s-4)) no-repeat;
    opacity: 0.8;
  }
  .row:focus-visible {
    outline: var(--s-2) solid var(--c-focus);
    outline-offset: var(--s-3);
  }
  @media (hover: hover) {
    .row:hover {
      background: var(--slate-700);
    }
  }
  /* above the chalk strokes, which pass behind an icon that reaches them */
  .row__lead {
    position: relative;
    z-index: 1;
    grid-area: icon;
    display: block;
  }
  .row__name {
    grid-area: name;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
  }
  .row__kind {
    grid-area: kind;
    display: flex;
  }
  .row__mark {
    grid-area: mark;
    display: flex;
    justify-content: center;
    width: calc(var(--px) * 12);
    color: var(--gold-500);
  }
  /* the only chevron glyph is 6 x 11: twice, to read as a pointer */
  .row__mark :global(.glyph) {
    width: calc(var(--px) * 12);
    height: calc(var(--px) * 22);
  }
</style>
