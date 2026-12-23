<!--
  PowerDetail: the page of one power up. A chalkboard with the icon, the name and whom it affects, then what it
  does, when to use it and what stops it. On a phone those are three views, one at a time, so the page fits
  without scrolling; where there is room all three show, side by side with the icon.

  Props
    id     the power up.
    view   which view the phone shows (bindable).
-->
<script lang="ts" module>
  export type DetailView = 'effect' | 'when' | 'counters';
</script>

<script lang="ts">
  import { POWER_KIND, type PowerId } from '../../../engine/types';
  import { i18n } from '../../../lib/i18n.svelte';
  import Seg from '../../atoms/Seg.svelte';
  import PowerIcon from '../../PowerIcon.svelte';

  let { id, view = $bindable('effect') }: { id: PowerId; view?: DetailView } = $props();

  const t = $derived(i18n.t);
  const sheet = $derived(t.catalog.sheets[id]);
  const kind = $derived(POWER_KIND[id]);
  const views = $derived(
    (['effect', 'when', 'counters'] as const).map((value) => ({ value, label: t.catalog.tabs[value] })),
  );
</script>

<article class="power panel panel--chalk" aria-labelledby="power-name">
  <header class="power__head">
    <span class="power__icon"><PowerIcon {id} size="lg" /></span>
    <div class="power__title">
      <h2 class="power__name" id="power-name">{i18n.power(id).name}</h2>
      <p class="power__kind power__kind--{kind}"><b>{t.kinds[kind]}.</b> {t.kindHelp[kind]}.</p>
    </div>
  </header>

  <div class="power__views">
    <Seg options={views} value={view} onchange={(v) => (view = v)} label={t.catalog.view} full />
  </div>

  <div class="power__text">
    <section class="power__part" class:on={view === 'effect'}>
      <h3>{t.catalog.what}</h3>
      <p>{sheet.what}</p>
    </section>
    <section class="power__part" class:on={view === 'when'}>
      <h3>{t.catalog.when}</h3>
      <p>{sheet.when}</p>
      <p><b>{t.catalog.lasts}:</b> {sheet.lasts}</p>
    </section>
    <section class="power__part" class:on={view === 'counters'}>
      <h3>{t.catalog.blocks}</h3>
      <p>{sheet.blocks}</p>
      {#if sheet.notCovers}
        <p><b>{t.catalog.notCovers}:</b> {sheet.notCovers}</p>
      {/if}
    </section>
  </div>
</article>

<style>
  .power {
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
    padding: var(--s-12);
  }
  .power__head {
    display: flex;
    align-items: center;
    gap: var(--s-16);
  }
  /* The icon frame is drawn with --px: here one of its pixels is --art, so it grows by whole steps. */
  .power__icon {
    --px: calc(1px * var(--art));
    flex: none;
    display: block;
    /* room for the corner badge and the hard shadow of the frame */
    padding: calc(var(--px) * 6) calc(var(--px) * 6) calc(var(--px) * 3) 0;
  }
  .power__title {
    min-width: 0;
  }
  .power__name {
    margin: 0;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--bone-100);
    text-wrap: balance;
  }
  .power__kind {
    margin: var(--s-4) 0 0;
    color: var(--bone-100);
    text-wrap: pretty;
  }
  .power__kind--ataque b {
    color: var(--red-100);
  }
  .power__kind--defensa b {
    color: var(--blue-300);
  }
  .power__kind--ventaja b {
    color: var(--gold-500);
  }
  .power__views :global(.seg__opt) {
    padding-inline: var(--s-4);
  }
  .power__part {
    display: none;
  }
  .power__part.on {
    display: block;
  }
  .power__part h3 {
    margin: 0 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .power__part p {
    margin: 0;
    text-wrap: pretty;
  }
  .power__part p + p {
    margin-top: var(--s-12);
  }
  .power__part b {
    font-weight: 400;
    color: var(--gold-500);
  }

  /* Short phones: a step down in the text, so the longest view still fits. */
  @media (max-height: 700px) {
    .power {
      gap: var(--s-8);
      padding: var(--s-8);
    }
    .power__text {
      font-size: var(--fs-small);
      line-height: var(--lh-small);
    }
  }

  /* A phone on its side: the head in its own column, the views beside it. */
  @media (orientation: landscape) and (max-height: 560px) {
    .power {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      align-content: start;
      align-items: center;
      column-gap: var(--s-16);
      row-gap: var(--s-4);
      padding-block: var(--s-2);
    }
    .power__views :global(.seg__opt) {
      min-height: 44px;
    }
    .power__part p + p {
      margin-top: var(--s-4);
    }
    .power__head {
      grid-row: 1 / span 2;
      gap: var(--s-8);
    }
    .power__text {
      font-size: var(--fs-small);
      line-height: var(--lh-small);
      align-self: start;
    }
  }

  /* Room to spare: the icon stands in its own column and the three views are all open. */
  @media (min-width: 768px) and (min-height: 600px) {
    .power {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      align-items: center;
      gap: var(--s-32);
      padding: var(--s-32);
    }
    .power__head {
      flex-direction: column;
      text-align: center;
    }
    .power__icon {
      padding-inline: calc(var(--px) * 6);
    }
    .power__views {
      display: none;
    }
    .power__text {
      display: grid;
      gap: var(--s-24);
    }
    .power__part {
      display: block;
    }
  }
</style>
