<!--
  PowerList: the power ups as a listbox. Every row is the same size: icon, name and kind tag. The arrow keys move
  the choice (in two columns, up and down move by a row); the chosen row has a frame and an arrow, not only colour.

  Props
    ids       the rows, in order.
    chosen    the power up on the board.
    onmove    the keys moved the choice.
    onpick    a row was pressed.
-->
<script lang="ts">
  import { POWER_KIND, type PowerId } from '../../../engine/types';
  import { i18n } from '../../../lib/i18n.svelte';
  import { sfx } from '../../../lib/sound';
  import Icon from '../../atoms/Icon.svelte';
  import PowerIcon from '../../PowerIcon.svelte';
  import KindTag from './KindTag.svelte';

  let {
    ids,
    chosen,
    onmove,
    onpick,
  }: { ids: readonly PowerId[]; chosen: PowerId; onmove: (id: PowerId) => void; onpick: (id: PowerId) => void } =
    $props();

  let list = $state<HTMLElement>();

  export function focus() {
    list?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const columns = getComputedStyle(list!).gridTemplateColumns.split(' ').length;
    const at = ids.indexOf(chosen);
    const to = {
      ArrowUp: at - columns,
      ArrowDown: at + columns,
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      Home: 0,
      End: ids.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (to < 0 || to >= ids.length) return;
    onmove(ids[to]);
    list!.querySelectorAll<HTMLElement>('[role="option"]')[to].focus();
  }
</script>

<div class="list" role="listbox" tabindex="-1" aria-label={i18n.t.catalog.list} bind:this={list} {onkeydown}>
  {#each ids as id (id)}
    <button
      class="row"
      type="button"
      role="option"
      aria-selected={id === chosen}
      tabindex={id === chosen ? 0 : -1}
      onclick={() => {
        sfx('click');
        onpick(id);
      }}
    >
      <span class="row__icon"><PowerIcon {id} size="sm" /></span>
      <span class="row__name">{i18n.power(id).name}</span>
      <span class="row__kind"><KindTag kind={POWER_KIND[id]} /></span>
      <span class="row__mark" aria-hidden="true">{#if id === chosen}<Icon name="i-chevron" />{/if}</span>
    </button>
  {/each}
</div>

<style>
  .list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-auto-rows: var(--row-h, 56px);
    align-content: start;
    gap: var(--row-gap, var(--s-6));
  }
  .row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    grid-template-areas: 'icon name kind mark';
    align-items: center;
    column-gap: var(--s-8);
    box-sizing: border-box;
    min-width: 0;
    padding: 0 var(--s-8);
    text-align: start;
    color: var(--bone-100);
    background: var(--wood-800);
    border: var(--s-3) solid transparent;
    cursor: pointer;
  }
  .row[aria-selected='true'] {
    background: var(--wood-700);
    border-color: var(--bone-100);
  }
  .row:focus-visible {
    outline: var(--s-2) solid var(--c-focus);
    outline-offset: var(--s-1);
  }
  @media (hover: hover) {
    .row:hover {
      background: var(--wood-700);
    }
  }
  /* room for the corner badge and the shadow of the icon frame */
  .row__icon {
    grid-area: icon;
    display: block;
    padding: var(--s-2) var(--s-4) 0 0;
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
