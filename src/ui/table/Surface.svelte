<!--
  Surface: the wooden table top, drawn in code in whole art pixels (2 CSS px each, 4 on big screens). Planks run
  away from the person toward the same vanishing point the cards lie on (table/layout.ts). Past the far edge there
  is only the dark of the room, and the whole thing is darker away from the middle.

  Props
    w, h    size of the table, in CSS px.
    vp      the vanishing point, in the same coordinates.
    edge    screen row of the far edge.
    near    screen row where the planks are `plank` wide.
    art     the shell's whole factor for art.
-->
<script lang="ts">
  import type { Point } from './layout';

  let { w, h, vp, edge, near, art }: { w: number; h: number; vp: Point; edge: number; near: number; art: number } =
    $props();

  /** One art pixel, in CSS px, and the width of a plank on the person's row. */
  const u = $derived(2 * art);
  const plank = $derived(96 * art);

  const top = $derived(Math.round(edge / u));
  const right = $derived(Math.ceil(w / u));
  const bottom = $derived(Math.ceil(h / u));
  /** Screen column, in art pixels, of the point of the plane that is `x` px from the middle on the person's row. */
  const col = (x: number, row: number) => Math.round((vp.x + (x * (row * u - vp.y)) / (near - vp.y)) / u);

  const planks = $derived.by(() => {
    const spread = (edge - vp.y) / (near - vp.y);
    const reach = Math.ceil(w / 2 / (plank * spread)) + 1;
    return Array.from({ length: reach * 2 + 1 }, (_, i) => {
      const k = i - reach;
      const [a, b] = [(k - 0.5) * plank, (k + 0.5) * plank];
      // Two streaks of grain per plank, always in the same places, running with it.
      const grain = [0.28, 0.66].map((across, j) => {
        const x = a + plank * across;
        const seed = ((i * 7 + j * 3) % 5) / 5;
        const from = top + Math.round((bottom - top) * (0.12 + seed * 0.55));
        const to = from + Math.round((bottom - top) * 0.22);
        return `M${col(x, from)} ${from}L${col(x, to)} ${to}`;
      });
      return {
        k,
        face: `${col(a, top)},${top} ${col(b, top)},${top} ${col(b, bottom)},${bottom} ${col(a, bottom)},${bottom}`,
        seam: `M${col(a, top)} ${top}L${col(a, bottom)} ${bottom}`,
        grain: grain.join(''),
      };
    });
  });
</script>

<svg class="surface" viewBox="0 0 {right || 1} {bottom || 1}" shape-rendering="crispEdges" aria-hidden="true">
  <rect class="dark" width={right} height={bottom} />
  {#each planks as p (p.k)}
    <polygon class={p.k % 2 ? 'plank plank--b' : 'plank'} points={p.face} />
    <path class="grain" d={p.grain} />
    <path class="seam" d={p.seam} />
  {/each}
  <rect class="ink" y={top - 1} width={right} height="1" />
  <rect class="lip" y={top} width={right} height="1" />
  <rect class="lip2" y={top + 1} width={right} height="2" />
  <rect class="ink" y={top + 3} width={right} height="1" />
</svg>
<div class="light" aria-hidden="true"></div>

<style>
  .surface,
  .light {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .dark {
    fill: var(--wall-900);
  }
  .plank {
    fill: var(--wood-800);
  }
  .plank--b {
    fill: color-mix(in srgb, var(--wood-800) 60%, var(--wood-700));
  }
  .grain,
  .seam {
    fill: none;
    stroke-width: 1;
  }
  .grain {
    stroke: var(--wood-900);
    opacity: 0.6;
  }
  .seam {
    stroke: var(--ink-0);
  }
  .ink {
    fill: var(--ink-0);
  }
  .lip {
    fill: var(--wood-500);
  }
  .lip2 {
    fill: var(--wood-700);
  }
  /* The lamp over the middle of the table, and the room going dark around it. */
  .light {
    background:
      radial-gradient(55% 40% at 50% 46%, var(--c-glow), transparent),
      radial-gradient(115% 85% at 50% 52%, transparent 48%, var(--c-dim) 108%);
  }
  /* A wide table has far more wood than game: its sides fall into shadow, so the eye stays on the cards. */
  @media (min-width: 900px) {
    .light {
      background:
        radial-gradient(55% 40% at 50% 46%, var(--c-glow), transparent),
        linear-gradient(90deg, var(--c-dim), transparent 26% 74%, var(--c-dim)),
        radial-gradient(115% 85% at 50% 52%, transparent 48%, var(--c-dim) 108%);
    }
  }
</style>
