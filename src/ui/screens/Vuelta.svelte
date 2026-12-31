<!--
  La Vuelta: choose the Región. The map hangs at one side and the seven Regiones are written at the other, each with how
  it is going; both open the same Tabla (Torneo.svelte). A closed Región says what opens it and does nothing.

  Props
    onpick    a Región that can be played was chosen.
    onback    back to Home.
-->
<script lang="ts">
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { sfx } from '../../lib/sound';
  import { REGIONS, type RegionId } from '../../torneo/regions';
  import Btn from '../Btn.svelte';
  import Shell from '../scene/Shell.svelte';
  import Map from '../vuelta/Map.svelte';

  let { onpick, onback }: { onpick: (region: RegionId) => void; onback: () => void } = $props();

  const t = $derived(i18n.t.vuelta);

  /** How the Región is going, or what it takes to open it. */
  function state(id: RegionId): string {
    const play = vuelta.play(id);
    if (!vuelta.isOpen(id)) return t.closedNote(t.regions[REGIONS[REGIONS.findIndex((r) => r.id === id) - 1].id]);
    const match = vuelta.next(id);
    if (match) return match.round ? t.round(match.round, play.table.length) : t.final;
    return vuelta.isWon(id) ? t.won : t.ended;
  }
</script>

<Shell label={t.name} title={t.name} width="wide" {onback}>
  <div class="vt">
    <Map
      chosen={vuelta.current}
      onpick={(id) => {
        sfx('click');
        onpick(id);
      }}
    />
    <ul class="vt__list" aria-label={t.choose}>
      {#each REGIONS as { id } (id)}
        <li data-region={id}>
          <Btn variant={id === vuelta.current ? 'primary' : 'secondary'} block disabled={!vuelta.isOpen(id)} onclick={() => onpick(id)}>
            <span class="vt__region"><span>{t.regions[id]}</span><small>{state(id)}</small></span>
          </Btn>
        </li>
      {/each}
    </ul>
  </div>
</Shell>

<style>
  .vt {
    --map-h: min(480px, 100dvh - 120px);
    flex: 1;
    display: grid;
    grid-template-columns: auto minmax(0, 36rem);
    justify-content: center;
    align-items: center;
    gap: var(--s-48);
  }
  .vt__list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: minmax(0, 1fr);
    gap: var(--s-16);
    max-height: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .vt__list li {
    display: flex;
    min-width: 0;
  }
  /* The seventh closes the list, as wide as the two columns. */
  .vt__list li:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
  .vt__list :global(.btn) {
    min-height: clamp(4rem, 14dvh, 7rem);
    padding-inline: var(--s-12);
    font-size: var(--fs-h1);
  }
  .vt__region {
    display: grid;
    gap: var(--s-4);
    min-width: 0;
  }
  .vt__region small {
    font: 400 var(--fs-body) / 1.1 var(--font-text);
  }

  /* A big screen. */
  @media (min-width: 1200px) and (min-height: 860px) {
    .vt {
      --map-h: 720px;
      --fs-body: 1.5rem;
    }
    .vt__list :global(.btn) {
      min-height: 10rem;
    }
  }
  /* A phone lying down: the map and the list take all the height there is under the title. */
  @media (max-height: 560px) {
    .vt {
      --map-h: calc(100dvh - 84px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
      grid-template-columns: auto minmax(0, 34rem);
      gap: var(--s-24);
    }
    .vt__list {
      align-self: stretch;
      gap: var(--s-8) var(--s-12);
    }
    .vt__list :global(.btn) {
      min-height: 44px;
      font-size: 1.625rem;
    }
    .vt__region {
      gap: 0;
    }
  }
  /* The shortest phones: four rows with their two lines. */
  @media (max-height: 319px) {
    .vt__list {
      row-gap: var(--s-4);
    }
    .vt__list :global(.btn) {
      font-size: var(--fs-h2);
    }
  }
</style>
