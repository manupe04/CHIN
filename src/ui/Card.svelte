<script lang="ts">
  import type { Card } from '../engine/types';

  let { card = null, back = false, count = null }: { card?: Card | null; back?: boolean; count?: number | null } =
    $props();

  // Posición de cada palo según el valor de la carta: [x, y, tamaño].
  const col = (x: number, ys: number[], s: number) => ys.map((y) => [x, y, s]);
  const LAYOUT: Record<number, number[][]> = {
    1: [[90, 125, 92]],
    2: col(90, [84, 166], 60),
    3: col(90, [68, 125, 182], 50),
    4: [...col(62, [86, 164], 52), ...col(118, [86, 164], 52)],
    5: [...col(60, [82, 168], 46), ...col(120, [82, 168], 46), [90, 125, 46]],
    6: [...col(62, [72, 125, 178], 44), ...col(118, [72, 125, 178], 44)],
    7: [...col(62, [72, 125, 178], 40), ...col(118, [72, 125, 178], 40), [90, 98, 38]],
    8: [...col(62, [72, 125, 178], 38), ...col(118, [72, 125, 178], 38), ...col(90, [98, 152], 36)],
    9: [...col(52, [76, 125, 174], 38), ...col(90, [76, 125, 174], 38), ...col(128, [76, 125, 174], 38)],
  };

  function symbol(i: number): string {
    if (!card) return '';
    if (card.s === 'copa') return `#s-copa-${'abc'[i % 3]}`;
    if (card.s === 'basto') return `#s-basto-${'ab'[i % 2]}`;
    return `#s-${card.s}`;
  }
  const pips = $derived(card && card.v >= 1 && card.v <= 9 ? LAYOUT[card.v] : []);
</script>

<svg class="card" viewBox="0 0 180 250" role="img" aria-label={card && !back ? (card.v ? `${card.v} ${card.s}` : 'comodín') : 'carta'}>
  <use href="#s-frame" />
  {#if back || !card}
    <circle cx="90" cy="125" r="30" fill="#2d2a23" stroke="#b9966e" stroke-width="2.4" />
    {#if count !== null}
      <text x="90" y="138" text-anchor="middle" class="num" font-size="38" fill="#cdb087">{count}</text>
    {:else}
      <use href="#s-oro" x="72" y="107" width="36" height="36" opacity="0.75" />
    {/if}
  {:else if card.v === 0}
    <use href="#s-comodin" x="38" y="73" width="104" height="104" />
    <use href="#s-comodin" x="14" y="14" width="26" height="26" />
    <use href="#s-comodin" x="140" y="210" width="26" height="26" />
  {:else}
    <text x="15" y="45" class="num" font-size={card.v > 9 ? 31 : 36}>{card.v}</text>
    <text x="165" y="237" text-anchor="end" class="num" font-size={card.v > 9 ? 31 : 36}>{card.v}</text>
    {#each pips as [x, y, s], i}
      <use href={symbol(i)} x={x - s / 2} y={y - s / 2} width={s} height={s} />
    {/each}
    {#if card.v >= 10}
      <use href={symbol(0)} x="50" y="96" width="80" height="80" />
      {#if card.v === 10}
        <polygon points="90,64 152,136 90,208 28,136" fill="none" stroke="#d9a441" stroke-width="2.4" />
      {:else if card.v === 11}
        <path d="M46 176A52 52 0 1 1 134 176" fill="none" stroke="#d9a441" stroke-width="6" stroke-linecap="round" />
        <path d="M46 176A52 52 0 1 1 134 176" fill="none" stroke="#2d2a23" stroke-width="1.6" stroke-dasharray="1 12" stroke-linecap="round" />
      {:else}
        <use href="#s-corona" x="55" y="54" width="70" height="35" />
        <path d="M50 186H130" stroke="#d9a441" stroke-width="2.4" />
      {/if}
    {/if}
  {/if}
</svg>

<style>
  .card {
    display: block;
    width: 100%;
    height: 100%;
    filter: drop-shadow(0 calc(var(--u) * 0.4) calc(var(--u) * 0.6) rgba(0, 0, 0, 0.45));
  }
  .num {
    font-family: var(--display);
    fill: #dba948;
  }
</style>
