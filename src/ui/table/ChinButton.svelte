<!--
  ChinButton: the button to call Chin, an arcade button on a brass collar with real travel. The word is pixel art
  whose I is the flute of the logo. It fills the box the table gives it, which must be a size container
  (`container-type: size`), so the word grows with the box in whole steps.

  Lit (the Montones match, see chin.ts): the plate turns gold, the flute fizzes, two glints
  flash on the corners and the face bobs. Shape and movement change, not only colour.
-->
<script lang="ts">
  import { sfx } from '../../lib/sound';
  import { i18n } from '../../lib/i18n.svelte';

  let { lit = false, onclick }: { lit?: boolean; onclick: () => void } = $props();
</script>

<button
  type="button"
  class="cb"
  class:lit
  aria-label={i18n.t.table.chin}
  aria-keyshortcuts="Space"
  onclick={() => {
    sfx('click');
    onclick();
  }}
>
  <span class="cb__base"></span>
  <span class="cb__face"><span class="cb__word"></span></span>
  {#if lit}
    <span class="cb__glint cb__glint--left" data-decor></span>
    <span class="cb__glint cb__glint--right" data-decor></span>
  {/if}
</button>

<style>
  .cb {
    --a: calc(1px * var(--art));
    --k: 2;
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .cb:focus-visible {
    outline: 3px solid var(--c-focus);
    outline-offset: 4px;
  }
  .cb__base,
  .cb__face {
    position: absolute;
    box-sizing: border-box;
    border: solid transparent;
    border-width: calc(16 * var(--a));
    image-rendering: pixelated;
  }
  .cb__base {
    inset: calc(4 * var(--a)) 0 0;
    border-image: url('../../assets/pixel/scenery/table/chin-base.png') 16 fill stretch;
    filter: drop-shadow(0 calc(4 * var(--a)) 0 var(--c-shadow));
  }
  .cb__face {
    inset: 0 calc(6 * var(--a)) calc(7 * var(--a));
    border-image: url('../../assets/pixel/scenery/table/chin-face.png') 16 fill stretch;
  }
  .cb.lit .cb__face {
    border-image-source: url('../../assets/pixel/scenery/table/chin-face-lit.png');
  }
  .cb:active .cb__face {
    translate: 0 calc(5 * var(--a));
  }
  /* Centred on the top of the plate, whatever the slices measure: the wall under it is 8 art pixels. */
  .cb__word {
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(72px * var(--k));
    height: calc(34px * var(--k));
    translate: -50% calc(-50% - 3 * var(--a) - 1px * var(--k));
    margin-left: calc(2px * var(--k));
    background: url('../../assets/pixel/scenery/table/chin-word.png') 0 0 / calc(144px * var(--k)) 100% no-repeat;
    image-rendering: pixelated;
  }
  .cb.lit .cb__word {
    background-position-x: calc(-72px * var(--k));
  }
  @container (max-height: 63px) {
    .cb__word {
      --k: 1;
    }
  }
  @container (min-height: 104px) and (min-width: 248px) {
    .cb__word {
      --k: 3;
    }
  }
  .cb__glint {
    position: absolute;
    z-index: 1;
    top: -30px;
    width: 64px;
    height: 64px;
    pointer-events: none;
    background: url('../../assets/pixel/scenery/table/chin-splash.png') 0 0 / 320px 64px;
    image-rendering: pixelated;
  }
  .cb__glint--left {
    left: -24px;
  }
  .cb__glint--right {
    right: -24px;
  }
  @media (prefers-reduced-motion: no-preference) {
    .cb__face {
      transition: translate 40ms steps(2, end);
    }
    .cb.lit:not(:active) .cb__face {
      animation: cb-bob 600ms steps(1, end) infinite;
    }
    .cb__glint {
      animation: cb-glint 600ms steps(1, end) infinite;
    }
    .cb__glint--right {
      animation-delay: -300ms;
    }
    @keyframes cb-bob {
      50% {
        translate: 0 calc(-3 * var(--a));
      }
    }
    @keyframes cb-glint {
      50% {
        opacity: 0;
      }
    }
  }
</style>
