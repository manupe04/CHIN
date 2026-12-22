<!-- Power up catalogue (old look, not migrated yet): the list and the sheet of each power up. -->
<script lang="ts">
  import { fade } from 'svelte/transition';
  import { POWER_KIND, POWER_KINDS, type PowerId, type PowerKind } from '../../engine/types';
  import { searchPowers } from '../../lib/catalog';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import PowerIcon from '../PowerIcon.svelte';
  import LegacyShell from './LegacyShell.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  let detail = $state<PowerId | null>(null);
  let query = $state('');
  let kind = $state<PowerKind | null>(null);
  const found = $derived(searchPowers(query, kind, (id) => i18n.power(id)));
  /** The power up in view: the chosen one if it is still in the list, otherwise the first one left. */
  const shown = $derived(detail && found.includes(detail) ? detail : (found[0] ?? null));
</script>

<LegacyShell name="powers">
  <h1 class="title display silver">{t.powerUps}</h1>
  <div class="catalog" class:open={detail !== null}>
    <div class="panel listpane">
      <label class="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
        <input type="search" placeholder={t.searchPower} aria-label={t.searchPower} bind:value={query} />
      </label>
      <div class="seg kinds" role="group" aria-label={t.kindLabel}>
        <button class:on={kind === null} aria-pressed={kind === null} onclick={() => (kind = null)}>{t.allKinds}</button>
        {#each POWER_KINDS as k}
          <button class:on={kind === k} aria-pressed={kind === k} onclick={() => (kind = k)}>{t.kinds[k]}</button>
        {/each}
      </div>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <ul class="powerlist" tabindex="0">
        {#each found as id (id)}
          <li>
            <button class="prow" class:on={shown === id} aria-current={shown === id} onclick={() => (detail = id)}>
              <span class="ic"><PowerIcon {id} /></span>
              <span class="prowtext">
                <strong class="display">{i18n.power(id).name}</strong>
                <small>{i18n.power(id).short}</small>
              </span>
              <span class="kind {POWER_KIND[id]}">{t.kinds[POWER_KIND[id]]}</span>
            </button>
          </li>
        {:else}
          <li class="none">{t.noPowers}</li>
        {/each}
      </ul>
    </div>
    <div class="panel detailpane" aria-live="polite">
      {#if shown}
        {#key shown}
          <div class="sheet" in:fade={{ duration: 140 }}>
            <div class="ic big"><PowerIcon id={shown} /></div>
            <h2 class="display creamtext">{i18n.power(shown).name}</h2>
            <p class="kindline"><span class="kind {POWER_KIND[shown]}">{t.kinds[POWER_KIND[shown]]}</span> {t.kindHelp[POWER_KIND[shown]]}</p>
            <p class="short">{i18n.power(shown).short}</p>
            <p>{i18n.power(shown).long}</p>
          </div>
        {/key}
      {:else}
        <p class="none">{t.noPowers}</p>
      {/if}
    </div>
  </div>
  <div class="foot">
    <span class="tolist"><Btn onclick={() => (detail = null)}>{t.toList}</Btn></span>
    <span class="tohome"><Btn onclick={onback}>{t.back}</Btn></span>
  </div>
</LegacyShell>

<style>
  h1,
  h2,
  p {
    margin: 0;
    font-weight: 400;
  }
  .title {
    font-size: calc(var(--u) * 7);
    text-transform: none;
    text-align: center;
  }
  .seg {
    display: flex;
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
  }
  .seg button {
    padding: calc(var(--u) * 0.9) calc(var(--u) * 2.6);
    font-family: var(--display);
    letter-spacing: 0.06em;
    color: var(--gold-dim);
  }
  .seg button.on {
    background: linear-gradient(180deg, #916b32, #5a4320);
    color: var(--gold);
  }
  .ic {
    width: calc(var(--u) * 8);
    height: calc(var(--u) * 8);
    flex: none;
  }
  .ic.big {
    width: calc(var(--u) * 22);
    height: calc(var(--u) * 22);
  }

  .catalog {
    display: flex;
    gap: calc(var(--u) * 2.4);
    height: calc(var(--u) * 52);
  }
  .listpane {
    width: calc(var(--u) * 66);
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.4);
    padding: calc(var(--u) * 2.4);
    min-height: 0;
  }
  .search {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.2);
    background: #1d1b16;
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
    padding: 0 calc(var(--u) * 1.4);
  }
  .search:focus-within {
    border-color: var(--gold);
  }
  .search svg {
    width: calc(var(--u) * 2.4);
    height: calc(var(--u) * 2.4);
    flex: none;
    fill: none;
    stroke: var(--gold-dim);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .search input {
    flex: 1;
    min-width: 0;
    font: inherit;
    font-family: var(--text);
    font-size: calc(var(--u) * 2.1 * var(--ts));
    color: #efe9d6;
    background: none;
    border: 0;
    outline: 0;
    padding: calc(var(--u) * 1) 0;
    user-select: text;
    -webkit-user-select: text;
  }
  .search input::placeholder {
    color: rgba(239, 233, 214, 0.5);
  }
  .kinds button {
    flex: 1;
    padding: calc(var(--u) * 0.8) calc(var(--u) * 0.6);
    font-size: calc(var(--u) * 1.7 * var(--ts));
  }
  .powerlist {
    --fade: calc(var(--u) * 1.4);
    list-style: none;
    margin: 0;
    padding: var(--fade) calc(var(--u) * 0.8) var(--fade) 0;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 0.8);
    mask-image: linear-gradient(to bottom, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent);
    scrollbar-width: thin;
    scrollbar-color: var(--gold-dim) transparent;
  }
  .prow {
    width: 100%;
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.6);
    padding: calc(var(--u) * 1) calc(var(--u) * 1.4);
    text-align: left;
    color: var(--cream);
    border: calc(var(--u) * 0.2) solid transparent;
    transition: background 0.15s;
  }
  .prow .ic {
    width: calc(var(--u) * 6);
    height: calc(var(--u) * 6);
  }
  .prow.on {
    background: rgba(243, 216, 140, 0.1);
    border-color: var(--gold-dim);
  }
  @media (hover: hover) {
    .prow:hover {
      background: rgba(243, 216, 140, 0.07);
    }
  }
  .prowtext {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 0.3);
  }
  .prowtext strong {
    font-size: calc(var(--u) * 2 * var(--ts));
    font-weight: 400;
  }
  .prowtext small {
    font-size: calc(var(--u) * 1.6 * var(--ts));
    color: rgba(239, 233, 214, 0.75);
  }
  /* The kind is told by the shape of the border as well as by the colour. */
  .kind {
    flex: none;
    font-family: var(--display);
    font-size: calc(var(--u) * 1.3 * var(--ts));
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: calc(var(--u) * 0.4) calc(var(--u) * 1);
    color: var(--gold);
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
  }
  .kind.ataque {
    color: #f0a3ac;
    border-color: var(--red);
  }
  .kind.defensa {
    color: #a9cfe0;
    border-color: #6f9fb5;
    border-radius: calc(var(--u) * 2);
  }
  .kind.ventaja {
    color: #a8e0b9;
    border-color: var(--green);
    border-style: double;
    border-width: calc(var(--u) * 0.5);
  }
  .none {
    margin: auto;
    padding: calc(var(--u) * 3);
    text-align: center;
    color: rgba(239, 233, 214, 0.8);
  }
  .detailpane {
    width: calc(var(--u) * 54);
    display: flex;
    padding: calc(var(--u) * 3) calc(var(--u) * 4);
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--gold-dim) transparent;
  }
  .sheet {
    margin: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 1.4);
    text-align: center;
    line-height: 1.45;
    font-size: calc(var(--u) * 1.9 * var(--ts));
  }
  /* With larger text the drawing gives way, so the sheet still fits whole. */
  .sheet .ic.big {
    width: calc(var(--u) * (15 - (var(--ts) - 1) * 30));
    height: calc(var(--u) * (15 - (var(--ts) - 1) * 30));
  }
  .sheet h2 {
    font-size: calc(var(--u) * 3 * var(--ts));
  }
  .kindline {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.2);
    color: rgba(239, 233, 214, 0.8);
  }
  .sheet .short {
    color: var(--gold);
    font-size: calc(var(--u) * 2.1 * var(--ts));
  }
  .foot {
    display: flex;
    gap: calc(var(--u) * 2);
  }
  /* Hidden without `display: none`, as before. */
  .tolist {
    position: absolute;
    visibility: hidden;
  }

  @media (orientation: portrait) {
    .title {
      font-size: calc(var(--u) * 9);
    }
    .ic {
      width: calc(var(--u) * 13);
      height: calc(var(--u) * 13);
    }
    /* In portrait one thing at a time: the list, or the sheet of the chosen power up. */
    .catalog {
      height: calc(var(--u) * 104);
    }
    .listpane,
    .detailpane {
      width: calc(var(--u) * 82);
    }
    .catalog:not(.open) .detailpane,
    .catalog.open .listpane {
      display: none;
    }
    .catalog.open + .foot .tolist {
      position: static;
      visibility: visible;
    }
    .catalog.open + .foot .tohome {
      position: absolute;
      visibility: hidden;
    }
    .search input {
      font-size: calc(var(--u) * 3.6);
    }
    .search svg {
      width: calc(var(--u) * 4);
      height: calc(var(--u) * 4);
    }
    .kinds button {
      font-size: calc(var(--u) * 2.8 * var(--ts));
      padding: calc(var(--u) * 1.6) calc(var(--u) * 0.4);
    }
    .prow .ic {
      width: calc(var(--u) * 11);
      height: calc(var(--u) * 11);
    }
    .prow.on {
      background: none;
      border-color: transparent;
    }
    .prowtext strong {
      font-size: calc(var(--u) * 3.6);
    }
    .prowtext small {
      font-size: calc(var(--u) * 2.9 * var(--ts));
    }
    .prow .kind {
      display: none;
    }
    .none {
      font-size: calc(var(--u) * 3.4);
    }
    .kind {
      font-size: calc(var(--u) * 2.4 * var(--ts));
    }
    .sheet {
      font-size: calc(var(--u) * 3.5);
      gap: calc(var(--u) * 2.6);
    }
    .sheet .ic.big {
      width: calc(var(--u) * 30);
      height: calc(var(--u) * 30);
    }
    .sheet h2 {
      font-size: calc(var(--u) * 5.4);
    }
    .sheet .short {
      font-size: calc(var(--u) * 3.8);
    }
  }
</style>
