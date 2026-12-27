<!--
  PowerIcon: a power up in its frame. The frame says the kind by its shape and colour, and the badge on the corner
  says it again. The drawings and their timing come from Pixelorama (powerStrip.ts).

  Nothing moves while idle. It plays `pick` once when it is pressed or chosen (the button around it is clicked, or
  its `aria-pressed` turns true) and when its power up is used, by click or by key, before it settles into `spent`;
  and `back` once when it is recovered, even if it is put on the screen that way. With "reduce motion" every state
  is a still drawing.

  Props
    id        the power up.
    status    ready, spent, or recovered: just back after a Chin, with its mark.
    size      sm 44, md 60 or lg 76 art pixels a side; one is `--px` CSS pixels.
    still     never plays anything.
    wait      ms before a recovered one plays its return, for whoever shows it late.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { POWER_KIND, type PowerId } from '../engine/types';
  import { clip, iconMove, nineSlice, onPress, playClip, reducedMotion, strip, stripStyle, type PowerState } from './powerStrip';

  /** The frame, and how many times its own size the icon is drawn inside: always a whole number. */
  const SIZES = { sm: { side: 44, zoom: 1 }, md: { side: 60, zoom: 1 }, lg: { side: 76, zoom: 2 } } as const;
  const FRAME = strip('frame');

  let {
    id,
    status = 'ready',
    size = 'sm',
    still = false,
    wait = 0,
  }: { id: PowerId; status?: PowerState; size?: keyof typeof SIZES; still?: boolean; wait?: number } = $props();

  let root: HTMLElement;
  let drawing: HTMLElement;
  let playing = $state<'pick' | 'back' | null>(null);
  let running: Animation | null = null;

  const kind = $derived(POWER_KIND[id]);
  const side = $derived(SIZES[size].side);
  /** A used one still looks ready while its pick plays. */
  const spent = $derived(status === 'spent' && playing !== 'pick');
  const frame = $derived(spent ? 'spent' : kind);
  const art = $derived(clip(id, spent ? 'spent' : 'ready'));

  function stop() {
    running?.cancel();
    running = playing = null;
  }
  function play(tag: 'pick' | 'back') {
    // Pressed, chosen and used may all come from the same click: it is one pick.
    if (still || reducedMotion() || (tag === 'pick' && playing === 'pick')) return;
    stop();
    const now = playClip(drawing, clip(id, tag), { delay: tag === 'back' ? wait : 0, fill: 'backwards' });
    running = now;
    playing = tag;
    now.onfinish = () => running === now && stop();
  }

  let drawn: PowerId | null = null;
  let before: PowerState | null = null;
  $effect(() => {
    const now = status;
    const which = id;
    untrack(() => {
      if (which !== drawn) {
        stop();
        before = null;
      }
      const move = iconMove(before, now);
      drawn = which;
      before = now;
      if (move) play(move);
    });
  });
  $effect(() => {
    const off = onPress(root, () => status !== 'spent' && play('pick'));
    return () => {
      off();
      running?.cancel();
    };
  });
</script>

<span
  class="pu"
  class:spent
  bind:this={root}
  style="--side:{side};--zoom:{SIZES[size].zoom}"
  aria-hidden="true"
  data-id={id}
  data-kind={kind}
  data-state={status}
  data-frame={frame}
>
  <span class="frame">
    {#each nineSlice(side) as p}
      <i
        style='background-image:url("{FRAME.src}");--x:{p.x};--y:{p.y};--w:{p.w};--h:{p.h};--sx:{p.sx + clip('frame', frame).first * FRAME.w};--sy:{p.sy};--sheet:{FRAME.w * FRAME.frames}'
      ></i>
    {/each}
  </span>
  <span class="art" bind:this={drawing} style={stripStyle(art.strip, art.first)}></span>
  <svg class="badge" viewBox="0 0 14 14" shape-rendering="crispEdges"><use href="#pk-{kind}" /></svg>
  {#if status === 'recovered'}
    <svg class="mark" viewBox="0 0 14 14" shape-rendering="crispEdges"><use href="#p-recover" /></svg>
  {/if}
</span>

<style>
  /* One art pixel is `--px` screen pixels: 1 on a phone, 2 on a wide screen. */
  .pu {
    --a: var(--px, 1px);
    position: relative;
    display: block;
    flex: none;
    width: calc(var(--a) * var(--side));
    height: calc(var(--a) * var(--side));
    image-rendering: pixelated;
  }
  /* Used up: it lies flat on the table, without its shadow. */
  .spent {
    translate: 0 calc(var(--a) * 2);
  }
  .frame,
  .frame i,
  .art,
  .badge,
  .mark {
    position: absolute;
    display: block;
  }
  .frame {
    inset: 0;
    filter: drop-shadow(calc(var(--a) * 3) calc(var(--a) * 3) 0 var(--ink-0));
  }
  .spent .frame {
    filter: none;
  }
  .frame i {
    left: calc(var(--a) * var(--x));
    top: calc(var(--a) * var(--y));
    width: calc(var(--a) * var(--w));
    height: calc(var(--a) * var(--h));
    background-repeat: no-repeat;
    background-size: calc(var(--a) * var(--sheet)) auto;
    background-position: calc(var(--a) * var(--sx) * -1) calc(var(--a) * var(--sy) * -1);
  }
  .art {
    --art-side: calc(var(--a) * var(--zoom) * 32);
    left: calc((var(--a) * var(--side) - var(--art-side)) / 2);
    top: calc((var(--a) * var(--side) - var(--art-side)) / 2);
    width: var(--art-side);
    height: var(--art-side);
    background-repeat: no-repeat;
  }
  .badge,
  .mark {
    width: calc(var(--a) * 14);
    height: calc(var(--a) * 14);
    overflow: visible;
  }
  .badge {
    left: calc(var(--a) * (var(--side) - 8));
    top: calc(var(--a) * -6);
  }
  .mark {
    left: calc(var(--a) * -5);
    top: calc(var(--a) * (var(--side) - 9));
  }
</style>
