<!--
  PowerFx: what a power up does, drawn over the table for under a second (table/powerFx.ts says which, where and
  when). The icon of the power up first crosses from who used it, then its strip plays once, centred on what it hits,
  and is gone the moment its last frame has had its time. The drawing and its timing come from Pixelorama
  (powerStrip.ts). It takes no pointer and no focus, it is silent for screen readers (the table says it in words),
  and the table does not mount it under "reduce motion".

  Props
    fx       the effect (powerFx.ts).
    from     where the icon comes from, in px from the table's top left corner; null when it simply turns up.
    at       centre and size of what it lands on, and how far toward the Montones it may reach.
    paused   holds it where it is.
    ondone   it is over.
-->
<script lang="ts">
  import { clip, clipFrames, stripStyle } from '../powerStrip';
  import { fxClip, fxScale, fxTop, type FxLimit, type PowerFx } from './powerFx';

  type Point = { x: number; y: number };
  let {
    fx,
    from,
    at,
    paused,
    ondone,
  }: { fx: PowerFx; from: Point | null; at: Point & { w: number; h: number; limit: FxLimit | null }; paused: boolean; ondone: () => void } = $props();

  let drawing: HTMLElement;
  let running = $state.raw<Animation>();

  const played = $derived(fxClip(fx.kind));
  const k = $derived(fxScale(played.strip, at, fx.at.zone));
  /** What crosses: the Escudo only ever stops an Estocada, so that is what flies into it. */
  const thrown = $derived(fx.kind === 'guard' ? 'estocada' : fx.kind);
  const icon = $derived(clip(thrown, 'ready'));

  /** A frame of the art on what it hits, on whole pixels. */
  const box = ({ w, h }: { w: number; h: number }) =>
    `left:${Math.round(at.x - (w * k) / 2)}px;top:${fxTop(at, h * k)}px;width:${w * k}px;height:${h * k}px`;

  $effect(() => {
    // Hidden before and after: only the frames themselves can be seen.
    const frames = clipFrames(played).map((frame) => ({ ...frame, visibility: 'visible' }));
    const now = drawing.animate(frames, { duration: played.total, delay: fx.delay + fx.trip });
    now.onfinish = () => ondone();
    running = now;
    return () => now.cancel();
  });
  $effect(() => {
    if (!running || running.playState === 'finished') return;
    if (paused) running.pause();
    else running.play();
  });
</script>

<div class="pfx" data-fx={fx.kind} aria-hidden="true">
  {#if from && fx.trip}
    <span
      class="trip"
      class:turn={thrown === 'estocada' && fx.who === 1}
      style="{box(icon.strip)};{stripStyle(icon.strip, icon.first)};--dx:{Math.round(from.x - at.x)}px;--dy:{Math.round(from.y - at.y)}px;--trip:{fx.trip}ms;--delay:{fx.delay}ms"
    ></span>
  {/if}
  <span class="play" class:turn={fx.turn} bind:this={drawing} style="{box(played.strip)};{stripStyle(played.strip, played.first)}"></span>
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
  .trip,
  .play {
    position: absolute;
    display: block;
    background-repeat: no-repeat;
    visibility: hidden;
  }
  .turn {
    scale: -1;
  }
  /* Four held steps, the last one short of the target: that is where the effect takes over. */
  .trip {
    animation: pfx-trip var(--trip) steps(4, end) var(--delay);
  }
  @keyframes pfx-trip {
    from {
      visibility: visible;
      translate: var(--dx) var(--dy);
    }
    to {
      visibility: visible;
      translate: 0 0;
    }
  }
</style>
