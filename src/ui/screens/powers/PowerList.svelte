<!--
  PowerList: the power ups as a listbox of chalkboard rows (ChalkRow.svelte). Every row is the same size: icon, name
  and kind tag. The arrow keys move the choice (in two columns, up and down move by a row).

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
    grid-auto-rows: var(--row-h, 56px);
    align-content: start;
    gap: var(--row-gap, var(--s-6));
  }
  /* room for the corner badge and the shadow of the icon frame */
  .row__icon {
    display: block;
    padding: var(--s-2) var(--s-4) 0 0;
  }
</style>
