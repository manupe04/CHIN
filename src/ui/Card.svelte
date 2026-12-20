<script lang="ts">
  import type { Card } from '../engine/types';
  import { app } from '../game/session.svelte';
  import { CARD_H, CARD_W, cardLayout } from './pixel/layout';

  let { card = null, back = false, count = null }: { card?: Card | null; back?: boolean; count?: number | null } =
    $props();

  /** Qué dibujo va en cada lugar. El tamaño del número sale de Personalización; el resto cede lugar. */
  const layout = $derived(cardLayout(card, { numSize: app.settings.look.num, back, count }));
</script>

<!-- El número manda: ocupa el centro de la carta. Todo cae en una grilla de 54 x 75 píxeles. -->
<svg
  class="card"
  viewBox="0 0 {CARD_W} {CARD_H}"
  shape-rendering="crispEdges"
  role="img"
  aria-label={card && !back ? (card.v ? `${card.v} ${card.s}` : 'comodín') : 'carta'}
>
  <use href="#{layout.base}" />
  {#each layout.parts as p, i (i)}
    <use href="#{p.id}" x={p.x} y={p.y} transform={p.flip ? `rotate(180 ${p.x + p.w / 2} ${p.y + p.h / 2})` : undefined} />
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
