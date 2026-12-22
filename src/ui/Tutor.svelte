<!--
  Tutor: the Mozo guiding a lesson over the table (design/pixel/tutorial.html, frames B1 to B3). A chalkboard on
  the wall above the Rival says what to do, and the cue marks it on the table: a gold ring on the thing to act on,
  a pixel arrow bobbing over it and a word; when the step is a drag, a second ring marks where the card goes.

  It lives inside the same scene frame as Table.svelte and finds the pieces by the classes of its selector
  contract (`.myhand .slot[data-slot]`, `.pile[data-pile]`, `.mydeck`, `.chinbtn`, `.power`). What it measures on
  screen is turned into frame pixels by table/flight.ts, because the frame may be scaled by the fit rule.

  Props
    index, total   which lesson of the chapter this is (0-based) and how many there are.
    onnext         the lesson is done and the person asks for the next one.
    onexit         leave the tutorial.
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import { session } from '../game/session.svelte';
  import { cueFor, tutorialText, type Cue } from '../game/tutorial';
  import { i18n } from '../lib/i18n.svelte';
  import Btn from './Btn.svelte';
  import Portrait from './atoms/Portrait.svelte';
  import { MOZO } from './mozo';
  import { POINTER } from './table/art';
  import { ap, place, snap } from './table/flight';

  let { index, total, onnext, onexit }: { index: number; total: number; onnext: () => void; onexit: () => void } = $props();

  const t = $derived(i18n.t);
  const tu = $derived(session.tutor!);
  const words = $derived(tutorialText(i18n.lang).lessons[tu.lesson.id]);
  const step = $derived(tu.lesson.steps[Math.min(tu.step, tu.lesson.steps.length - 1)]);
  const line = $derived(tu.done ? words.done : words.say[step.line ?? 0]);

  /** Copy the guide needs and the dictionary does not have yet (see the T8 report). */
  const MISSING = {
    es: { exit: 'Salir', thisOne: 'Esta', tapHere: 'Tocá acá' },
    en: { exit: 'Leave', thisOne: 'This one', tapHere: 'Tap here' },
  };
  const extra = $derived(MISSING[i18n.lang]);

  /**
   * The hint shows up when the person does something else, and goes away by itself. The timer lives outside the
   * effect on purpose: the effect runs again whenever the lesson state is replaced, and cancelling the timer there
   * left the hint of one lesson showing at the start of the next.
   */
  let hint = $state(false);
  let seenMiss = 0;
  let hintTimer = 0;
  $effect(() => {
    const miss = tu.miss;
    if (miss === seenMiss) return;
    seenMiss = miss;
    clearTimeout(hintTimer);
    hint = miss > 0;
    if (hint) hintTimer = window.setTimeout(() => (hint = false), 4200);
  });
  onDestroy(() => clearTimeout(hintTimer));

  /** A box around a piece of the table, in frame pixels from the top-left of the frame. */
  interface Box {
    x: number;
    y: number;
    w: number;
    h: number;
  }
  /** The cue on the table: what to act on and, for a drag, where it goes. */
  let ghost = $state<{ kind: Cue['kind']; from: Box; to: Box | null; flip: boolean } | null>(null);
  /** Marks the top-left of the frame, to measure from. */
  let origin: HTMLElement;
  function locate() {
    const view = session.view;
    const cue = !tu.done && view ? cueFor(step, view) : null;
    if (!cue) return (ghost = null);
    const box = (sel: string): Box | null => {
      const el = document.querySelector(sel);
      if (!el) return null;
      // The ring is drawn 4 ap outside the piece, on the art grid.
      const p = place(el, origin);
      const w = snap(p.w) + ap(8);
      const h = snap(p.h) + ap(8);
      return { x: snap(p.x - w / 2), y: snap(p.y - h / 2), w, h };
    };
    const slot = (n: number) => box(`.myhand .slot[data-slot="${n}"]`);
    const from = cue.kind === 'drag' ? slot(cue.from) : box(cue.on === 'deck' ? '.mydeck' : cue.on === 'chin' ? '.chinbtn' : '.power');
    const to = cue.kind === 'drag' ? ('pile' in cue.to ? box(`.pile[data-pile="${cue.to.pile}"]`) : slot(cue.to.slot)) : null;
    // On the right half of the frame the word goes to the left of the arrow, so it never leaves the frame.
    const width = (origin.offsetParent as HTMLElement | null)?.clientWidth ?? 0;
    ghost = from && (cue.kind === 'tap' || to) ? { kind: cue.kind, from, to, flip: from.x + from.w / 2 > width / 2 } : null;
  }
  $effect(() => {
    // Located again when the table or the step changes, after the cards have finished moving.
    void session.view;
    void tu.step;
    void tu.done;
    ghost = null;
    const id = setTimeout(locate, 650);
    return () => clearTimeout(id);
  });
</script>

<svelte:window onresize={locate} />

<i class="origin" aria-hidden="true" bind:this={origin}></i>
{#if ghost}
  {@const a = ghost.from}
  <i class="cue ring" aria-hidden="true" style:left="{a.x}px" style:top="{a.y}px" style:width="{a.w}px" style:height="{a.h}px"></i>
  {#if ghost.to}
    {@const b = ghost.to}
    <i class="cue ring" aria-hidden="true" style:left="{b.x}px" style:top="{b.y}px" style:width="{b.w}px" style:height="{b.h}px"></i>
  {/if}
  <!-- The arrow stands over the middle of the piece and the word next to it, both above the ring. -->
  <span class="cue mark" aria-hidden="true" style:left="{a.x + a.w / 2}px" style:top="{a.y}px">
    <svg class="ptr" viewBox="0 0 16 17" shape-rendering="crispEdges">
      {#each POINTER as layer (layer.fill)}<path fill={layer.fill} d={layer.d} />{/each}
    </svg>
    <span class="tag tag--gold word" class:flip={ghost.flip}>{ghost.kind === 'drag' ? extra.thisOne : extra.tapHere}</span>
  </span>
{/if}

<aside class="coach panel panel--chalk" aria-label={t.tutorial}>
  <Portrait recipe={MOZO} size="sm" class="coach__av" />
  <div class="coach__who">
    <h3 class="coach__title">{words.title}</h3>
    <p class="coach__step">
      {t.tutStep(index + 1, total)}
      <span class="pips" aria-hidden="true">
        {#each Array(total) as _, k (k)}<i class:on={k < index || (k === index && tu.done)} class:now={k === index && !tu.done}></i>{/each}
      </span>
    </p>
  </div>
  <div class="coach__exit"><Btn onclick={onexit} label={t.tutExit}>{extra.exit}</Btn></div>
  <div class="coach__say">
    {#key line}
      <p class="line" class:done={tu.done} aria-live="polite">{line}</p>
    {/key}
    {#if hint && !tu.done}
      <p class="err hint" role="status">{words.hint}</p>
    {/if}
  </div>
  {#if tu.done}
    <div class="coach__foot">
      <Btn variant="primary" onclick={onnext}>{index + 1 < total ? t.tutNext : t.tutFinish}</Btn>
    </div>
  {/if}
</aside>

<style>
  .origin {
    position: absolute;
    left: 0;
    top: 0;
  }

  /* Cues: a gold ring on the thing to act on, a pixel arrow and a word. Positions are frame pixels, measured. */
  .cue {
    position: absolute;
    z-index: 5;
    pointer-events: none;
  }
  .ring {
    box-sizing: border-box;
    box-shadow:
      0 0 0 var(--px) var(--ink-0),
      inset 0 0 0 calc(var(--px) * 2) var(--gold-500),
      inset 0 0 0 calc(var(--px) * 3) var(--ink-0);
  }
  .mark {
    width: 0;
    height: 0;
  }
  .ptr {
    position: absolute;
    left: calc(var(--px) * -8);
    top: calc(var(--px) * -21);
    display: block;
    width: calc(var(--px) * 16);
    height: calc(var(--px) * 17);
  }
  .word {
    position: absolute;
    left: calc(var(--px) * 14);
    top: calc(var(--px) * -30);
    margin: 0;
    white-space: nowrap;
  }
  .word.flip {
    left: auto;
    right: calc(var(--px) * 14);
  }
  @media (prefers-reduced-motion: no-preference) {
    .ptr {
      animation: bob 640ms steps(2) infinite alternate;
    }
    @keyframes bob {
      to {
        transform: translateY(calc(var(--px) * 4));
      }
    }
    .ring {
      animation: blink 800ms steps(1) infinite;
    }
    @keyframes blink {
      50% {
        box-shadow:
          0 0 0 var(--px) var(--ink-0),
          inset 0 0 0 calc(var(--px) * 2) var(--gold-100),
          inset 0 0 0 calc(var(--px) * 3) var(--ink-0);
      }
    }
  }

  /* The Mozo's box. Phone: a chalkboard on the wall above the Rival. Wide: one strip along the top of the room. */
  .coach {
    position: absolute;
    z-index: 6;
    left: calc(var(--px) * 8);
    top: calc(var(--px) * 6);
    width: calc(var(--px) * 374);
    box-sizing: border-box;
    padding: var(--s-8) var(--s-12) var(--s-12);
    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-areas:
      'av who exit'
      'say say say'
      'foot foot foot';
    gap: var(--s-8);
    align-items: center;
  }
  .coach :global(.btn) {
    margin: 0;
    padding: 0 var(--s-12);
  }
  .coach :global(.coach__av) {
    grid-area: av;
  }
  .coach__who {
    grid-area: who;
    min-width: 0;
  }
  .coach__title {
    margin: 0;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .coach__step {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--s-8);
    color: var(--chalk-dim);
  }
  .coach__exit {
    grid-area: exit;
  }
  .coach__say {
    grid-area: say;
    min-width: 0;
  }
  .line {
    margin: 0;
    color: var(--c-chalk);
  }
  .line.done {
    color: var(--gold-100);
  }
  .hint {
    margin-top: var(--s-6);
  }
  .coach__foot {
    grid-area: foot;
    display: grid;
  }
  .pips {
    display: inline-flex;
    gap: var(--s-2);
  }
  .pips i {
    display: block;
    width: calc(var(--px) * 8);
    height: calc(var(--px) * 8);
    background: var(--slate-700);
    box-shadow: var(--pix-outline);
  }
  .pips .on {
    background: var(--gold-500);
  }
  .pips .now {
    background: var(--bone-100);
    box-shadow:
      var(--pix-outline),
      0 0 0 calc(var(--px) * 2) var(--gold-500),
      0 0 0 calc(var(--px) * 3) var(--ink-0);
  }

  @media (orientation: landscape) {
    .coach {
      top: calc(var(--px) * 4);
      width: calc(var(--px) * 704);
      padding: var(--s-6) var(--s-12) var(--s-8);
      grid-template-areas:
        'av who exit'
        'av say foot';
      column-gap: var(--s-12);
      row-gap: var(--s-2);
    }
    .coach :global(.coach__av) {
      align-self: start;
    }
    .coach__who {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      column-gap: var(--s-16);
    }
    .coach__say {
      padding-right: var(--s-8);
    }
  }
</style>
