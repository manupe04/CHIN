<!--
  Map: Argentina on a school wall sheet, the way into the Regiones of La Vuelta. A Región that can be played has its
  colour and the others are in shadow; the chosen one has a gold outline. Tapping a Región that is open chooses it. The
  keyboard and screen readers use the list beside it (Vuelta.svelte), which has the same Regiones.

  The art is design/pixel/sources/map/la-vuelta-map.pxo, 240 px tall; `npm run mapa` exports it. The parent sets its
  height with --map-h: a multiple of 240 where there is room, and what is left on a phone, where screens are dense.

  Props
    chosen   the Región with the outline.
    onpick   a Región that can be played was tapped.
-->
<script lang="ts">
  import art from '../../assets/pixel/map/regions.json';
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { REGIONS, type RegionId } from '../../torneo/regions';

  let { chosen, onpick }: { chosen: RegionId; onpick: (id: RegionId) => void } = $props();

  const found = import.meta.glob('../../assets/pixel/map/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
  const src = (name: string) => found[`../../assets/pixel/map/${name}.png`];
  const t = $derived(i18n.t.vuelta);
</script>

<div class="map" style:--w={art.w} style:--h={art.h} role="img" aria-label={t.map(t.regions[chosen])}>
  <img src={src('base')} alt="" />
  {#each REGIONS as { id } (id)}<img src={src(`${id}-${vuelta.isOpen(id) ? 'open' : 'closed'}`)} alt="" />{/each}
  <img src={src(`${chosen}-chosen`)} alt="" />
  <svg viewBox="0 0 {art.w} {art.h}" aria-hidden="true">
    {#each REGIONS as { id } (id)}
      {#if vuelta.isOpen(id)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <path d={art.shapes[id]} onclick={() => onpick(id)} />
      {/if}
    {/each}
  </svg>
</div>

<style>
  .map {
    position: relative;
    flex: none;
    height: var(--map-h, 240px);
    aspect-ratio: var(--w) / var(--h);
  }
  img,
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
  }
  path {
    fill: transparent;
    /* a few pixels more to tap */
    stroke: transparent;
    stroke-width: 4;
    cursor: pointer;
  }
</style>
