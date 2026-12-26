<!--
  Spotlight: the layer the Tutor lays over the table. Everything dims except the lit pieces. One of them, the thing
  to act on now, gets the only frame and the big arrow with what to do. The layer is only drawn: it never takes the
  pointer, so the table under it works as always.

  It finds the pieces by the selector contract of Table.svelte. The outline of a piece is that of its cards as they
  lie in perspective (or of its box, for the buttons), so the frame does not reach over its neighbours. Tags hanging
  from a piece stay readable over the frame.

  While it lights something, the table's own marks on the cards (chosen, dragged, refill hint, drop target) are put away, so
  there is never a second frame.

  Props
    lit      what to light (tutor/guide.ts). Empty: nothing is drawn and nothing dims.
    label    the words next to the arrow, a verb.
    moved    changes whenever the pieces may have moved (the view or the step), so they are measured again.
    drag     where the pointer is while a card is dragged: the pieces are followed and the dim is lighter, so the
             card stays readable on its way.
-->
<script lang="ts">
  import { ARROW, ARROW_PATHS, boundsOf, hull, outset, placeArrow, type Lit, type Point, type Rect, type Side } from './guide';

  let { lit, label, moved, drag = null }: { lit: Lit[]; label: string; moved: unknown; drag?: unknown } = $props();

  /** From the edge of the piece to the middle of the frame; how far the frame and its dim-free edge reach. */
  const LINE = 2.5;
  const REACH = 6;
  /** Air around a piece that is only there to be read. */
  const PAD = 1;
  /** After a move the cards travel for a moment; the last of these measures them in place. */
  const SETTLE = [30, 350, 750];

  type Piece = { role: Lit['role']; shape: Point[]; tags: Rect[] };

  let root: HTMLElement;
  /** The part of the layer inside the safe areas, where the arrow and its words go. */
  let safe: HTMLElement;
  let room = $state.raw<Rect>({ x: 0, y: 0, w: 0, h: 0 });
  let w = $state(0);
  let h = $state(0);
  let pieces = $state.raw<Piece[]>([]);
  let labelW = $state(0);
  let labelH = $state(0);
  let art = $state(1);
  /** The CHIN button while it is not lit: the arrow and its label keep off it all the same. */
  let chin = $state<Rect[]>([]);
  let timers: number[] = [];

  /** The four corners of a card face as drawn: its own perspective transform, from the box that holds it. */
  function corners(face: HTMLElement): Point[] {
    const at = face.offsetParent!.getBoundingClientRect();
    const m = new DOMMatrix(getComputedStyle(face).transform);
    const [fw, fh] = [face.offsetWidth, face.offsetHeight];
    return [[0, 0], [fw, 0], [fw, fh], [0, fh]].map(([u, v]) => {
      const p = m.transformPoint(new DOMPoint(u, v));
      return { x: at.left + p.x / p.w, y: at.top + p.y / p.w };
    });
  }
  const rectCorners = (r: DOMRect): Point[] => [
    { x: r.left, y: r.top },
    { x: r.right, y: r.top },
    { x: r.right, y: r.bottom },
    { x: r.left, y: r.bottom },
  ];

  /** Every lit piece, in layer pixels. */
  function measure() {
    const o = root.getBoundingClientRect();
    const local = (p: Point) => ({ x: p.x - o.left, y: p.y - o.top });
    const rect = (r: DOMRect): Rect => ({ x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height });
    art = Number(getComputedStyle(root).getPropertyValue('--art')) || 1;
    room = rect(safe.getBoundingClientRect());
    pieces = lit.flatMap(({ sel, role }) => {
      const el = document.querySelector(sel);
      if (!el) return [];
      // A card still flying to its place would stretch the outline all the way there.
      const faces = [...el.querySelectorAll<HTMLElement>('.mover > .face, :scope > .face')].filter(
        (f) => f.parentElement === el || !f.parentElement!.getAnimations().length,
      );
      const points = faces.length ? faces.flatMap(corners) : rectCorners(el.getBoundingClientRect());
      const tags = [...el.querySelectorAll('.tag, .tb-cap, use[href^="#pk-"]')].map((t) => rect(t.getBoundingClientRect()));
      return [{ role, shape: hull(points.map(local)), tags }];
    });
    const button = lit.some((l) => l.sel === '.chinbtn') ? null : document.querySelector('.chinbtn');
    chin = button ? [rect(button.getBoundingClientRect())] : [];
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
    pieces = [];
    settle();
    return () => timers.forEach(clearTimeout);
  });
  /* The table moves the dragged card after this hears the pointer, so it is measured on the next frame. */
  $effect(() => {
    if (!drag) return;
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  });

  const points = (shape: Point[]) => shape.map((p) => `${p.x},${p.y}`).join(' ');
  const framed = $derived(pieces.find((p) => p.role === 'act'));
  const tags = $derived(pieces.flatMap((p) => p.tags));
  const target = $derived(framed && boundsOf(outset(framed.shape, REACH)));
  const size = $derived(ARROW * (art + 2));
  /** A box of the layer as seen from the safe room, and a spot found there back on the layer. */
  const within = (r: Rect): Rect => ({ ...r, x: r.x - room.x, y: r.y - room.y });
  const back = (r: Rect): Rect => ({ ...r, x: r.x + room.x, y: r.y + room.y });
  const inRoom = (s: ReturnType<typeof placeArrow>) => ({ ...s, arrow: back(s.arrow), label: back(s.label) });
  const spot = $derived(
    target && labelW
      ? inRoom(
          placeArrow(
            within(target),
            room,
            { arrow: size, label: { w: labelW, h: labelH } },
            chin.map(within),
            pieces.filter((p) => p !== framed).map((p) => within(boundsOf(p.shape))),
          ),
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
</script>

<div class="spot" aria-hidden="true" bind:this={root} bind:clientWidth={w} bind:clientHeight={h}>
  <div class="spot__safe" bind:this={safe}></div>
  {#if pieces.length}
    <svg class="dim" class:soft={!!drag} width={w} height={h} shape-rendering="crispEdges">
      <mask id="tutor-holes">
        <rect width={w} height={h} fill="white" />
        {#each pieces as p, k (k)}<polygon points={points(outset(p.shape, p === framed ? LINE : PAD))} fill="black" />{/each}
        {#each tags as t, k (k)}<rect x={t.x} y={t.y} width={t.w} height={t.h} fill="black" />{/each}
      </mask>
      <rect class="dim__veil" width={w} height={h} mask="url(#tutor-holes)" />
    </svg>
    {#if framed}
      {@const line = points(outset(framed.shape, LINE))}
      <svg class="frame" width={w} height={h} shape-rendering="crispEdges">
        <mask id="tutor-tags" maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
          <rect width={w} height={h} fill="white" />
          {#each tags as t, k (k)}<rect x={t.x} y={t.y} width={t.w} height={t.h} fill="black" />{/each}
        </mask>
        <g mask="url(#tutor-tags)">
          <polygon class="frame__ink" points={line} />
          <polygon class="frame__gold" points={line} />
        </g>
      </svg>
    {/if}
  {/if}
  {#if framed}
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
  .spot__safe {
    position: absolute;
    top: env(safe-area-inset-top, 0px);
    right: env(safe-area-inset-right, 0px);
    bottom: 0;
    left: env(safe-area-inset-left, 0px);
  }
  .dim,
  .frame {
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

  /* A gold line between two ink ones, around the outline of the piece. */
  .frame polygon {
    fill: none;
  }
  .frame__ink {
    stroke: var(--ink-0);
    stroke-width: 7px;
  }
  .frame__gold {
    stroke: var(--gold-500);
    stroke-width: 3px;
  }

  /* The table's own marks would read as a second frame or a second arrow. */
  :global(.tb--tutor:has(~ .over .frame) .slot.selected .mover .face > svg),
  :global(.tb--tutor:has(~ .over .frame) .slot .mover.dragging .face > svg),
  :global(.tb--tutor:has(~ .over .frame) .pile.over .mover.top .face > svg),
  :global(.tb--tutor:has(~ .over .frame) .mydeck.is-hint .face > svg) {
    filter: drop-shadow(-3px 5px 0 var(--c-shadow));
  }
  :global(.tb--tutor:has(~ .over .frame) .slot.selected::after),
  :global(.tb--tutor:has(~ .over .frame) .mydeck.is-hint::after) {
    display: none;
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
    .frame__gold {
      animation: blink 900ms steps(1) infinite;
    }
    @keyframes blink {
      50% {
        stroke: var(--gold-100);
      }
    }
  }
</style>
