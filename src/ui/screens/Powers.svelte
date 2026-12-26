<!--
  Power up catalogue: the search bar on the row of the back button, then the full list and the chalkboard of the
  chosen one side by side. On a phone the list takes two columns, so the eight are in view at once.

  Props
    onback   leave the catalogue.
-->
<script lang="ts">
  import type { PowerId } from '../../engine/types';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Shell from '../scene/Shell.svelte';
  import PowerDetail from './powers/PowerDetail.svelte';
  import PowerList from './powers/PowerList.svelte';
  import { ORDER, powerWords, searchPowers } from './powers/search';
  import SearchBar from './powers/SearchBar.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);

  let query = $state('');
  let picked = $state<PowerId>(ORDER[0]);

  const results = $derived(searchPowers(query, powerWords));
  /* A search that hides the chosen one shows its first result; clearing it brings the choice back. */
  const shown = $derived(results.includes(picked) || !results.length ? picked : results[0]);

  let list = $state<PowerList>();
  let search = $state<SearchBar>();
</script>

{#snippet bar()}
  <h1 class="sign pw__sign">{t.powerUps}</h1>
  <div class="pw__find">
    <SearchBar bind:this={search} bind:value={query} ondown={() => list?.focus()} />
    <p class="sr-only" role="status">{t.catalog.found(results.length)}</p>
  </div>
{/snippet}

<Shell label={t.powerUps} width="wide" {onback} top={bar}>
  <div class="pw">
    <div class="pw__in">
      <div class="pw__scroll">
        {#if results.length}
          <PowerList bind:this={list} ids={results} chosen={shown} onmove={(id) => (picked = id)} onpick={(id) => (picked = id)} />
        {:else}
          <div class="pw__none">
            <p>{t.catalog.none(query.trim())}</p>
            <Btn onclick={() => search?.clear()}>{t.catalog.clear}</Btn>
          </div>
        {/if}
      </div>

      <section class="pw__board" aria-label={t.catalog.sheet(i18n.power(shown).name)}>
        <PowerDetail id={shown} />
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
  /* The field ends where the list under it ends. The row after the back button is 100% wide, so what the button
     takes is the screen less its gutters less that; the rest of the sum is the list's right edge from the left
     gutter. */
  .pw__find {
    display: flex;
    justify-content: flex-end;
    width: calc(100% - (100vw - 2 * var(--gutter)) + 25rem + max(0px, 50vw - 40rem - var(--gutter)));
  }
  .pw__find > :global(.search) {
    flex: 0 1 25rem;
  }
  /* The sign only where there is height to spare; screen readers always get it. */
  .pw__sign {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  /* Room around the rows for their focus ring. */
  .pw__scroll {
    --row-min: 56px;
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
  .pw__none {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-16);
    padding-block: var(--s-32);
    text-align: center;
  }
  .pw__none p {
    margin: 0;
    overflow-wrap: anywhere;
    text-wrap: balance;
  }

  /* A tall window: the sign in the middle of the top row, taller rows, and a set that does not stretch. */
  @media (min-width: 1100px) and (min-height: 850px) {
    .pw__in {
      bottom: max(0px, 100% - 52rem);
    }
    .pw__scroll {
      --row-max: 72px;
    }
    .pw__sign {
      top: 50%;
      left: 50%;
      translate: -50% -50%;
      width: auto;
      height: auto;
      margin: 0;
      overflow: visible;
      clip-path: none;
      font-size: var(--fs-h1);
      line-height: var(--lh-h1);
    }
  }

  /* A phone: the list wide enough for its two columns, the rest for the board. */
  @media (max-height: 560px) {
    .pw {
      --art: 1;
    }
    .pw__in {
      grid-template-columns: minmax(20rem, 1fr) minmax(0, 1fr);
      column-gap: var(--s-12);
    }
    /* a phone: the whole rest of the row, to the edge of the board */
    .pw__find {
      width: auto;
    }
    .pw__find > :global(.search) {
      flex-basis: 100%;
    }
  }
</style>
