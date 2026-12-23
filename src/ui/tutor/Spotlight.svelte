<!--
  Spotlight: the layer the Tutor lays over the table. Everything dims except the lit pieces; each one gets a pixel
  marker, the one to act on gets the big arrow with what to do, and a source and its destination are numbered and
  joined by a trail. The layer is only drawn: it never takes the pointer, so the table under it works as always.

  It finds the pieces by the selector contract of Table.svelte and measures their boxes on screen.

  Props
    lit      what to light (tutor/guide.ts). Empty: nothing is drawn and nothing dims.
    label    the words next to the arrow, a verb.
    moved    changes whenever the pieces may have moved (the view or the step), so they are measured again.
    soft     a card is being dragged: the dim is lighter, so the card stays readable on its way.
-->
<script lang="ts">
  import { ARROW, ARROW_PATHS, placeArrow, type Lit, type Rect, type Side } from './guide';

  let { lit, label, moved, soft = false }: { lit: Lit[]; label: string; moved: unknown; soft?: boolean } = $props();

  /** Room between a piece and its marker. */
  const PAD = 6;
  /** The width of a marker's frame: a lit box stays this far from the edges, so the frame is whole. */
  const FRAME = 8;
  /** After a move the cards travel for a moment; the last of these measures them in place. */
  const SETTLE = [30, 350, 750];

  let root: HTMLElement;
  let w = $state(0);
  let h = $state(0);
  let boxes = $state.raw<(Rect & Omit<Lit, 'sel'>)[]>([]);
  let labelW = $state(0);
  let labelH = $state(0);
  let art = $state(1);
  /** The CHIN button while it is not lit: the arrow and its label keep off it all the same. */
  let chin = $state<Rect[]>([]);
  let timers: number[] = [];

  /** The box of a piece and of everything drawn in it (tags hang below a Montón and a Mazo), in layer pixels.
      Ornaments that spill over a piece (`data-decor`) do not count. */
  function measure() {
    const o = root.getBoundingClientRect();
    art = Number(getComputedStyle(root).getPropertyValue('--art')) || 1;
    boxes = lit.flatMap(({ sel, ...mark }) => {
      const el = document.querySelector(sel);
      if (!el) return [];
      const rects = [el, ...el.querySelectorAll(':not([data-decor])')].map((n) => n.getBoundingClientRect()).filter((r) => r.width && r.height);
      const x = Math.max(FRAME, Math.round(Math.min(...rects.map((r) => r.left)) - o.left - PAD));
      const y = Math.max(FRAME, Math.round(Math.min(...rects.map((r) => r.top)) - o.top - PAD));
      const right = Math.min(o.width - FRAME, Math.round(Math.max(...rects.map((r) => r.right)) - o.left + PAD));
      const bottom = Math.min(o.height - FRAME, Math.round(Math.max(...rects.map((r) => r.bottom)) - o.top + PAD));
      return [{ ...mark, x, y, w: right - x, h: bottom - y }];
    });
    const button = lit.some((l) => l.sel === '.chinbtn') ? null : document.querySelector('.chinbtn')?.getBoundingClientRect();
    chin = button?.width ? [{ x: button.left - o.left, y: button.top - o.top, w: button.width, h: button.height }] : [];
  }
  function settle() {
    timers.forEach(clearTimeout);
    timers = SETTLE.map((ms) => window.setTimeout(measure, ms));
  }

  const key = $derived(lit.map((l) => `${l.sel}:${l.role}`).join('|'));
  $effect(() => {
    void key;
    void moved;
    void w;
    void h;
    boxes = [];
    settle();
    return () => timers.forEach(clearTimeout);
  });

  const target = $derived(boxes.find((b) => b.role === 'act'));
  const size = $derived(ARROW * (art + 2));
  /** Where the number of a lit box is drawn. */
  const badge = (b: Rect): Rect => ({ x: Math.max(0, b.x - 10), y: Math.max(0, b.y - 12), w: 24, h: 24 });
  const spot = $derived(
    target && labelW
      ? placeArrow(
          target,
          { w, h },
          { arrow: size, label: { w: labelW, h: labelH } },
          [...boxes.filter((b) => b !== target), ...boxes.filter((b) => b.order).map(badge), ...chin],
        )
      : null,
  );
  /** Degrees the arrow (drawn pointing down) is turned, and the way it bobs: toward its target. */
  const TURN: Record<Side, [number, number, number]> = {
    above: [0, 0, 1],
    below: [180, 0, -1],
    left: [-90, 1, 0],
    right: [90, -1, 0],
  };

  /** Squares from the source to the destination, growing on the way. */
  const trail = $derived.by(() => {
    const a = boxes.find((b) => b.order === 1);
    const b = boxes.find((x) => x.order === 2);
    if (!a || !b) return [];
    const [ax, ay, bx, by] = [a.x + a.w / 2, a.y + a.h / 2, b.x + b.w / 2, b.y + b.h / 2];
    const inside = (r: Rect, x: number, y: number) => x > r.x - 8 && x < r.x + r.w + 8 && y > r.y - 8 && y < r.y + r.h + 8;
    const steps = Math.floor(Math.hypot(bx - ax, by - ay) / 16);
    const free = Array.from({ length: steps }, (_, k) => {
      const t = (k + 0.5) / steps;
      return { x: Math.round(ax + (bx - ax) * t), y: Math.round(ay + (by - ay) * t) };
    }).filter((p) => !inside(a, p.x, p.y) && !inside(b, p.x, p.y));
    return free.map((p, k) => ({ ...p, side: 6 + 2 * Math.floor((3 * k) / free.length) }));
  });
</script>

<div class="spot" aria-hidden="true" bind:this={root} bind:clientWidth={w} bind:clientHeight={h}>
  {#if boxes.length}
    <svg class="dim" class:soft width={w} height={h} shape-rendering="crispEdges">
      <mask id="tutor-holes">
        <rect width={w} height={h} fill="white" />
        {#each boxes as b, k (k)}<rect x={b.x} y={b.y} width={b.w} height={b.h} fill="black" />{/each}
      </mask>
      <rect class="dim__veil" width={w} height={h} mask="url(#tutor-holes)" />
      {#each trail as p, k (k)}
        <rect class="trail" x={p.x - p.side / 2} y={p.y - p.side / 2} width={p.side} height={p.side} />
      {/each}
    </svg>
    {#each boxes as b, k (k)}
      <i class="mark mark--{b.role}" style="left:{b.x}px;top:{b.y}px;width:{b.w}px;height:{b.h}px"></i>
      {#if b.order}
        <b class="num" class:num--now={b.role === 'act'} style="left:{badge(b).x}px;top:{badge(b).y}px">
          {b.order}
        </b>
      {/if}
    {/each}
  {/if}
  {#if target}
    <span
      class="tag tag--gold word"
      class:ready={!!spot}
      style="left:{spot?.label.x ?? 0}px;top:{spot?.label.y ?? 0}px"
      bind:offsetWidth={labelW}
      bind:offsetHeight={labelH}>{label}</span
    >
  {/if}
  {#if spot}
    {@const [turn, bx, by] = TURN[spot.side]}
    <span class="arrow" style="left:{spot.arrow.x}px;top:{spot.arrow.y}px;--bx:{bx};--by:{by}">
      <svg viewBox="0 0 {ARROW} {ARROW}" width={size} height={size} shape-rendering="crispEdges" style="rotate:{turn}deg">
        {#each ARROW_PATHS as p (p.part)}<path class={p.part} d={p.d} />{/each}
      </svg>
    </span>
  {/if}
</div>

<style>
  .spot {
    position: absolute;
    inset: 0;
    z-index: 5;
    overflow: hidden;
    pointer-events: none;
  }
  .dim {
    position: absolute;
    inset: 0;
    display: block;
  }
  .dim__veil {
    fill: var(--c-dim);
  }
  .dim.soft .dim__veil {
    opacity: 0.5;
  }
  .trail {
    fill: var(--gold-500);
    stroke: var(--ink-0);
    stroke-width: 2px;
    paint-order: stroke;
  }

  /* A thick gold frame between two ink lines, drawn outward from the lit box. */
  .mark {
    position: absolute;
    box-sizing: border-box;
    box-shadow:
      0 0 0 2px var(--ink-0),
      0 0 0 6px var(--mark, var(--gold-500)),
      0 0 0 8px var(--ink-0);
  }
  .mark--next,
  .mark--from {
    box-shadow:
      0 0 0 1px var(--ink-0),
      0 0 0 3px var(--gold-500),
      0 0 0 5px var(--ink-0);
  }
  .mark--see {
    box-shadow:
      0 0 0 2px var(--bone-200),
      0 0 0 4px var(--ink-0);
  }
  .num {
    position: absolute;
    z-index: 1;
    min-width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    font: 400 var(--fs-h2) / 1 var(--font-display);
    color: var(--bone-100);
    background: var(--ink-0);
    box-shadow: 0 0 0 2px var(--gold-500);
  }
  .num--now {
    color: var(--ink);
    background: var(--gold-500);
    box-shadow: 0 0 0 2px var(--ink-0);
  }
  .word {
    position: absolute;
    z-index: 2;
    margin: 0;
    white-space: nowrap;
    visibility: hidden;
    font-size: var(--fs-h2);
  }
  .word.ready {
    visibility: visible;
  }
  .arrow {
    position: absolute;
    z-index: 2;
    display: block;
  }
  .arrow svg {
    display: block;
    filter: drop-shadow(0 4px 0 var(--c-shadow));
  }
  .ink {
    fill: var(--ink-0);
  }
  .face {
    fill: var(--gold-500);
  }
  .light {
    fill: var(--gold-100);
  }

  @media (prefers-reduced-motion: no-preference) {
    .dim {
      animation: appear 180ms steps(3);
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
    }
    .arrow {
      animation: bob 500ms steps(2) infinite alternate;
    }
    @keyframes bob {
      from {
        translate: calc(var(--bx) * -6px) calc(var(--by) * -6px);
      }
    }
    .mark--act {
      animation: blink 900ms steps(1) infinite;
    }
    @keyframes blink {
      50% {
        --mark: var(--gold-100);
      }
    }
  }
</style>
