<script lang="ts">
  import type { Card } from '../engine/types';
  import { app } from '../game/session.svelte';
  import { CARD_H, CARD_W, cardLayout, placementTransform } from './pixel/layout';

  let { card = null, back = false, count = null }: { card?: Card | null; back?: boolean; count?: number | null } =
    $props();

  /** Qué dibujo va en cada lugar de la carta. */
  const layout = $derived(cardLayout(card, { back, count, backColour: app.settings.back }));
</script>

<!-- Baraja española tradicional en pixel art: todo cae en una grilla de 72 x 100 píxeles. -->
<svg
  class="card"
  viewBox="0 0 {CARD_W} {CARD_H}"
  shape-rendering="crispEdges"
  role="img"
  aria-label={card && !back ? (card.v ? `${card.v} ${card.s}` : 'comodín') : 'carta'}
>
  <use href="#{layout.base}" />
  {#each layout.parts as p, i (i)}
    <use href="#{p.id}" transform={placementTransform(p)} />
  {/each}
</svg>

<style>
  .card {
    display: block;
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
  }
</style>
