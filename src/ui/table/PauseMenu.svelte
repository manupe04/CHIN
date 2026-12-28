<!--
  PauseMenu: the wood panel over the dimmed table while the Partida is paused (design/pixel/table-states.html,
  frames 7 and 8). The first step has the volume, the murmur of the bar, Reanudar, Salir and the keyboard shortcuts; Salir leads to a
  confirmation that replaces the menu, where staying is the main action and takes the focus.

  Props
    manual    the Partida refills by hand, so the R shortcut is listed too.
    confirm   bindable: true while the confirmation step is showing (the table closes it with Escape).
    onresume  go back to the Partida.
    onquit    leave the Partida.
-->
<script lang="ts">
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Icon from '../atoms/Icon.svelte';

  let {
    manual,
    confirm = $bindable(false),
    onresume,
    onquit,
  }: { manual: boolean; confirm?: boolean; onresume: () => void; onquit: () => void } = $props();

  const t = $derived(i18n.t);

  /** The main action of each step starts with the focus, so Enter does the safe thing. */
  function focusFirst(node: HTMLElement) {
    node.querySelector<HTMLElement>('.btn')?.focus();
  }
</script>

{#if confirm}
  <div class="panel tb-menu" role="alertdialog" aria-modal="true" aria-label={t.quitConfirm} use:focusFirst>
    <h2 class="tb-menu__ask">{t.quitConfirm}</h2>
    <div class="stack">
      <Btn variant="primary" block onclick={() => (confirm = false)}>{t.no}</Btn>
      <Btn block onclick={onquit}><Icon name="i-warn" />{t.yes}</Btn>
    </div>
  </div>
{:else}
  <div class="panel tb-menu" role="dialog" aria-modal="true" aria-label={t.pause} use:focusFirst>
    <h2>{t.pause}</h2>
    <div class="stack">
      <Btn variant="primary" block onclick={onresume}>{t.resume}</Btn>
      <Btn block onclick={() => (confirm = true)}>{t.quit}</Btn>
    </div>
    <div class="tb-vols">
      {#each ['volume', 'ambience'] as const as key (key)}
        <label class="tb-vol">
          <span>{t.prefs[key]}</span>
          <input type="range" min="0" max="1" step="0.05" bind:value={app.settings[key]} onchange={() => app.save()} />
        </label>
      {/each}
    </div>
    <ul class="tb-keys">
      {#each manual ? [...t.keys, t.keysManual] : t.keys as [cap, does] (cap)}
        <li><kbd>{cap}</kbd>{does}</li>
      {/each}
    </ul>
  </div>
{/if}

<style>
  /* In the middle of the table; on a short screen it scrolls inside itself. */
  .tb-menu {
    position: absolute;
    z-index: 10;
    inset: 0;
    margin: auto;
    box-sizing: border-box;
    width: min(332px, 100% - 24px);
    height: fit-content;
    max-height: calc(100% - 24px);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding-block: var(--s-12);
  }
  .tb-menu h2 {
    margin: 0 0 var(--s-8);
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--gold-500);
  }
  .tb-menu h2.tb-menu__ask {
    font-size: var(--fs-h2);
    line-height: var(--lh-h2);
    text-wrap: balance;
  }
  .tb-menu :global(.btn) {
    margin: 0 0 var(--s-4);
  }
  /* Side by side, so the menu is no taller on a phone. */
  .tb-vols {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--s-16);
    margin-top: var(--s-8);
  }
  .tb-vol {
    display: block;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--c-text);
  }
  /* The slider is a sunk track with a square gold knob: no curve anywhere. */
  .tb-vol input {
    display: block;
    box-sizing: border-box;
    width: 100%;
    height: calc(var(--px) * 24);
    margin: var(--s-4) 0 0;
    padding: 0;
    appearance: none;
    -webkit-appearance: none;
    background: none;
    cursor: pointer;
  }
  .tb-vol input::-webkit-slider-runnable-track {
    height: calc(var(--px) * 8);
    background: var(--c-sunk);
    box-shadow: var(--pix-outline);
  }
  .tb-vol input::-moz-range-track {
    height: calc(var(--px) * 8);
    background: var(--c-sunk);
    box-shadow: var(--pix-outline);
  }
  .tb-vol input::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: calc(var(--px) * 12);
    height: calc(var(--px) * 20);
    margin-top: calc(var(--px) * -6);
    border: 0;
    border-radius: 0;
    background: var(--gold-500);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--gold-100),
      inset 0 calc(var(--px) * -2) 0 0 var(--gold-600);
  }
  .tb-vol input::-moz-range-thumb {
    width: calc(var(--px) * 12);
    height: calc(var(--px) * 20);
    border: 0;
    border-radius: 0;
    background: var(--gold-500);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--gold-100),
      inset 0 calc(var(--px) * -2) 0 0 var(--gold-600);
  }
  .tb-keys {
    list-style: none;
    margin: var(--s-8) 0 0;
    padding: 0;
    display: none;
    grid-template-columns: 1fr 1fr;
    gap: var(--s-4) var(--s-12);
    color: var(--c-text);
  }
  .tb-keys li {
    display: flex;
    align-items: center;
    gap: var(--s-6);
    white-space: nowrap;
  }
  .tb-keys kbd {
    padding: 0 var(--s-4);
    font: inherit;
    color: var(--bone-100);
    background: var(--c-sunk);
    box-shadow: var(--pix-outline);
  }
  /* Only where there is a keyboard to use them with. */
  @media (hover: hover) and (pointer: fine) {
    .tb-keys {
      display: grid;
    }
  }

</style>
