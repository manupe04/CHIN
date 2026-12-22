<script lang="ts" module>
  import { POWER_KIND, type PowerId, type PowerKind } from '../engine/types';
  import { KIND_COLORS } from './icons';

  /** Ready to use, chosen and waiting to be confirmed, already used, or just back after a Chin. */
  export type PowerState = 'ready' | 'armed' | 'spent' | 'recovered';

  const INK = '#1a100c';
  const GOLD = '#f6c83a';
  const GOLD_LIGHT = '#fff1a8';
  const SLATE = '#15221c';
  const SPENT_FRAME = '#57301a';

  /** Side of the art area for each frame size, in art pixels. The frame adds 6 on every side. */
  const ART_SIDE = { sm: 32, md: 48, lg: 64 } as const;

  /** A run of `w` whole pixels starting at (x, y), in the same path notation the pixel art uses. */
  const run = (x: number, y: number, w: number) => `M${x} ${y}h${w}v1h-${w}z`;

  /**
   * The mark along the bottom of the art area, 3 pixels tall, that tells the kind without colour:
   * spikes for Ataque, a solid bar for Defensa, studs for Ventaja. The pattern repeats every 6 pixels
   * and is cut where the art area ends.
   */
  function kindMark(kind: PowerKind, x0: number, y0: number, width: number): string {
    if (kind === 'defensa') return run(x0, y0, width) + run(x0, y0 + 1, width) + run(x0, y0 + 2, width);
    const rows: [number, number][][] =
      kind === 'ataque'
        ? [[[2, 2]], [[1, 4]], [[0, 6]]]
        : [[], [[2, 2]], [[2, 2]]];
    let d = '';
    rows.forEach((spans, row) => {
      for (let tile = 0; tile < width; tile += 6)
        for (const [from, len] of spans) {
          const w = Math.min(len, width - tile - from);
          if (w > 0) d += run(x0 + tile + from, y0 + row, w);
        }
    });
    return d;
  }

  /** Every other pixel of the art area, as a 1 pixel checker: what switches a spent icon half off. */
  function checker(x0: number, y0: number, side: number): string {
    let d = '';
    for (let y = 0; y < side; y++) for (let x = (y + 1) % 2; x < side; x += 2) d += run(x0 + x, y0 + y, 1);
    return d;
  }
</script>

<script lang="ts">
  /**
   * A power up icon in its frame. The frame colour, the bottom mark and the corner badge say the kind.
   * Without `size` it fills its container (the 32 pixel layout, scaled as a whole); with `size` it takes
   * the exact size of that frame at the page density: sm 44, md 60, lg 76 art pixels.
   * `still` is kept for callers of the previous icon, which moved on its own: this one never does.
   */
  let {
    id,
    still = false,
    status = 'ready',
    size,
  }: { id: PowerId; still?: boolean; status?: PowerState; size?: keyof typeof ART_SIDE } = $props();

  const kind = $derived(POWER_KIND[id]);
  const art = $derived(ART_SIDE[size ?? 'sm']);
  /** Side of the whole frame. */
  const side = $derived(art + 12);
  const armed = $derived(status === 'armed');
  const spent = $derived(status === 'spent');
  /** Armed rises 4 pixels, spent sinks 2. */
  const lift = $derived(armed ? -4 : spent ? 2 : 0);
  const mid = $derived(side / 2);
</script>

<svg
  class="pu"
  class:fixed={size !== undefined}
  style:--side={side}
  viewBox="0 0 {side} {side}"
  shape-rendering="crispEdges"
  aria-hidden="true"
  data-id={id}
  data-kind={kind}
  data-state={status}
  data-still={still || undefined}
>
  <g transform="translate(0 {lift})">
    <!-- Hard shadow, down and to the right; a spent icon lies flat and has none. -->
    {#if !spent}<rect x="3" y={armed ? 7 : 3} width={side} height={side} fill={INK} />{/if}
    <!-- Armed: gold ring around the frame. -->
    {#if armed}<rect x="-3" y="-3" width={side + 6} height={side + 6} fill={GOLD} />{/if}
    <!-- Outline one pixel outside the frame, corners left open. -->
    <path fill={INK} d="{run(0, -1, side)}{run(0, side, side)}M-1 0h1v{side}h-1zM{side} 0h1v{side}h-1z" />
    <rect width={side} height={side} fill={spent ? SPENT_FRAME : KIND_COLORS[kind]} />
    {#if spent}
      <rect width={side} height="2" fill="#000" fill-opacity="0.5" />
    {:else}
      <rect width={side} height="1" fill="#fff" fill-opacity="0.35" />
      <rect y={side - 2} width={side} height="2" fill="#000" fill-opacity="0.4" />
    {/if}
    <!-- Art area: slate well with its own outline. -->
    <rect x="5" y="5" width={art + 2} height={art + 2} fill={INK} />
    <rect x="6" y="6" width={art} height={art} fill={SLATE} />
    {#if size === 'md'}
      <!-- The icon keeps its 1:1 size and stands on a shelf, instead of being stretched to 1.5x. -->
      <use href="#p-stage" x="6" y="6" width="48" height="48" />
      <use href="#p-{id}" x="14" y="12" width="32" height="32" />
    {:else}
      <use href="#p-{id}" x="6" y="6" width={art} height={art} />
    {/if}
    {#if spent}<path fill={INK} d={checker(6, 6, art)} />{/if}
    <path fill={INK} d={kindMark(kind, 6, side - 6, art)} />
    <use href="#pk-{kind}" x={side - 8} y="-6" width="14" height="14" />
    {#if armed}
      <!-- Arrow pointing at the chosen power up. -->
      <path fill={GOLD} d="M{mid - 4} -14h8v2h-8zM{mid - 3} -12h6v2h-6zM{mid - 2} -10h4v2h-4zM{mid - 1} -8h2v2h-2z" />
    {/if}
    {#if status === 'recovered'}
      <use href="#p-recover" x="-5" y={side - 9} width="14" height="14" />
      <!-- Spark on the opposite corner. -->
      <path fill={GOLD_LIGHT} d="{run(-6, -6, 1)}{run(-9, -6, 1)}{run(-3, -6, 1)}{run(-6, -9, 1)}{run(-6, -3, 1)}" />
      <path fill={GOLD} d="{run(-8, -6, 2)}{run(-5, -6, 2)}M-6 -8h1v2h-1zM-6 -5h1v2h-1z" />
    {/if}
  </g>
</svg>

<style>
  .pu {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    image-rendering: pixelated;
  }
  /* One art pixel is `--px` screen pixels: 1 on a phone, 2 on a wide screen. */
  .fixed {
    flex: none;
    width: calc(var(--px, 1px) * var(--side));
    height: calc(var(--px, 1px) * var(--side));
  }
</style>
