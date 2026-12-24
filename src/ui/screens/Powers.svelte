<!--
  Power up catalogue: a search bar, the full list and the chalkboard of the chosen one. Where there is width the
  list and the board stand side by side; a phone held upright shows one at a time, and choosing a row opens its
  board full size, with the back button returning to the list.

  Props
    onback   leave the catalogue.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { MediaQuery } from 'svelte/reactivity';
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
  /* The same condition as the two-column styles below. */
  const split = new MediaQuery('(min-width: 768px), (orientation: landscape) and (min-width: 600px)');

  let query = $state('');
  let picked = $state<PowerId>(ORDER[0]);
  /** One panel at a time: the board is open over the list. */
  let open = $state(false);

  const results = $derived(searchPowers(query, powerWords));
  /* A search that hides the chosen one shows its first result; clearing it brings the choice back. */
  const shown = $derived(results.includes(picked) || !results.length ? picked : results[0]);
  const reading = $derived(!split.current && open);

  let list = $state<PowerList>();
  let search = $state<SearchBar>();
  let root = $state<HTMLElement>();

  async function pick(id: PowerId) {
    picked = id;
    if (split.current) return;
    open = true;
    await tick();
    root?.querySelector<HTMLElement>('article')?.focus();
  }

  async function close() {
    open = false;
    await tick();
    list?.focus();
  }

  function onkeydown(e: KeyboardEvent) {
    if (reading && e.key === 'Escape') close();
  }
</script>

<svelte:window {onkeydown} />

<Shell label={t.powerUps} width="wide" onback={reading ? close : onback}>
  <div class="pw">
    <div class="pw__in" bind:this={root}>
      <h1 class="pw__sign">{t.powerUps}</h1>

      {#if !reading}
        <div class="pw__find">
          <SearchBar bind:this={search} bind:value={query} ondown={() => list?.focus()} />
          <p class="sr-only" role="status">{t.catalog.found(results.length)}</p>
          <div class="pw__scroll">
            {#if results.length}
              <PowerList bind:this={list} ids={results} chosen={shown} onmove={(id) => (picked = id)} onpick={pick} />
            {:else}
              <div class="pw__none">
                <p>{t.catalog.none(query.trim())}</p>
                <Btn onclick={() => search?.clear()}>{t.catalog.clear}</Btn>
              </div>
            {/if}
          </div>
        </div>
      {/if}

      {#if split.current || reading}
        <section class="pw__board" aria-label={t.catalog.sheet(i18n.power(shown).name)}>
          <PowerDetail id={shown} />
        </section>
      {/if}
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
    position: relative;
    flex: 1;
  }
  .pw__in {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    gap: var(--s-12);
  }
  /* The sign only where there is height to spare; screen readers always get it. */
  .pw__sign {
    grid-column: 1 / -1;
    margin: 0;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    text-align: center;
    color: var(--gold-500);
    text-shadow: 0 var(--s-3) 0 var(--ink-0);
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .pw__find,
  .pw__board {
    grid-row: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: var(--s-8);
    min-width: 0;
    min-height: 0;
  }
  .pw__board > :global(.power-box) {
    flex: 1;
    /* the hard shadow of the board */
    margin: 0 var(--s-4) var(--s-4) 0;
  }
  /* Room around the rows for their focus ring. */
  .pw__scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
    margin: 0 calc(var(--s-4) * -1);
    padding: var(--s-4);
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

  @media (max-width: 767px) and (min-height: 780px) {
    .pw__scroll {
      --row-h: 68px;
    }
    .pw__sign {
      position: static;
      width: auto;
      height: auto;
      overflow: visible;
      clip-path: none;
    }
    .pw__find,
    .pw__board {
      grid-row: 2;
    }
  }

  /* A short phone: tighter rows, so the eight stay in view. */
  @media (max-width: 767px) and (max-height: 700px) {
    .pw__scroll {
      --row-h: 56px;
      --row-gap: var(--s-4);
      --row-frame: var(--s-2);
    }
  }

  /* Side by side. */
  @media (min-width: 768px), (orientation: landscape) and (min-width: 600px) {
    .pw__in {
      grid-template-columns: minmax(20rem, 2fr) minmax(0, 3fr);
      column-gap: var(--s-24);
    }
    .pw__board {
      grid-column: 2;
    }
    .pw__find {
      grid-column: 1;
    }
  }

  @media (min-width: 900px) and (min-height: 640px) {
    .pw {
      --art: 2;
    }
    .pw__in {
      grid-template-columns: 25rem minmax(0, 1fr);
    }
    .pw__scroll {
      --row-h: 62px;
    }
  }

  /* A tall window: the sign, taller rows, and the whole set held to a height that does not stretch it. */
  @media (min-width: 900px) and (min-height: 850px) {
    .pw__in {
      inset-block: max(0px, (100% - 52rem) / 2);
    }
    .pw__scroll {
      --row-h: 72px;
    }
    .pw__sign {
      position: static;
      width: auto;
      height: auto;
      overflow: visible;
      clip-path: none;
    }
    .pw__find,
    .pw__board {
      grid-row: 2;
    }
  }

  /* A phone on its side: the list in two columns, the kind under the name. */
  @media (orientation: landscape) and (max-height: 560px) {
    .pw__in {
      grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
      column-gap: var(--s-12);
    }
    .pw__scroll {
      --row-h: 52px;
      --row-gap: var(--s-4);
      --row-frame: var(--s-2);
    }
    .pw__find :global(.list) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .pw__find :global(.row) {
      grid-template-columns: auto minmax(0, 1fr);
      grid-template-areas:
        'icon name'
        'icon kind';
      align-content: center;
      padding-inline: var(--s-4);
      column-gap: var(--s-4);
    }
    .pw__find :global(.row__name) {
      font-size: var(--fs-body);
      line-height: var(--lh-h2);
      white-space: nowrap;
    }
    .pw__find :global(.row .kind) {
      height: 24px;
      min-height: 0;
    }
    .pw__find :global(.row__mark) {
      display: none;
    }
  }
</style>
