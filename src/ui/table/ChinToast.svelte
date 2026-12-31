<!--
  ChinToast: the cinematic of a Chin. Called well, two flutes come in from the sides, clink over the middle of the
  table with a splash and ¡CHIN! lands from the side of whoever called; then they leave so the Montones can be seen
  going to whoever takes them (the table moves those). Called wrong, there is no toast: one of those flutes tips over
  on the same spot, the wine runs out over the table and the words land under it as it hits.

  Who called is said on a plate lying on that side's own cards. What it means for the person is the light on the edges
  of the table: red when they take the Montones, gold when the Rival does, blue when an Escudo del Mozo stopped it;
  where the Montones go shows it too, and the table says it in words to a screen reader. With "reduce motion" a
  single still card and a still light say the same. It only draws; the beats are in chin.ts.
-->
<script lang="ts">
  import Portrait from '../atoms/Portrait.svelte';
  import Icon from '../atoms/Icon.svelte';
  import PowerIcon from '../PowerIcon.svelte';
  import type { Portrait as Recipe } from '../../avatar/avatar';
  import type { PowerId } from '../../engine/types';
  import { CHIN_BEATS, type ChinScene, type Side } from './chin';

  interface Who {
    recipe: Recipe;
    photo?: string | null;
  }

  let {
    scene,
    still,
    k,
    x,
    y,
    farY,
    nearY,
    title,
    lines,
    who,
    recovered = null,
  }: {
    scene: ChinScene;
    /** "Reduce motion": nothing moves. */
    still: boolean;
    /** Whole factor for the art of the cinematic. */
    k: number;
    /** The middle of the Montones. */
    x: number;
    y: number;
    /** Where the plate of each side lies: over its hand. */
    farY: number;
    nearY: number;
    /** The words of a wrong call, stamped. */
    title: string;
    /** Who called, and that an Escudo del Mozo stopped it. */
    lines: { call: string; blocked: string | null };
    who: Record<Side, Who>;
    recovered?: { text: string; power: PowerId | null } | null;
  } = $props();

  const beats = `--clink:${CHIN_BEATS.clink}ms;--shout:${CHIN_BEATS.shout}ms;--words:${CHIN_BEATS.words}ms;--sweep:${CHIN_BEATS.sweep}ms;--spill-hit:${CHIN_BEATS.spillHit}ms;--spill:${CHIN_BEATS.spill}ms;--spill-frames:${CHIN_BEATS.spillFrames}`;
</script>

{#snippet spilled()}
  <span class="ct-spill"><span class="ct-spill__wine"></span><span class="ct-spill__glass"></span></span>
{/snippet}

{#snippet said()}
  <Portrait recipe={who[scene.caller].recipe} photo={who[scene.caller].photo} size="sm" />
  <span class="ct-plate__text">
    <b>{lines.call}</b>
    {#if recovered}
      <span class="ct-plate__row">
        {#if recovered.power}<span class="ct-plate__power"><PowerIcon id={recovered.power} size="sm" status="recovered" wait={CHIN_BEATS.words} /></span>{/if}
        {recovered.text}
      </span>
    {/if}
    {#if lines.blocked}<span class="ct-plate__row ct-plate__blocked">{lines.blocked}</span>{/if}
  </span>
{/snippet}

<div class="ct" class:ct--bad={!scene.ok} class:ct--still={still} aria-hidden="true" data-light={scene.light} style="--k:{k};{beats}">
  <div class="ct-veil"></div>
  <div class="ct-light"></div>

  {#if still}
    <div class="ct-card" style="left:{x}px;top:{y}px">
      {#if scene.ok}<span class="ct-shout"></span>{:else}{@render spilled()}<span class="ct-stamp"><Icon name="i-error" />{title}</span>{/if}
      <div class="ct-plate">{@render said()}</div>
    </div>
  {:else}
    {#if scene.ok}
      <div class="ct-at" style="left:{x}px;top:{y - 36 * k}px">
        <span class="ct-flute ct-flute--left"></span>
        <span class="ct-flute ct-flute--right"></span>
        <span class="ct-splash"></span>
      </div>
      <div class="ct-at" style="left:{x}px;top:{y + 30 * k}px">
        <span class="ct-shout ct-shout--{scene.caller}"></span>
      </div>
    {:else}
      <div class="ct-at" style="left:{x}px;top:{y}px">{@render spilled()}</div>
      <div class="ct-at" style="left:{x}px;top:{y + 19 * k}px">
        <span class="ct-stamp ct-stamp--{scene.caller}"><Icon name="i-error" />{title}</span>
      </div>
    {/if}
    <div class="ct-plate" style="left:{x}px;top:{scene.caller === 'near' ? nearY : farY}px">{@render said()}</div>
  {/if}
</div>

<style>
  .ct {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  /* The hands step back into the dark; the Montones stay above it (see Table.svelte). */
  /* it runs past the safe areas to the edges of the screen, where the table clips it */
  .ct-veil {
    position: absolute;
    inset: -100px;
    z-index: 5;
    background: rgba(12, 6, 4, 0.6);
  }
  .ct[data-light='bad'] .ct-veil {
    background: rgba(66, 6, 14, 0.66);
  }
  /* What the Chin means for the person, on the very edges of the screen: a frame of 72 x 72 in slices of 24. */
  .ct-light {
    position: absolute;
    z-index: 5;
    top: calc(-1 * env(safe-area-inset-top, 0px));
    right: calc(-1 * env(safe-area-inset-right, 0px));
    bottom: calc(-1 * env(safe-area-inset-bottom, 0px));
    left: calc(-1 * env(safe-area-inset-left, 0px));
    border: calc(24px * var(--k)) solid transparent;
    border-image: url('../../assets/pixel/scenery/table/chin-edge-bad.png') 24 / calc(24px * var(--k)) repeat;
    image-rendering: pixelated;
  }
  .ct[data-light='good'] .ct-light {
    border-image-source: url('../../assets/pixel/scenery/table/chin-edge-good.png');
  }
  .ct[data-light='saved'] .ct-light {
    border-image-source: url('../../assets/pixel/scenery/table/chin-edge-saved.png');
  }
  .ct-at {
    position: absolute;
    z-index: 8;
    width: 0;
    height: 0;
  }
  .ct-flute,
  .ct-splash,
  .ct-shout {
    display: block;
    image-rendering: pixelated;
  }
  /* The rims meet at 0, 0 of their holder: 48.5 art px into the left frame and 3.5 into the right one. */
  .ct-flute {
    position: absolute;
    top: calc(-8px * var(--k));
    width: calc(52px * var(--k));
    height: calc(72px * var(--k));
    background: url('../../assets/pixel/scenery/table/chin-flutes.png') 0 0 / calc(104px * var(--k)) 100% no-repeat;
    filter: drop-shadow(calc(2px * var(--k)) calc(3px * var(--k)) 0 var(--c-shadow));
  }
  .ct-flute--left {
    right: calc(-3.5px * var(--k));
  }
  .ct-flute--right {
    left: calc(-3.5px * var(--k));
    background-position-x: calc(-52px * var(--k));
  }
  /* Five frames of 64 x 64, centred on the touch; hidden until there is one. */
  .ct-splash {
    position: absolute;
    left: calc(-32px * var(--k));
    top: calc(-34px * var(--k));
    width: calc(64px * var(--k));
    height: calc(64px * var(--k));
    background: url('../../assets/pixel/scenery/table/chin-splash.png') 0 0 / calc(320px * var(--k)) 100% no-repeat;
    visibility: hidden;
  }
  .ct-shout {
    position: absolute;
    left: calc(-51px * var(--k));
    top: calc(-22px * var(--k));
    width: calc(102px * var(--k));
    height: calc(45px * var(--k));
    background: url('../../assets/pixel/scenery/table/chin-shout.png') 0 0 / 100% 100% no-repeat;
    filter: drop-shadow(0 calc(3px * var(--k)) 0 var(--c-shadow));
  }
  /*
    The flute that tips over, frames of 120 x 88: the glass with what pours from it, over the wine on the table. The
    lying glass is centred on the Montones. At rest both show the last frame of the spill, the still of reduce motion.
  */
  .ct-spill {
    position: absolute;
    left: calc(-60px * var(--k));
    top: calc(-70px * var(--k));
    width: calc(120px * var(--k));
    height: calc(88px * var(--k));
  }
  .ct-spill__wine,
  .ct-spill__glass {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: calc(88px * var(--k));
    background: url('../../assets/pixel/scenery/table/chin-spill-wine.png') calc(-1080px * var(--k)) 0 / calc(1440px * var(--k)) 100% no-repeat;
    image-rendering: pixelated;
  }
  .ct-spill__glass {
    background-image: url('../../assets/pixel/scenery/table/chin-spill.png');
    background-size: calc(1200px * var(--k)) 100%;
    filter: drop-shadow(calc(2px * var(--k)) calc(3px * var(--k)) 0 var(--c-shadow));
  }
  .ct-stamp {
    box-sizing: border-box;
    position: absolute;
    left: 0;
    top: 11px;
    translate: -50% 0;
    display: flex;
    align-items: center;
    gap: var(--s-12);
    width: max-content;
    max-width: calc(100vw - 48px);
    padding: var(--s-4) var(--s-16);
    text-align: center;
    text-wrap: balance;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--red-700);
    background: var(--bone-200);
    box-shadow:
      0 0 0 3px var(--bone-200),
      0 0 0 8px var(--red-700),
      0 0 0 11px var(--ink-0),
      0 8px 0 11px var(--c-shadow);
  }
  .ct-stamp :global(.glyph) {
    flex: none;
    color: var(--red-700);
  }

  .ct-plate {
    box-sizing: border-box;
    position: absolute;
    z-index: 9;
    translate: -50% -50%;
    display: flex;
    align-items: center;
    gap: var(--s-12);
    width: max-content;
    max-width: calc(100% - 24px);
    padding: var(--s-8) var(--s-16) var(--s-8) var(--s-8);
    background: var(--wall-900);
    color: var(--bone-100);
    box-shadow:
      0 0 0 3px var(--gold-500),
      0 0 0 6px var(--ink-0),
      0 8px 0 6px var(--c-shadow);
  }
  .ct--bad .ct-plate {
    box-shadow:
      0 0 0 3px var(--red-500),
      0 0 0 6px var(--ink-0),
      0 8px 0 6px var(--c-shadow);
  }
  .ct-plate__text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .ct-plate b {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    text-wrap: balance;
  }
  .ct-plate__blocked {
    color: var(--blue-300);
  }
  .ct-plate__row {
    display: flex;
    align-items: center;
    gap: var(--s-8);
    font: 400 var(--fs-body) / 1.1 var(--font-text);
  }
  /* The small frame at its own size: the drawings never go under 1x. */
  .ct-plate__power {
    --px: 1px;
    flex: none;
  }
  .ct-card {
    position: absolute;
    z-index: 9;
    translate: -50% -50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-16);
    width: max-content;
    max-width: 100%;
  }
  /* Only the part of the frame the lying glass takes. */
  .ct-card .ct-spill {
    position: relative;
    left: 0;
    top: 0;
    height: calc(36px * var(--k));
  }
  .ct-card .ct-shout,
  .ct-card .ct-stamp {
    position: static;
    translate: 0 0;
  }
  /* Clear of its own frame, which is drawn outside the box. */
  .ct-card .ct-stamp {
    margin-block: var(--s-12);
  }
  .ct-card .ct-plate {
    position: static;
    translate: 0 0;
    max-width: calc(100vw - 32px);
  }

  @media (prefers-reduced-motion: no-preference) {
    .ct:not(.ct--still) .ct-veil {
      animation: ct-dim 180ms steps(3, end) both;
    }
    @keyframes ct-dim {
      from {
        opacity: 0;
      }
    }
    /* It lands with the call and beats once more; two in the whole pause, so it never flickers. */
    .ct:not(.ct--still) .ct-light {
      animation:
        ct-dim 120ms steps(2, end) var(--clink) both,
        ct-beat 420ms steps(1, end) var(--shout);
    }
    @keyframes ct-beat {
      45% {
        opacity: 0.45;
      }
      70% {
        opacity: 1;
      }
    }
    /* In fast, a kick back on the touch, a held toast, and out of the way before the Montones leave. */
    .ct-flute--left {
      --way: -1;
    }
    .ct-flute--right {
      --way: 1;
    }
    .ct-flute {
      animation:
        ct-in var(--clink) cubic-bezier(0.4, 0, 0.8, 0.7) both,
        ct-kick 240ms steps(4, end) var(--clink) forwards,
        ct-out 180ms cubic-bezier(0.5, 0, 1, 0.6) calc(var(--sweep) - 120ms) forwards;
    }
    @keyframes ct-in {
      from {
        translate: calc(var(--way) * (20vw + 36px * var(--k))) calc(14px * var(--k));
      }
    }
    @keyframes ct-kick {
      0% {
        translate: 0 0;
      }
      25% {
        translate: calc(var(--way) * 6px * var(--k)) calc(-2px * var(--k));
      }
      100% {
        translate: calc(var(--way) * 1px * var(--k)) 0;
      }
    }
    @keyframes ct-out {
      from {
        translate: calc(var(--way) * 1px * var(--k)) 0;
      }
      to {
        translate: calc(var(--way) * (50vw + 60px * var(--k))) calc(10px * var(--k));
      }
    }
    .ct-splash {
      animation: ct-splash 450ms steps(5, end) var(--clink);
    }
    @keyframes ct-splash {
      from {
        visibility: visible;
        background-position-x: 0;
      }
      to {
        visibility: visible;
        background-position-x: calc(-320px * var(--k));
      }
    }
    .ct-shout--near {
      --from: 1;
    }
    .ct-shout--far {
      --from: -1;
    }
    .ct:not(.ct--still) .ct-shout {
      animation:
        ct-land 200ms cubic-bezier(0.3, 0, 0.3, 1) var(--shout) both,
        ct-flash 120ms steps(1, end) calc(var(--shout) + 110ms);
    }
    @keyframes ct-land {
      0% {
        opacity: 0;
        translate: 0 calc(var(--from) * 60px * var(--k));
      }
      15% {
        opacity: 1;
      }
      60% {
        translate: 0 calc(var(--from) * -6px * var(--k));
      }
      100% {
        translate: 0 0;
      }
    }
    @keyframes ct-flash {
      0% {
        filter: brightness(1.6) drop-shadow(0 calc(3px * var(--k)) 0 var(--c-shadow));
      }
    }
    /* Over at once, then held; the glass is taken away and the puddle dries as the Montones start to leave. */
    .ct:not(.ct--still) .ct-spill__glass {
      animation:
        ct-spill var(--spill) steps(var(--spill-frames), jump-none) both,
        ct-spill-out 180ms cubic-bezier(0.5, 0, 1, 0.6) calc(var(--sweep) - 120ms) forwards;
    }
    .ct:not(.ct--still) .ct-spill__wine {
      animation:
        ct-spill var(--spill) steps(var(--spill-frames), jump-none) both,
        ct-spill-dry 180ms steps(3, start) calc(var(--sweep) - 120ms) forwards;
    }
    @keyframes ct-spill {
      from {
        background-position-x: 0;
      }
      to {
        background-position-x: calc(-1080px * var(--k));
      }
    }
    @keyframes ct-spill-out {
      to {
        translate: calc(-50vw - 70px * var(--k)) 0;
      }
    }
    @keyframes ct-spill-dry {
      from {
        background-position-x: calc(-1080px * var(--k));
      }
      to {
        background-position-x: calc(-1440px * var(--k));
      }
    }
    /* From the side of whoever called, like the good one: it is in place on the frame where the wine hits. */
    .ct-stamp--near {
      --from: 1;
    }
    .ct-stamp--far {
      --from: -1;
    }
    .ct:not(.ct--still) .ct-stamp {
      animation:
        ct-stamp 200ms cubic-bezier(0.3, 0, 0.3, 1) calc(var(--spill-hit) - 120ms) both,
        ct-stamp-flash 120ms steps(1, end) var(--spill-hit);
    }
    @keyframes ct-stamp {
      0% {
        opacity: 0;
        translate: -50% calc(var(--from) * 40px * var(--k));
      }
      15% {
        opacity: 1;
      }
      60% {
        translate: -50% calc(var(--from) * -4px * var(--k));
      }
      100% {
        translate: -50% 0;
      }
    }
    @keyframes ct-stamp-flash {
      0% {
        filter: brightness(1.4);
      }
    }
    .ct:not(.ct--still) .ct-plate {
      animation: ct-plate 150ms steps(3, end) var(--words) both;
    }
    @keyframes ct-plate {
      from {
        opacity: 0;
        margin-top: 12px;
      }
    }
  }
</style>
