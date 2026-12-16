<script lang="ts">
  import type { Card } from '../engine/types';
  import { app } from '../game/session.svelte';
  import { NUM_SCALE } from '../lib/look';

  let { card = null, back = false, count = null }: { card?: Card | null; back?: boolean; count?: number | null } =
    $props();

  /** El dibujo del palo. Copas y bastos tienen variantes de color; la carta usa una fija según su valor. */
  const emblem = $derived.by(() => {
    if (!card) return '';
    if (card.s === 'copa') return `#s-copa-${'abc'[card.v % 3]}`;
    if (card.s === 'basto') return `#s-basto-${'ab'[card.v % 2]}`;
    return `#s-${card.s}`;
  });
  const figure = $derived(card ? card.v >= 10 : false);
  /** El número crece según lo elegido en Personalización; el palo cede lugar para que no se toquen. */
  const k = $derived(NUM_SCALE[app.settings.look.num]);
  const size = $derived((figure ? 122 : 146) * k);
  const emblemSize = $derived(54 - (k - 1) * 110);
</script>

<!-- El número manda: ocupa el centro de la carta. El palo acompaña abajo, como emblema. -->
<svg class="card" viewBox="0 0 180 250" role="img" aria-label={card && !back ? (card.v ? `${card.v} ${card.s}` : 'comodín') : 'carta'}>
  <use href="#s-frame" />
  {#if back || !card}
    <use href="#s-back" />
    {#if count !== null}
      <text x="90" y="141" text-anchor="middle" class="num" font-size="46" fill="#f3d88c">{count}</text>
    {:else}
      <use href="#s-oro" x="70" y="105" width="40" height="40" opacity="0.8" />
    {/if}
  {:else if card.v === 0}
    <use href="#s-comodin" x="26" y="50" width="128" height="128" />
    <path d="M58 206H122" stroke="#d9a441" stroke-width="2.4" stroke-linecap="round" />
    <path d="M90 198L98 206L90 214L82 206Z" fill="#f3d88c" />
  {:else}
    <text x="90" y={(figure ? 152 : 154) + (k - 1) * 62} text-anchor="middle" class="num" font-size={size} fill="url(#g-num)"
      >{card.v}</text
    >
    <use href={emblem} x={90 - emblemSize / 2} y={221 - emblemSize} width={emblemSize} height={emblemSize} />
    {#if figure}
      <!-- Sota, caballo y rey: filetes a los lados del palo y una marca arriba. -->
      <path d="M30 194H56M124 194H150" stroke="#d9a441" stroke-width="2.4" stroke-linecap="round" />
      {#if card.v === 12}
        <use href="#s-corona" x="68" y="30" width="44" height="22" />
      {:else if card.v === 11}
        <path d="M80 34L87 41L80 48L73 41ZM100 34L107 41L100 48L93 41Z" fill="#d9a441" stroke="#f3d88c" stroke-width="1.2" />
      {:else}
        <path d="M90 33L98 41L90 49L82 41Z" fill="#d9a441" stroke="#f3d88c" stroke-width="1.2" />
      {/if}
    {/if}
  {/if}
</svg>

<style>
  .card {
    display: block;
    width: 100%;
    height: 100%;
  }
  .num {
    font-family: var(--num);
    font-weight: 700;
    letter-spacing: -0.04em;
  }
</style>
