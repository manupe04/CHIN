<!--
  Motes: the air of the room, with the light of the lamp going a little up and down and specks of dust floating in
  it. It fills its parent, which must be positioned. Decoration only; under "reduce motion" there is nothing.

  Props
    lamp   false = only the dust, for a screen with no lamp drawn.
-->
<script lang="ts">
  let { lamp = true }: { lamp?: boolean } = $props();

  /** Spread by hand: across and down in %, seconds to float up, and whether it goes left or right. */
  const DUST = [
    [6, 78, 19, 1],
    [17, 42, 23, -1],
    [28, 90, 17, 1],
    [39, 60, 26, 1],
    [48, 84, 21, -1],
    [57, 36, 24, 1],
    [66, 70, 18, -1],
    [76, 52, 22, 1],
    [85, 88, 20, -1],
    [94, 46, 25, -1],
  ];
</script>

<div class="motes" aria-hidden="true">
  {#if lamp}<span class="lamp"></span>{/if}
  {#each DUST as [x, y, s, side], i (i)}
    <i style:left="{x}%" style:top="{y}%" style:--s="{s}s" style:--wait="{-(s * i * 0.37) % s}s" style:--side={side}></i>
  {/each}
</div>

<style>
  .motes {
    --mote: 2px;
    display: none;
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .lamp {
    position: absolute;
    inset: 0;
    background: radial-gradient(50% 55% at 50% 40%, var(--c-glow), transparent);
  }
  i {
    position: absolute;
    width: var(--mote);
    height: var(--mote);
    background: var(--gold-100);
    opacity: 0;
  }
  /* A tablet or a computer. */
  @media (min-height: 561px) {
    .motes {
      --mote: 4px;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .motes {
      display: block;
    }
    .lamp {
      animation: lamp 7s steps(1, end) infinite;
    }
    /* Uneven, like an old bulb, and never a flash. */
    @keyframes lamp {
      0%,
      100% {
        opacity: 0.2;
      }
      18% {
        opacity: 0.4;
      }
      34% {
        opacity: 0.65;
      }
      52% {
        opacity: 0.9;
      }
      63% {
        opacity: 0.7;
      }
      70% {
        opacity: 0.85;
      }
      84% {
        opacity: 0.45;
      }
    }
    /* 60 steps of its own size up and 12 to a side. */
    i {
      animation:
        float var(--s) steps(60, end) var(--wait) infinite,
        aside var(--s) steps(12, end) var(--wait) infinite,
        shine var(--s) steps(8, end) var(--wait) infinite;
    }
    @keyframes float {
      to {
        translate: 0 calc(var(--mote) * -60);
      }
    }
    @keyframes aside {
      to {
        margin-left: calc(var(--side) * var(--mote) * 12);
      }
    }
    @keyframes shine {
      0%,
      100% {
        opacity: 0;
      }
      30%,
      70% {
        opacity: 0.45;
      }
    }
  }
</style>
