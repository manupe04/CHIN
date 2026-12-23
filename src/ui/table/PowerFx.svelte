<!--
  PowerFx: what a power up does, drawn over the table for under a second (table/powerFx.ts says which and where).
  The icon of the power up first crosses from who used it, then the effect plays on what it hits. It takes no pointer
  and no focus, it is silent for screen readers (the table says it in words), and the table does not mount it under
  "reduce motion". Art moves on whole steps; the strips are 32 x 32 frames side by side.

  Props
    fx      the effect (powerFx.ts).
    from    where the icon comes from, in px from the table's top left corner; null when it simply turns up.
    at      centre and size of what it lands on.
    marks   further places it touches: the two Montones (Ojo), the Mano's positions (Campanazo).
    k       CSS px per pixel of the art.
-->
<script lang="ts">
  import eye from '../../assets/pixel/scenery/table/fx-eye.png';
  import impact from '../../assets/pixel/scenery/table/fx-impact.png';
  import lock from '../../assets/pixel/scenery/table/fx-lock.png';
  import puff from '../../assets/pixel/scenery/table/fx-puff.png';
  import ring from '../../assets/pixel/scenery/table/fx-ring.png';
  import shimmer from '../../assets/pixel/scenery/table/fx-shimmer.png';
  import swirl from '../../assets/pixel/scenery/table/fx-swirl.png';
  import { FX_TRAVEL_MS, type PowerFx } from './powerFx';

  type Point = { x: number; y: number };
  let {
    fx,
    from,
    at,
    marks = [],
    k,
  }: { fx: PowerFx; from: Point | null; at: Point & { w: number; h: number }; marks?: Point[]; k: number } = $props();

  const side = $derived(32 * k);
  /** The person's attacks come up the table, the Rival's come down it. */
  const up = $derived(fx.who === 0 ? 1 : -1);
  /** When the effect itself starts, and how long it has. */
  const start = $derived(fx.delay + (from ? FX_TRAVEL_MS : 0));
  const span = $derived(fx.ms - (from ? FX_TRAVEL_MS : 0));
  /** Where the middle of the sword sits when its tip is on the centre of the Montón. */
  const stuck = $derived({ x: at.x - up * 12 * k, y: at.y + up * 11 * k });
  /** The Estocada arrives at the point it lunges from, not yet on the Montón. */
  const landing = $derived(fx.kind === 'estocada' ? { x: stuck.x - up * 14 * k, y: stuck.y + up * 14 * k } : at);
  const snap = Math.round;
  const pos = (p: Point) => `left:${snap(p.x)}px;top:${snap(p.y)}px`;
  /** Four puffs of smoke across the Mano, alternating the side they roll in from. */
  const puffs = $derived(
    [-0.36, -0.12, 0.12, 0.36].map((f, i) => ({ x: at.x + at.w * f, y: at.y + (i % 2 ? -6 : 8) * k, way: f < 0 ? -1 : 1, i })),
  );
</script>

{#snippet icon(id: string)}
  <svg viewBox="0 0 32 32" shape-rendering="crispEdges"><use href="#p-{id}" /></svg>
{/snippet}
{#snippet strip(src: string, frames: number)}
  <i class="strip" style="background-image:url({src});--frames:{frames}"></i>
{/snippet}

<div class="pfx" data-fx={fx.kind} aria-hidden="true" style="--side:{side}px;--a:{k}px;--start:{start}ms;--span:{span}ms;--up:{up};--delay:{fx.delay}ms">
  {#if from}
    <span class="p trip" style="{pos(landing)};--dx:{snap(from.x - landing.x)}px;--dy:{snap(from.y - landing.y)}px">
      {@render icon(fx.kind === 'guard' ? 'estocada' : fx.kind)}
    </span>
  {/if}

  {#if fx.kind === 'estocada'}
    <span class="p hit" style={pos(at)}>{@render strip(impact, 3)}</span>
    <span class="p lunge" style={pos(stuck)}><span class="flip">{@render icon('estocada')}</span></span>
  {:else if fx.kind === 'escudo'}
    <span class="p raise" style={pos(at)}>{@render icon('escudo')}</span>
    <span class="p glint" style={pos({ x: at.x + 11 * k, y: at.y - 11 * k })}>{@render strip(impact, 3)}</span>
  {:else if fx.kind === 'guard'}
    <span class="p block" style={pos(at)}>{@render icon('escudo')}</span>
    <span class="p hit hit--wide" style={pos(at)}>{@render strip(impact, 3)}</span>
  {:else if fx.kind === 'cerrojo'}
    <span class="p drop" style={pos(at)}>{@render strip(lock, 2)}</span>
    <span class="p click" style={pos(at)}>{@render strip(ring, 2)}</span>
  {:else if fx.kind === 'ojo'}
    <span class="p eye" style={pos({ x: at.x, y: at.y - at.h / 2 - 17 * k })}>{@render strip(eye, 3)}</span>
    {#each marks as m, i (i)}<span class="p scan" style={pos(m)}>{@render strip(impact, 3)}</span>{/each}
  {:else if fx.kind === 'servicio'}
    <span class="p waves" style={pos(at)}>{@render strip(ring, 2)}</span>
    <span class="p bell" style={pos(at)}>{@render icon('servicio')}</span>
    {#each marks as m, i (i)}<span class="p spark" style="{pos(m)};--i:{i}">{@render strip(impact, 3)}</span>{/each}
  {:else if fx.kind === 'niebla'}
    {#each puffs as p (p.i)}
      <span class="p roll" style="{pos(p)};--way:{p.way};--i:{p.i}">{@render strip(puff, 3)}</span>
    {/each}
  {:else if fx.kind === 'espejismo'}
    <span class="p heat" style={pos({ x: at.x, y: at.y - at.h / 2 - 7 * k })}>{@render strip(shimmer, 2)}</span>
    <span class="p heat heat--low" style={pos({ x: at.x, y: at.y + at.h / 2 + 7 * k })}>{@render strip(shimmer, 2)}</span>
  {:else}
    <span class="p spin" style={pos(at)}>{@render strip(swirl, 2)}</span>
  {/if}
</div>

<style>
  .pfx {
    position: absolute;
    inset: 0;
    z-index: 8;
    overflow: hidden;
    pointer-events: none;
    image-rendering: pixelated;
  }
  .p {
    position: absolute;
    display: block;
    width: var(--side);
    height: var(--side);
    margin: calc(var(--side) / -2) 0 0 calc(var(--side) / -2);
  }
  .p svg,
  .flip,
  .strip {
    display: block;
    width: 100%;
    height: 100%;
  }
  .strip {
    background-repeat: no-repeat;
    background-size: calc(var(--side) * var(--frames)) var(--side);
  }
  /* The sword of the art points down and left: thrown up the table it is turned half round. */
  .lunge .flip {
    scale: calc(var(--up) * -1);
  }
  .eye,
  .hit--wide,
  .drop,
  .block {
    --side: calc(var(--a) * 48);
  }
  .scan {
    --side: calc(var(--a) * 48);
  }
  .spark {
    --side: calc(var(--a) * 24);
  }
  .glint {
    --side: calc(var(--a) * 24);
  }

  /* Every piece is out of sight until its turn and after it (opacity, so steps stay sharp). */
  .p {
    opacity: 0;
    animation-duration: var(--span);
    animation-delay: var(--start);
    animation-timing-function: steps(1, end);
    animation-fill-mode: none;
  }

  .trip {
    animation: pfx-trip 200ms steps(4, end) var(--delay) backwards;
  }
  @keyframes pfx-trip {
    from {
      opacity: 1;
      translate: var(--dx) var(--dy);
    }
    to {
      opacity: 1;
      translate: 0 0;
    }
  }

  /* Estocada: draw back, lunge into the Montón, stay a blink, gone. */
  .lunge {
    animation-name: pfx-lunge;
  }
  @keyframes pfx-lunge {
    0% {
      opacity: 1;
      translate: calc(var(--up) * var(--a) * -14) calc(var(--up) * var(--a) * 14);
    }
    16% {
      opacity: 1;
      translate: calc(var(--up) * var(--a) * -18) calc(var(--up) * var(--a) * 18);
    }
    30%,
    55% {
      opacity: 1;
      translate: 0 0;
    }
    56%,
    100% {
      opacity: 0;
    }
  }
  .hit {
    animation-name: pfx-hit;
  }
  @keyframes pfx-hit {
    0%,
    29% {
      opacity: 0;
    }
    30% {
      opacity: 1;
      background-position: 0 0;
    }
    30%,
    44% {
      opacity: 1;
    }
    45%,
    62% {
      opacity: 1;
    }
    80%,
    100% {
      opacity: 0;
    }
  }
  .hit .strip {
    animation: pfx-three var(--span) steps(1, end) var(--start) both;
  }
  @keyframes pfx-three {
    0%,
    39% {
      background-position-x: 0;
    }
    40%,
    59% {
      background-position-x: calc(var(--side) * -1);
    }
    60%,
    100% {
      background-position-x: calc(var(--side) * -2);
    }
  }

  /* Escudo: the Mozo raises it in front of the Mano and it catches the light. */
  .raise {
    animation-name: pfx-raise;
  }
  @keyframes pfx-raise {
    0% {
      opacity: 1;
      translate: 0 calc(var(--a) * 18);
    }
    10% {
      opacity: 1;
      translate: 0 calc(var(--a) * 8);
    }
    20% {
      opacity: 1;
      translate: 0 calc(var(--a) * -4);
    }
    30%,
    82% {
      opacity: 1;
      translate: 0 0;
    }
    88% {
      opacity: 0;
    }
    94% {
      opacity: 1;
    }
  }
  .glint {
    animation-name: pfx-glint;
  }
  @keyframes pfx-glint {
    0%,
    34% {
      opacity: 0;
    }
    35%,
    70% {
      opacity: 1;
    }
    71% {
      opacity: 0;
    }
  }
  .glint .strip,
  .scan .strip,
  .spark .strip {
    animation: pfx-three var(--span) steps(1, end) var(--start) both;
  }

  /* Blocking: the shield slams in, rocks twice and flashes. */
  .block {
    animation-name: pfx-block;
  }
  @keyframes pfx-block {
    0% {
      opacity: 1;
      translate: calc(var(--a) * -4) 0;
      filter: brightness(1.5);
    }
    12% {
      opacity: 1;
      translate: calc(var(--a) * 4) 0;
    }
    24% {
      opacity: 1;
      translate: calc(var(--a) * -2) 0;
      filter: brightness(1.5);
    }
    36%,
    84% {
      opacity: 1;
      translate: 0 0;
    }
    90% {
      opacity: 0;
    }
    95% {
      opacity: 1;
    }
  }
  .hit--wide {
    animation-name: pfx-burst;
  }
  @keyframes pfx-burst {
    0%,
    45% {
      opacity: 0;
    }
    46%,
    80% {
      opacity: 1;
    }
    81% {
      opacity: 0;
    }
  }
  /* The burst is only its shards, so it never hides the shield. */
  .hit--wide .strip {
    animation: none;
    background-position-x: calc(var(--side) * -2);
  }

  /* Cerrojo: the open lock falls on the Mano and snaps shut. */
  .drop {
    animation-name: pfx-drop;
  }
  @keyframes pfx-drop {
    0% {
      opacity: 1;
      translate: 0 calc(var(--a) * -22);
    }
    10% {
      opacity: 1;
      translate: 0 calc(var(--a) * -10);
    }
    20% {
      opacity: 1;
      translate: 0 0;
    }
    26% {
      opacity: 1;
      translate: 0 calc(var(--a) * -3);
    }
    32%,
    48% {
      opacity: 1;
      translate: 0 0;
    }
    52% {
      opacity: 1;
      translate: calc(var(--a) * -2) calc(var(--a) * 2);
    }
    58% {
      opacity: 1;
      translate: calc(var(--a) * 2) 0;
    }
    64%,
    88% {
      opacity: 1;
      translate: 0 0;
    }
    92% {
      opacity: 0;
    }
    96% {
      opacity: 1;
    }
  }
  .drop .strip {
    animation: pfx-shut var(--span) steps(1, end) var(--start) both;
  }
  @keyframes pfx-shut {
    0%,
    47% {
      background-position-x: 0;
    }
    48%,
    100% {
      background-position-x: calc(var(--side) * -1);
    }
  }
  .click {
    --side: calc(var(--a) * 64);
    animation-name: pfx-click;
  }
  @keyframes pfx-click {
    0%,
    51% {
      opacity: 0;
    }
    52%,
    76% {
      opacity: 1;
    }
    77% {
      opacity: 0;
    }
  }

  /* Ojo del Timbero: an eyelid over the Montones that opens, looks at both and shuts. */
  .eye {
    animation-name: pfx-seen;
  }
  @keyframes pfx-seen {
    0%,
    96% {
      opacity: 1;
    }
    97% {
      opacity: 0;
    }
  }
  .eye .strip {
    animation: pfx-open var(--span) steps(1, end) var(--start) both;
  }
  @keyframes pfx-open {
    0%,
    14% {
      background-position-x: 0;
    }
    15%,
    29% {
      background-position-x: calc(var(--side) * -1);
    }
    30%,
    74% {
      background-position-x: calc(var(--side) * -2);
    }
    75%,
    86% {
      background-position-x: calc(var(--side) * -1);
    }
    87%,
    100% {
      background-position-x: 0;
    }
  }
  .scan {
    animation-name: pfx-glint;
  }

  /* Campanazo: the bell swings at the Mazo and the new cards sparkle one after the other. */
  .bell {
    animation-name: pfx-bell;
  }
  @keyframes pfx-bell {
    0%,
    30% {
      opacity: 1;
      translate: calc(var(--a) * -3) 0;
    }
    15%,
    45% {
      opacity: 1;
      translate: calc(var(--a) * 3) 0;
    }
    60%,
    82% {
      opacity: 1;
      translate: 0 0;
    }
    83% {
      opacity: 0;
    }
  }
  .waves {
    --side: calc(var(--a) * 56);
    animation-name: pfx-waves;
  }
  @keyframes pfx-waves {
    0%,
    70% {
      opacity: 1;
    }
    71% {
      opacity: 0;
    }
  }
  .waves .strip,
  .click .strip {
    animation: pfx-two calc(var(--span) / 3) steps(1, end) var(--start) 3 both;
  }
  @keyframes pfx-two {
    0% {
      background-position-x: 0;
    }
    50% {
      background-position-x: calc(var(--side) * -1);
    }
  }
  .spark {
    animation: pfx-glint var(--span) steps(1, end) calc(var(--start) + var(--i) * 40ms);
  }

  /* Humo del Salón: puffs roll in from both sides, swell and break up. */
  .roll {
    --side: calc(var(--a) * 48);
    animation-name: pfx-roll;
    animation-delay: calc(var(--start) + var(--i) * 30ms);
    animation-duration: calc(var(--span) - 90ms);
  }
  @keyframes pfx-roll {
    0% {
      opacity: 1;
      translate: calc(var(--way) * var(--a) * 28) 0;
    }
    14% {
      opacity: 1;
      translate: calc(var(--way) * var(--a) * 14) 0;
    }
    28%,
    70% {
      opacity: 1;
      translate: 0 0;
    }
    71%,
    99% {
      opacity: 0.6;
      translate: 0 calc(var(--a) * -6);
    }
  }
  .roll .strip {
    animation: pfx-three var(--span) steps(1, end) var(--start) both;
  }

  /* Espejismo: heat haze above and below the Montón that lies, never over its number. */
  .heat {
    --side: calc(var(--a) * 24);
    animation-name: pfx-heat;
  }
  .heat--low {
    scale: -1 1;
  }
  @keyframes pfx-heat {
    0%,
    80% {
      opacity: 1;
    }
    16%,
    48% {
      translate: 0 calc(var(--a) * -2);
    }
    32%,
    64% {
      translate: 0 calc(var(--a) * 2);
    }
    81%,
    99% {
      opacity: 0.5;
    }
  }
  .heat .strip {
    animation: pfx-two 200ms steps(1, end) var(--start) 3 both;
  }

  /* Barajar: two arrows chase each other round the Mano while its cards hop. */
  .spin {
    --side: calc(var(--a) * 48);
    animation-name: pfx-spin;
  }
  @keyframes pfx-spin {
    0%,
    88% {
      opacity: 1;
    }
    89% {
      opacity: 0;
    }
  }
  .spin .strip {
    animation: pfx-two 160ms steps(1, end) var(--start) infinite;
  }
</style>
