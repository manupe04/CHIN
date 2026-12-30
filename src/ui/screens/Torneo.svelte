<!--
  Torneo: the Tabla of a Región at one side and what comes next at the other: the next Partida, the Final, or the
  Torneo again. The eight Jugadores fit without scrolling from 360 px of height up; under that the Tabla scrolls,
  starting at the person's row.

  Props
    region    the Región.
    onplay    play the next Partida.
    onback    back to the Regiones.
-->
<script lang="ts">
  import { app } from '../../game/session.svelte';
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import type { RegionId } from '../../torneo/regions';
  import Avatar from '../Avatar.svelte';
  import Btn from '../Btn.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import Stars from '../atoms/Stars.svelte';
  import Shell from '../scene/Shell.svelte';

  let { region, onplay, onback }: { region: RegionId; onplay: () => void; onback: () => void } = $props();

  const t = $derived(i18n.t.vuelta);
  const copy = $derived(i18n.t.match);

  const play = $derived(vuelta.play(region)!);
  const stage = $derived(vuelta.stage(region));
  const next = $derived(vuelta.next(region));
  const rows = $derived(vuelta.table(region));
  const heading = $derived(next ? (next.round ? t.round(next.round, play.table.length) : t.final) : stage === 'won' ? t.won : t.ended);

  /** The person's row, brought into view whenever the Tabla changes. */
  let list: HTMLElement | undefined = $state();
  $effect(() => {
    void rows;
    const me = list?.querySelector<HTMLElement>('[data-me]');
    if (list && me) list.scrollTop = me.offsetTop - (list.clientHeight - me.offsetHeight) / 2;
  });
</script>

<Shell label={t.regions[region]} title={t.regions[region]} tone="gold" width="wide" {onback}>
  <div class="to">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="to__table" bind:this={list} tabindex="0" role="region" aria-label={t.table}>
      <table>
        <thead class="sr-only">
          <tr><th scope="col">{t.place}</th><th scope="col">{t.player}</th><th scope="col">{t.points}</th></tr>
        </thead>
        <tbody>
          {#each rows as row, i (row.rival)}
            {@const rival = row.rival === null ? null : play.table[row.rival]}
            <tr class:to__me={!rival} data-me={rival ? undefined : ''}>
              <td class="to__place">{i + 1}</td>
              <th scope="row">
                <span class="to__who">
                  <Avatar recipe={rival?.avatar ?? app.settings.avatar} photo={rival ? null : app.photo} scale={1} />
                  <span>{rival?.name ?? app.name}</span>
                </span>
              </th>
              <td class="to__points">{t.pts(row.points)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <section class="to__next" aria-labelledby="to-next">
      <h2 id="to-next" class:to__won={stage === 'won'}>{heading}</h2>
      {#if next}
        <div class="to__rival">
          <Portrait recipe={next.rival.avatar} size="hero" class="to__face" />
          <div>
            <p class="to__name">{next.rival.name}</p>
            <p class="to__nick">“{next.rival.nick}”</p>
            <Stars value={next.rival.stars} label="{copy.levelWord} {copy.outOf(next.rival.stars.toLocaleString(i18n.lang), 5)}" />
          </div>
        </div>
        <Btn variant="primary" size="lg" block onclick={onplay}>
          {next.round ? t.playVs(i18n.rival(next.rival.id).short) : t.playFinal}
        </Btn>
      {:else}
        <p>{stage === 'won' ? t.wonNote(i18n.rival(play.champion.id).short) : t.missed(vuelta.place(region))}</p>
        <Btn variant={stage === 'won' ? 'secondary' : 'primary'} size="lg" block onclick={() => vuelta.start(region)}>{t.again}</Btn>
      {/if}
      {#if stage !== 'final'}
        <p class="to__champion">
          <Portrait recipe={play.champion.avatar} size="sm" />
          <span>{t.champion}: {play.champion.name}</span>
        </p>
      {/if}
    </section>
  </div>
</Shell>

<style>
  .to {
    --row: 48px;
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 32rem) minmax(0, 24rem);
    justify-content: center;
    align-items: center;
    gap: var(--s-48);
  }

  /* The chalkboard, as in the preparation. */
  .to__table {
    box-sizing: border-box;
    position: relative;
    max-height: 100%;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
    color: var(--chalk);
    background-color: var(--slate-800);
    border: 3px solid var(--c-frame);
    box-shadow:
      var(--pix-outline),
      4px 4px 0 0 var(--c-shadow);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-lead);
  }
  tbody tr {
    height: var(--row);
  }
  td,
  th {
    padding: 0 var(--s-12);
    font-weight: 400;
    line-height: 1;
    text-align: start;
  }
  .to__place {
    width: 1ch;
    color: var(--chalk-dim);
  }
  .to__points {
    text-align: end;
    white-space: nowrap;
  }
  .to__who {
    display: flex;
    align-items: center;
    gap: var(--s-12);
  }
  .to__me {
    background-color: var(--gold-500);
    color: var(--ink-0);
  }
  .to__me .to__place {
    color: inherit;
  }

  .to__next {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    min-width: 0;
  }
  .to__next h2,
  .to__next p {
    margin: 0;
    text-wrap: pretty;
  }
  .to__next h2 {
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
  }
  .to__next .to__won {
    color: var(--gold-500);
  }
  .to__rival {
    display: flex;
    align-items: center;
    gap: var(--s-16);
  }
  .to__rival > div {
    min-width: 0;
  }
  .to__rival > div > :global(.rival__stars) {
    height: auto;
    margin: var(--s-8) 0 0;
  }
  .to__name {
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--c-text-strong);
  }
  .to__nick {
    color: var(--gold-100);
  }
  .to__next :global(.btn) {
    padding-inline: var(--s-12);
  }
  .to__champion {
    display: flex;
    align-items: center;
    gap: var(--s-12);
  }

  /* A big screen. */
  @media (min-width: 1200px) and (min-height: 860px) {
    .to {
      --row: 72px;
      --fs-lead: 2rem;
      --fs-body: 1.5rem;
      grid-template-columns: minmax(0, 36rem) minmax(0, 25rem);
    }
    /* the portraits at twice their size */
    .to__who {
      --px: 2px;
    }
    .to__next :global(.to__face) {
      --av: 192;
    }
  }
  /* A phone lying down: the eight rows share the height there is under the title. */
  @media (max-height: 560px) {
    .to {
      --row: clamp(33px, round(down, (100dvh - 84px - env(safe-area-inset-bottom, 0px)) / 8, 1px), 44px);
      grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
      gap: var(--s-24);
    }
    .to__table {
      max-height: calc(100dvh - 82px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
    }
    .to__next {
      gap: var(--s-8);
    }
    .to__next h2 {
      font-size: var(--fs-h2);
      line-height: 1;
    }
    .to__next :global(.to__face) {
      --av: 96;
    }
    .to__rival {
      gap: var(--s-12);
    }
  }
  /* The shortest phones, and those whose browser keeps its bar: the portrait gives way. */
  @media (max-height: 339px) {
    .to__next :global(.to__face) {
      --av: 64;
    }
  }
</style>
