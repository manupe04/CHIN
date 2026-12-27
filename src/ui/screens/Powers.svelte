<!--
  Power up catalogue: the title on the row of the back button, then the full list and the chalkboard of the chosen
  one side by side. On a phone the list takes two columns, so the eight are in view at once.

  Props
    onback   leave the catalogue.
-->
<script lang="ts">
  import type { PowerId } from '../../engine/types';
  import { i18n } from '../../lib/i18n.svelte';
  import Shell from '../scene/Shell.svelte';
  import { ORDER } from './powers/order';
  import PowerDetail from './powers/PowerDetail.svelte';
  import PowerList from './powers/PowerList.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  let picked = $state<PowerId>(ORDER[0]);
</script>

<Shell label={t.powerUps} title={t.powerUps} width="wide" {onback}>
  <div class="pw">
    <div class="pw__in">
      <div class="pw__scroll">
        <PowerList ids={ORDER} chosen={picked} onpick={(id) => (picked = id)} />
      </div>

      <section class="pw__board" aria-label={t.catalog.sheet(i18n.power(picked).name)}>
        <PowerDetail id={picked} />
      </section>
    </div>
  </div>
</Shell>

<style>
  /* The catalogue uses the whole window of a laptop, wider than the shell's usual wide column. */
  :global(.shell:has(.pw)) {
    --content-wide: 80rem;
  }
  /* The screen is exactly the height that is left: the list or the board scroll, never the page. */
  .pw {
    --art: 2;
    position: relative;
    flex: 1;
  }
  .pw__in {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: 25rem minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    column-gap: var(--s-24);
  }
  /* Room around the rows for their focus ring. */
  .pw__scroll {
    --row-min: 56px;
    container-type: inline-size;
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
    margin: calc(var(--s-4) * -1);
    padding: var(--s-4);
  }
  .pw__board {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .pw__board > :global(.power-box) {
    flex: 1;
    /* the hard shadow of the board */
    margin: 0 var(--s-4) var(--s-4) 0;
  }
  /* A tall window: taller rows, and a set that does not stretch. */
  @media (min-width: 1100px) and (min-height: 850px) {
    .pw__in {
      bottom: max(0px, 100% - 52rem);
    }
    .pw__scroll {
      --row-max: 72px;
    }
  }

  /* A phone: the list wide enough for its two columns, the rest for the board. */
  @media (max-height: 560px) {
    .pw {
      --art: 1;
    }
    .pw__in {
      grid-template-columns: minmax(20rem, 1fr) minmax(0, 1fr);
      column-gap: var(--s-16);
    }
  }
</style>
