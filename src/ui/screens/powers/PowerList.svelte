<!--
  PowerList: the power ups as a listbox of chalkboard rows (ChalkRow.svelte). Every row is the same size: icon, name
  and kind tag. On a phone they stand in two
  columns, with the kind under the name. The arrow keys move the choice (in two columns, up and down move by a row).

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
  import PowerIcon from '../../PowerIcon.svelte';
  import ChalkRow from './ChalkRow.svelte';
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
    <ChalkRow
      chosen={id === chosen}
      name={i18n.power(id).name}
      role="option"
      aria-selected={id === chosen}
      tabindex={id === chosen ? 0 : -1}
      onclick={() => {
        sfx('click');
        onpick(id);
      }}
    >
      {#snippet lead()}<span class="row__icon"><PowerIcon {id} size="sm" /></span>{/snippet}
      {#snippet extra()}<KindTag kind={POWER_KIND[id]} />{/snippet}
    </ChalkRow>
  {/each}
</div>

<style>
  .list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    /* The rows share the height of the board, so both end on the same line, up to a tallest row. A search with
       few results keeps the same tracks. */
    box-sizing: border-box;
    height: calc(100% - var(--s-4));
    max-height: calc(var(--row-max, 80px) * 8 + var(--s-6) * 7);
    grid-template-rows: repeat(8, minmax(var(--row-min, 56px), 1fr));
    gap: var(--s-6);
  }
  /* room for the corner badge and the shadow of the icon frame */
  .row__icon {
    display: block;
    padding: var(--s-2) var(--s-4) 0 0;
  }

  @media (max-height: 560px) {
    .list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      max-height: none;
      /* a name too long for its column takes two lines and its row grows */
      grid-template-rows: repeat(4, minmax(48px, 1fr));
      gap: var(--s-4);
    }
    .list :global(.row) {
      grid-template-columns: auto minmax(0, 1fr);
      grid-template-areas:
        'icon name'
        'icon kind';
      align-content: center;
      column-gap: var(--s-4);
      padding: 0 var(--s-2);
      border-width: var(--s-2);
    }
    .list :global(.row__name) {
      font-size: var(--fs-body);
      line-height: 1;
    }
    .list :global(.row .kind) {
      justify-content: flex-start;
      width: auto;
      height: calc(var(--px) * 20);
      min-height: 0;
      padding-inline: var(--s-4);
      font-size: var(--fs-small);
    }
    .list :global(.row__mark) {
      display: none;
    }
  }
  /* The narrowest phones, and a notch at both sides: the longest names keep to their row. */
  @media (max-height: 560px) and (max-width: 760px) {
    .list :global(.row__name) {
      font-size: 1rem;
    }
    .list :global(.row .kind) {
      height: calc(var(--px) * 18);
    }
  }
</style>
