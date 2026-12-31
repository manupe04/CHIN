<!--
  Loadout: the button "Cambiar" and the board it opens, where the person chooses the power ups of the Partida. Up to
  three; those left out are dealt at random, so none chosen is all at random. The choice is remembered, and the
  Partida that was prepared is dealt again when the board closes with another one.

  It is a native dialog: it takes the focus, Escape closes it and what is behind can not be used.

  Props
    size   the size of the button, as in Btn.
-->
<script lang="ts">
  import { powerPool } from '../../../engine/game';
  import { POWERS_DEALT, type PowerId } from '../../../engine/types';
  import { app, session } from '../../../game/session.svelte';
  import { i18n } from '../../../lib/i18n.svelte';
  import { sfx } from '../../../lib/sound';
  import Btn from '../../Btn.svelte';
  import PowerIcon from '../../PowerIcon.svelte';
  import { ORDER } from '../powers/order';

  let { size = 'md' }: { size?: 'md' | 'lg' } = $props();

  const uid = $props.id();
  const copy = $derived(i18n.t.match.loadout);
  let dialog: HTMLDialogElement;
  let before = '';

  const pool = $derived(powerPool(session.view?.options ?? { refill: 'auto' }));
  /** What was chosen and can be dealt in this Partida. */
  const chosen = $derived(app.settings.loadout.filter((id) => pool.includes(id)));
  const full = $derived(chosen.length >= POWERS_DEALT);
  /** The last one touched, whose line is written under the list. */
  let last = $state<PowerId>();

  function open() {
    before = app.settings.loadout.join();
    last = undefined;
    dialog.showModal();
  }
  function toggle(id: PowerId) {
    last = id;
    const on = chosen.includes(id);
    if (!pool.includes(id) || (full && !on)) return sfx('reject');
    sfx('click');
    app.settings.loadout = on ? chosen.filter((c) => c !== id) : [...chosen, id];
    app.save();
  }
  function random() {
    app.settings.loadout = [];
    last = undefined;
    app.save();
  }
  function closed() {
    if (app.settings.loadout.join() !== before) session.redeal();
  }
</script>

<Btn {size} label={copy.changeWhat} onclick={open}>{copy.change}</Btn>

<dialog class="px lo" bind:this={dialog} onclose={closed} aria-labelledby="{uid}-title">
  <div class="panel panel--chalk lo__board">
    <header>
      <h2 id="{uid}-title">{copy.title}</h2>
      <p aria-live="polite">{copy.state(chosen.length)}</p>
    </header>
    <ul>
      {#each ORDER as id (id)}
        {@const on = chosen.includes(id)}
        {@const off = !pool.includes(id) || (full && !on)}
        <li>
          <button type="button" class="lo__one" class:lo__one--off={off} aria-pressed={on} aria-disabled={off} onclick={() => toggle(id)}>
            <PowerIcon {id} size="sm" still={off} />
            <span>{i18n.power(id).name}</span>
          </button>
        </li>
      {/each}
    </ul>
    <p class="lo__line" aria-live="polite">
      {#if last}{pool.includes(last) ? i18n.power(last).short : copy.manualOnly}{/if}
    </p>
    <div class="lo__go">
      <Btn block disabled={!chosen.length} onclick={random}>{copy.random}</Btn>
      <Btn variant="primary" block onclick={() => dialog.close()}>{copy.done}</Btn>
    </div>
  </div>
</dialog>

<style>
  .lo {
    box-sizing: border-box;
    width: min(56rem, 100vw - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px) - 16px);
    max-width: none;
    max-height: calc(100dvh - 8px);
    margin: auto;
    padding: var(--s-4) var(--s-8) var(--s-8);
    overflow-y: auto;
    color: var(--chalk);
    background: none;
    border: 0;
  }
  .lo::backdrop {
    background: rgb(0 0 0 / 0.65);
  }
  .lo__board {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    box-sizing: border-box;
    padding: var(--s-16) var(--s-24) var(--s-24);
  }
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0 var(--s-24);
  }
  h2,
  p {
    margin: 0;
  }
  h2 {
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--gold-500);
  }
  ul {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--s-12);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    min-width: 0;
  }
  .lo__one {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-8);
    width: 100%;
    min-width: 0;
    padding: var(--s-12) var(--s-8) var(--s-8);
    text-align: center;
    line-height: 1.05;
    color: var(--chalk);
    background: var(--slate-900);
    box-shadow: inset 0 0 0 2px var(--slate-700);
  }
  /* Chosen: a gold frame and a check, so it is not told by colour alone. */
  .lo__one[aria-pressed='true'] {
    position: relative;
    color: var(--gold-100);
    background: var(--slate-700);
    box-shadow: inset 0 0 0 3px var(--gold-500);
  }
  .lo__one[aria-pressed='true']::before {
    content: '✓' / '';
    position: absolute;
    inset-block-start: var(--s-4);
    inset-inline-start: var(--s-8);
    font: 400 var(--fs-h2) / 1 var(--font-display);
    color: var(--gold-500);
  }
  .lo__one--off > :global(.pu) {
    filter: brightness(0.5) saturate(0.5);
  }
  .lo__one:focus-visible {
    outline: 2px solid var(--c-focus);
    outline-offset: 2px;
  }
  /* Always there, so the board does not jump when a line is written. */
  .lo__line {
    min-height: 2.4em;
    line-height: 1.2;
    text-wrap: pretty;
  }
  .lo__go {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--s-16);
  }

  /* A phone lying down: name beside the icon, two rows of four. */
  @media (max-height: 560px) {
    .lo__board {
      gap: var(--s-8);
      padding: var(--s-6) var(--s-12) var(--s-8);
    }
    h2 {
      font-size: var(--fs-h2);
      line-height: var(--lh-h2);
    }
    header p,
    .lo__line {
      font-size: var(--fs-small);
    }
    ul {
      gap: var(--s-6);
    }
    .lo__one {
      flex-direction: row;
      gap: var(--s-8);
      min-height: 58px;
      padding: var(--s-6) var(--s-6);
      text-align: start;
      font-size: var(--fs-small);
    }
    .lo__one[aria-pressed='true']::before {
      inset-inline: auto var(--s-4);
      inset-block: auto var(--s-2);
      font-size: var(--fs-small);
    }
    .lo__go {
      --h-ctl: 44px;
    }
  }
</style>
