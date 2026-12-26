<!--
  SearchBar: the search field of the catalogue, a sunk pixel well with a magnifier and a clear button.

  Props
    value      the query (bindable).
    ondown     arrow down leaves the field for the list.
-->
<script lang="ts">
  import { i18n } from '../../../lib/i18n.svelte';

  let { value = $bindable(''), ondown }: { value?: string; ondown?: () => void } = $props();

  const t = $derived(i18n.t);
  let input = $state<HTMLInputElement>();

  export function clear() {
    value = '';
    input?.focus();
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && value) {
      e.preventDefault();
      clear();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      ondown?.();
    }
  }
</script>

<div class="search" role="search">
  <label class="sr-only" for="power-search">{t.catalog.search}</label>
  <svg class="search__glass" viewBox="0 0 12 12" shape-rendering="crispEdges" focusable="false" aria-hidden="true">
    <path fill="currentColor" d="M3 0h4v2H3zM1 1h2v2H1zM7 1h2v2H7zM0 3h2v4H0zM8 3h2v4H8zM1 7h2v2H1zM7 7h2v2H7zM3 8h4v2H3zM9 9h2v2H9zM10 10h2v2h-2z" />
  </svg>
  <input
    bind:this={input}
    bind:value
    {onkeydown}
    class="input search__input"
    id="power-search"
    type="search"
    placeholder={t.catalog.placeholder}
    autocomplete="off"
    spellcheck="false"
    enterkeyhint="search"
  />
  {#if value}
    <button class="search__clear" type="button" aria-label={t.catalog.clear} onclick={clear}>
      <svg viewBox="0 0 10 10" shape-rendering="crispEdges" focusable="false" aria-hidden="true">
        <path fill="currentColor" d="M0 0h2v2H0zM8 0h2v2H8zM2 2h2v2H2zM6 2h2v2H6zM4 4h2v2H4zM2 6h2v2H2zM6 6h2v2H6zM0 8h2v2H0zM8 8h2v2H8z" />
      </svg>
    </button>
  {/if}
</div>

<style>
  .search {
    position: relative;
    display: flex;
    flex: none;
  }
  .search .search__input {
    padding-inline: calc(var(--px) * 48) var(--s-8);
  }
  /* room for the clear button, only while there is one */
  .search .search__input:not(:placeholder-shown) {
    padding-inline-end: calc(var(--px) * 48);
  }
  .search__input::-webkit-search-cancel-button {
    appearance: none;
  }
  .search__glass {
    position: absolute;
    z-index: 1;
    top: 50%;
    left: var(--s-12);
    width: calc(var(--px) * 24);
    height: calc(var(--px) * 24);
    margin-top: calc(var(--px) * -12);
    color: var(--gold-500);
    pointer-events: none;
  }
  .search__clear {
    position: absolute;
    top: 0;
    right: 0;
    display: grid;
    place-items: center;
    width: var(--h-ctl);
    height: var(--h-ctl);
    padding: 0;
    color: var(--bone-100);
    background: none;
    border: 0;
    cursor: pointer;
  }
  .search__clear svg {
    width: calc(var(--px) * 20);
    height: calc(var(--px) * 20);
  }
  .search__clear:focus-visible {
    outline: var(--s-2) solid var(--c-focus);
    outline-offset: calc(var(--s-4) * -1);
  }
</style>
