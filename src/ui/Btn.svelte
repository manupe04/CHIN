<!--
  Btn: the pixel button (design/pixel/tokens.css section 7). A petrol enamel or red plate with a 1 ap notched outline,
  bevel lines and one hard shadow; a gold arrow marker appears on hover and focus so the state is not colour only.
  It carries its own styles (no global `.btn` rule), so it looks the same inside a scene and on a screen that is
  still on the old look. It plays the click sound itself.

  Props
    onclick    what the button does.
    children   the label.
    variant    'secondary' (default, petrol) | 'primary' (red: Jugar, Empezar, Desafiar) | 'danger' (dark red: Borrar).
    size       'md' (default, --h-ctl) | 'lg' (--h-ctl-lg, heading-size label).
    block      true = fills the width of its container.
    disabled   dimmed with a checker, not clickable.
    label      accessible name when the visible label is not enough ("Desafiar a Cami Peralta").
    small      DEPRECATED, ignored. Only the old screens pass it; drop it when you migrate one.

  Layout from a parent: the root element has the class `btn` (plus `btn--primary`, `btn--lg`, ...). In a screen's
  scoped style, reach it with `.my-actions :global(.btn) { margin: 0; }`, like the mockups' `.home__actions .btn`.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { sfx } from '../lib/sound';

  let {
    onclick,
    children,
    variant = 'secondary',
    size = 'md',
    block = false,
    disabled = false,
    label = undefined,
  }: {
    onclick: () => void;
    children: Snippet;
    variant?: 'primary' | 'secondary' | 'danger';
    size?: 'md' | 'lg';
    block?: boolean;
    disabled?: boolean;
    label?: string;
    /** @deprecated the old look's small plate; accepted and ignored. */
    small?: boolean;
  } = $props();
</script>

<button
  type="button"
  class="btn btn--{variant}"
  class:btn--lg={size === 'lg'}
  class:btn--block={block}
  {disabled}
  aria-label={label}
  onclick={() => {
    sfx('click');
    onclick();
  }}
>
  {@render children()}
</button>

<style>
  .btn {
    --btn-face: var(--teal-700);
    --btn-hi: var(--teal-500);
    --btn-lo: var(--teal-900);
    --btn-text: var(--bone-100);
    --drop: 4;
    --ol-c: var(--c-line);
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--s-8);
    flex: none;
    box-sizing: border-box;
    min-height: var(--h-ctl);
    padding: 0 var(--s-24);
    margin: 0 0 calc(var(--px) * 4); /* room for the hard shadow */
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    letter-spacing: 0;
    text-transform: none;
    text-decoration: none;
    text-align: center;
    cursor: pointer;
    color: var(--btn-text);
    background-color: var(--btn-face);
    border: 0;
    border-radius: 0;
    -webkit-tap-highlight-color: transparent;
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--btn-hi),
      inset var(--px) 0 0 0 var(--btn-hi),
      inset 0 calc(var(--px) * -3) 0 0 var(--btn-lo),
      inset calc(var(--px) * -1) 0 0 0 var(--btn-lo),
      0 calc(var(--px) * var(--drop)) 0 0 var(--c-shadow);
  }
  /* 7 x 7 right-pointing arrow marker, on hover and focus. */
  .btn::before {
    content: '';
    display: none;
    position: absolute;
    left: calc(var(--px) * 8);
    top: calc(50% - var(--px) * 0.5);
    width: var(--px);
    height: var(--px);
    background: var(--c-arrow);
    pointer-events: none;
    box-shadow:
      calc(var(--px) * 0) calc(var(--px) * -3) 0 0 var(--c-arrow),
      calc(var(--px) * 0) calc(var(--px) * -2) 0 0 var(--c-arrow),
      calc(var(--px) * 1) calc(var(--px) * -2) 0 0 var(--c-arrow),
      calc(var(--px) * 0) calc(var(--px) * -1) 0 0 var(--c-arrow),
      calc(var(--px) * 1) calc(var(--px) * -1) 0 0 var(--c-arrow),
      calc(var(--px) * 2) calc(var(--px) * -1) 0 0 var(--c-arrow),
      calc(var(--px) * 1) calc(var(--px) * 0) 0 0 var(--c-arrow),
      calc(var(--px) * 2) calc(var(--px) * 0) 0 0 var(--c-arrow),
      calc(var(--px) * 3) calc(var(--px) * 0) 0 0 var(--c-arrow),
      calc(var(--px) * 0) calc(var(--px) * 1) 0 0 var(--c-arrow),
      calc(var(--px) * 1) calc(var(--px) * 1) 0 0 var(--c-arrow),
      calc(var(--px) * 2) calc(var(--px) * 1) 0 0 var(--c-arrow),
      calc(var(--px) * 0) calc(var(--px) * 2) 0 0 var(--c-arrow),
      calc(var(--px) * 1) calc(var(--px) * 2) 0 0 var(--c-arrow),
      calc(var(--px) * 0) calc(var(--px) * 3) 0 0 var(--c-arrow);
  }
  @media (hover: hover) {
    .btn:hover:not(:disabled) {
      --btn-face: var(--btn-face-hover, var(--teal-600));
    }
    .btn:hover:not(:disabled)::before {
      display: block;
    }
  }
  .btn:focus-visible::before {
    display: block;
  }
  .btn:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 4);
  }
  .btn:active:not(:disabled) {
    --drop: 1;
    transform: translateY(calc(var(--px) * 3));
    box-shadow:
      var(--pix-outline),
      inset 0 calc(var(--px) * 3) 0 0 var(--btn-lo),
      inset var(--px) 0 0 0 var(--btn-lo),
      0 calc(var(--px) * var(--drop)) 0 0 var(--c-shadow);
  }
  .btn--primary {
    --btn-face: var(--red-700);
    --btn-face-hover: var(--red-600);
    --btn-hi: var(--red-500);
    --btn-lo: var(--red-900);
  }
  .btn--secondary {
    --btn-face: var(--teal-700);
    --btn-face-hover: var(--teal-600);
  }
  .btn--danger {
    --btn-face: var(--red-900);
    --btn-face-hover: #7a1726;
    --btn-hi: var(--red-700);
    --btn-lo: var(--ink-0);
    --btn-text: var(--red-100);
    --ol-c: var(--red-500);
  }
  .btn--lg {
    min-height: var(--h-ctl-lg);
    font-size: var(--fs-btn-lg, var(--fs-h1));
    line-height: var(--lh-h1);
    padding: 0 var(--s-32);
  }
  .btn--block {
    display: flex;
    width: 100%;
  }
  .btn:disabled {
    --btn-face: var(--teal-800);
    --btn-hi: var(--teal-800);
    --btn-lo: var(--teal-900);
    --btn-text: var(--bone-400);
    --drop: 2;
    --ol-c: var(--c-line);
    cursor: not-allowed;
    /* 2 ap checker: half the face pixels switched off */
    background-image: conic-gradient(rgba(26, 16, 12, 0.5) 25%, transparent 0 50%, rgba(26, 16, 12, 0.5) 0 75%, transparent 0);
    background-size: calc(var(--px) * 2) calc(var(--px) * 2);
  }
</style>
