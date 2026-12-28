<!--
  La Vuelta: the map of the Regiones on the wall and the chalkboard of the chosen one, with its Tabla and the next
  Partida. The board says what there is to do: play the next round, play the Final, start the Torneo again, or wait
  for the Región to open. The Tabla scrolls inside the board, starting at the person's row.

  Props
    region    the Región whose board is showing. Bindable.
    onplay    play the next Partida of that Región.
    onback    back to Home.
-->
<script lang="ts">
  import { app } from '../../game/session.svelte';
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { sfx } from '../../lib/sound';
  import { REGIONS, type RegionId } from '../../torneo/regions';
  import Avatar from '../Avatar.svelte';
  import Btn from '../Btn.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import Shell from '../scene/Shell.svelte';
  import Map from '../vuelta/Map.svelte';

  let {
    region = $bindable(),
    onplay,
    onback,
  }: { region: RegionId; onplay: () => void; onback: () => void } = $props();

  const t = $derived(i18n.t.vuelta);
  const uid = $props.id();

  const at = $derived(REGIONS.findIndex((r) => r.id === region));
  const open = $derived(vuelta.isOpen(region));
  const play = $derived(vuelta.play(region));
  const stage = $derived(open ? vuelta.stage(region) : null);
  const next = $derived(vuelta.next(region));
  const rows = $derived(open ? vuelta.table(region) : []);
  const played = $derived(open ? vuelta.torneo(region).played.length : 0);
  /** The Región is ready but the one before it is still to be won. */
  const waiting = $derived(!open && !!play);

  function pick(id: RegionId) {
    if (id === region) return;
    sfx('click');
    region = id;
  }
  const turn = (by: number) => pick(REGIONS[(at + by + REGIONS.length) % REGIONS.length].id);

  /** The person's row, brought into view whenever the Tabla changes. */
  let list: HTMLElement | undefined = $state();
  $effect(() => {
    void rows;
    const me = list?.querySelector<HTMLElement>('[data-me]');
    if (list && me) list.scrollTop = me.offsetTop - (list.clientHeight - me.offsetHeight) / 2;
  });
</script>

<Shell label={t.name} title={t.name} width="wide" {onback}>
  <div class="vt">
    <div class="vt__map"><Map chosen={region} onpick={pick} /></div>

    <section class="vt__board" aria-labelledby="{uid}-name">
      <header class="vt__head">
        <button type="button" class="vt__arrow" aria-label={t.prevRegion} onclick={() => turn(-1)}><Icon name="i-chevron" /></button>
        <h2 class="vt__name" id="{uid}-name" aria-live="polite">{t.regions[region]}</h2>
        <button type="button" class="vt__arrow vt__arrow--next" aria-label={t.nextRegion} onclick={() => turn(1)}>
          <Icon name="i-chevron" />
        </button>
        {#if play && open}
          <span class="vt__champion" class:vt__champion--beaten={vuelta.isWon(region)}>
            <span>{t.final}</span>
            <Portrait recipe={play.champion.avatar} title={`${t.champion}: ${play.champion.name}`} size="sm" />
          </span>
        {/if}
      </header>

      {#if open && play}
        <p class="vt__round" id="{uid}-round">
          {stage === 'table' ? `${t.table} · ${t.round(played + 1, play.table.length)}` : t.ended}
        </p>
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <div class="vt__list" bind:this={list} tabindex="0" role="region" aria-labelledby="{uid}-round">
          <table>
            <thead class="sr-only">
              <tr><th scope="col">{t.place}</th><th scope="col">{t.player}</th><th scope="col">{t.points}</th></tr>
            </thead>
            <tbody>
              {#each rows as row, i (row.rival)}
                {@const rival = row.rival === null ? null : play.table[row.rival]}
                <tr class:vt__me={!rival} data-me={rival ? undefined : ''}>
                  <td class="vt__place">{i + 1}</td>
                  <th scope="row">
                    <span class="vt__who">
                      <Avatar recipe={rival?.avatar ?? app.settings.avatar} photo={rival ? null : app.photo} scale={1} />
                      <span>{rival?.name ?? app.name}</span>
                    </span>
                  </th>
                  <td class="vt__points">{row.points}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        <div class="vt__next">
          {#if next}
            <Portrait recipe={next.rival.avatar} size="lg" class="vt__rival" />
            <Btn variant="primary" block onclick={onplay}>
              {next.round ? t.playVs(i18n.rival(next.rival.id).short) : t.playFinal}
            </Btn>
          {:else}
            <p>
              {#if stage === 'won'}<strong>{t.won}</strong> {t.wonNote(i18n.rival(play.champion.id).short)}
              {:else}{t.missed(vuelta.place(region))}{/if}
            </p>
            <Btn variant={stage === 'won' ? 'secondary' : 'primary'} block onclick={() => vuelta.start(region)}>{t.again}</Btn>
          {/if}
        </div>
      {:else}
        <div class="vt__closed">
          <p><strong>{waiting ? t.closed : t.soon}</strong></p>
          <p>{waiting ? t.closedNote(t.regions[REGIONS[at - 1].id]) : t.soonNote}</p>
        </div>
      {/if}
    </section>
  </div>
</Shell>

<style>
  .vt {
    --map: 2;
    --rows: 8;
    flex: 1;
    display: grid;
    grid-template-columns: auto minmax(0, 27rem);
    justify-content: center;
    align-items: center;
    gap: var(--s-48);
    /* the cord of the map hangs from the row of the title */
    margin-top: calc(var(--s-16) * -1);
  }

  /* The chalkboard, as in the preparation. */
  .vt__board {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    padding: var(--s-16) var(--s-24) var(--s-24);
    color: var(--chalk);
    background-color: var(--slate-800);
    border: 3px solid var(--c-frame);
    box-shadow:
      var(--pix-outline),
      inset 0 0 0 1px var(--ink-0),
      4px 4px 0 0 var(--c-shadow);
  }
  .vt__head {
    display: flex;
    align-items: center;
    gap: var(--s-8);
  }
  .vt__name {
    margin: 0;
    min-width: 0;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--gold-500);
  }
  .vt__arrow {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    background-color: var(--teal-700);
    box-shadow:
      var(--pix-outline),
      inset 0 2px 0 0 var(--teal-500);
  }
  .vt__arrow:active {
    background-color: var(--teal-800);
  }
  .vt__arrow:not(.vt__arrow--next) :global(svg) {
    transform: scaleX(-1);
  }
  @media (hover: hover) {
    .vt__arrow:hover {
      background-color: var(--teal-600);
    }
  }
  .vt__champion {
    margin-inline-start: auto;
    display: flex;
    align-items: center;
    gap: var(--s-8);
    font: 400 var(--fs-body) / 1 var(--font-display);
    color: var(--chalk-dim);
  }
  .vt__champion--beaten {
    color: var(--gold-500);
  }
  .vt__round {
    margin: var(--s-8) 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
  }

  .vt__list {
    --row: 34px;
    position: relative;
    flex: 0 1 auto;
    min-height: 0;
    max-height: calc(var(--rows) * var(--row) + 2px);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-body);
  }
  tbody tr {
    height: var(--row);
  }
  td,
  th {
    padding: 0 var(--s-8);
    font-weight: 400;
    line-height: 1;
    text-align: start;
  }
  .vt__place {
    width: 1ch;
    color: var(--chalk-dim);
  }
  .vt__points {
    text-align: end;
  }
  .vt__who {
    display: flex;
    align-items: center;
    gap: var(--s-12);
  }
  .vt__me {
    background-color: var(--gold-500);
    color: var(--ink-0);
  }
  .vt__me .vt__place {
    color: inherit;
  }

  .vt__next {
    display: flex;
    align-items: center;
    gap: var(--s-16);
    margin-top: var(--s-16);
  }
  .vt__next p {
    flex: 1 1 0;
    margin: 0;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    text-wrap: pretty;
  }
  .vt__next :global(.btn) {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
  }
  .vt strong {
    font-weight: 400;
    color: var(--gold-100);
  }
  .vt__closed {
    padding-block: var(--s-24);
  }
  .vt__closed p {
    margin: 0;
    text-wrap: pretty;
  }
  .vt__closed strong {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
  }

  /* A big screen. */
  @media (min-width: 1200px) and (min-height: 860px) {
    .vt {
      --map: 3;
      --fs-body: 1.5rem;
      --fs-h2: 1.75rem;
      grid-template-columns: auto minmax(0, 32rem);
    }
    .vt__list {
      --row: 44px;
    }
  }
  /* A small window: the map gives way before the Tabla does. */
  @media (max-height: 639px) {
    .vt {
      --rows: 5;
    }
  }
  /* A phone lying down. */
  @media (max-height: 560px) {
    .vt {
      --map: 1;
      gap: var(--s-24);
      grid-template-columns: auto minmax(0, 26rem);
      margin-block: calc(var(--s-6) * -1) calc(var(--s-8) * -1);
    }
    .vt__board {
      padding: var(--s-4) var(--s-12) var(--s-8);
    }
    .vt__list {
      --row: 32px;
      --rows: 3;
    }
    .vt__round {
      margin: var(--s-4) 0;
      line-height: 1;
    }
    .vt__next {
      margin-top: var(--s-8);
      gap: var(--s-12);
    }
    .vt__next p {
      flex-grow: 1.3;
    }
    .vt__next :global(.vt__rival) {
      --av: 32;
    }
  }
  @media (min-height: 400px) and (max-height: 560px) {
    .vt__list {
      --rows: 4;
    }
    .vt__next :global(.vt__rival) {
      --av: 64;
    }
  }
</style>
