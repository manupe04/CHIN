<!--
  PowerDetail: the chalkboard of one power up. The icon, the name and whom it affects, then what it does, when to
  use it, how long it lasts and what stops it. All of it is on the board at once: where the board is wide the head
  stands in its own column, and where it is short (a phone: smaller icon and type) only the board scrolls, with an
  arrow at its bottom edge while there is more.

  Props
    id   the power up.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { POWER_KIND, type PowerId } from '../../../engine/types';
  import { i18n } from '../../../lib/i18n.svelte';
  import PowerIcon from '../../PowerIcon.svelte';
  import MoreBelow from './MoreBelow.svelte';

  let { id }: { id: PowerId } = $props();

  const phone = new MediaQuery('(max-height: 560px)');
  const t = $derived(i18n.t);
  const sheet = $derived(t.catalog.sheets[id]);
  const kind = $derived(POWER_KIND[id]);

  let board = $state<HTMLElement>();

  /** Another power up starts at the top of its board. */
  $effect(() => {
    id;
    board?.scrollTo(0, 0);
  });
</script>

<div class="power-box">
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (the board scrolls when it is short: the keyboard must reach it) -->
  <article class="power panel panel--chalk" aria-labelledby="power-name" tabindex="0" data-scroll bind:this={board}>
    <div class="power__scroll">
      <div class="power__sheet">
        <header class="power__head">
          <span class="power__icon"><PowerIcon {id} size={phone.current ? 'sm' : 'lg'} /></span>
          <div class="power__title">
            <h2 class="power__name" id="power-name">{i18n.power(id).name}</h2>
            <p class="power__kind power__kind--{kind}"><b>{t.kinds[kind]}.</b> {t.kindHelp[kind]}.</p>
          </div>
        </header>

        <div class="power__text">
          <section>
            <h3>{t.catalog.what}</h3>
            <p>{sheet.what}</p>
          </section>
          <section>
            <h3>{t.catalog.when}</h3>
            <p>{sheet.when}</p>
            <p><b>{t.catalog.lasts}:</b> {sheet.lasts}</p>
          </section>
          <section>
            <h3>{t.catalog.blocks}</h3>
            <p>{sheet.blocks}</p>
            {#if sheet.notCovers}
              <p><b>{t.catalog.notCovers}:</b> {sheet.notCovers}</p>
            {/if}
          </section>
        </div>
      </div>
      <MoreBelow />
    </div>
  </article>
</div>

<style>
  /* The board takes the box it is given; its own width decides between one column and two. */
  .power-box {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .power {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--slate-900);
    padding: var(--s-12) var(--s-16);
    --more-bg: var(--slate-800);
    --more-ink: var(--gold-500);
    background: var(--slate-800);
  }
  .power:focus-visible {
    outline: var(--s-2) solid var(--c-focus);
    outline-offset: var(--s-4);
  }
  /* Centred while it fits; from the top once it has to scroll. */
  .power__scroll {
    margin-block: auto;
  }
  .power__sheet {
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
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
  .power__text {
    display: grid;
    gap: var(--s-12);
  }
  h3 {
    margin: 0 0 var(--s-2);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .power__text p {
    margin: 0;
    text-wrap: pretty;
  }
  .power__text p + p {
    margin-top: var(--s-6);
  }
  .power__text b {
    font-weight: 400;
    color: var(--gold-500);
  }

  /* A phone: a step down in the text and a tighter head, so more of it shows above the edge. */
  @media (max-height: 560px) {
    .power {
      padding: var(--s-6) var(--s-8) var(--s-8);
    }
    .power__sheet,
    .power__text {
      gap: var(--s-8);
    }
    .power__head {
      gap: var(--s-8);
    }
    .power__icon {
      padding: calc(var(--px) * 6) calc(var(--px) * 6) calc(var(--px) * 3) 0;
    }
    .power__name {
      font-size: var(--fs-h2);
      line-height: var(--lh-h2);
    }
    .power__kind {
      margin-top: var(--s-2);
      font-size: var(--fs-small);
      line-height: 1.15;
    }
    h3 {
      font-size: var(--fs-body);
    }
    .power__text {
      font-size: var(--fs-small);
      line-height: var(--lh-small);
    }
  }

  /* A wide board: the head in its own column, the text beside it. */
  @container (min-width: 36rem) {
    .power {
      padding: var(--s-16) var(--s-32);
    }
    .power__sheet {
      display: grid;
      grid-template-columns: 12rem minmax(0, 1fr);
      align-items: center;
      gap: var(--s-32);
    }
    .power__head {
      flex-direction: column;
      text-align: center;
    }
    .power__icon {
      padding-inline: calc(var(--px) * 6);
    }
    .power__text {
      gap: var(--s-24);
    }
  }

  /* A laptop or larger: bigger reading size. */
  @media (min-width: 1200px) and (min-height: 700px) {
    .power__text {
      font-size: var(--fs-lead);
      line-height: var(--lh-lead);
    }
  }
</style>
