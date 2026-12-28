<!--
  Rising: small square specks that go up inside a drawing, over and over: the bubbles of a glass or the smoke of a
  cigarette. It lies over its parent, which must be positioned and sets --u, the size of one art pixel. Decoration
  only; under "reduce motion" there is nothing.

  Props
    specks  where each one starts, in art pixels from the left and from the bottom of the parent, how many it climbs
            and how long it takes. They set off at different times.
    colour  of the specks.
    sway    true = it drifts to the sides and grows as it climbs, like smoke.
-->
<script lang="ts">
  export interface Speck {
    x: number;
    y: number;
    rise: number;
    ms: number;
    /** Side of the speck, in art pixels. 1 when absent. */
    size?: number;
  }
  let { specks, colour = 'var(--bone-100)', sway = false }: { specks: Speck[]; colour?: string; sway?: boolean } = $props();
</script>

<span class={['rising', sway && 'rising--sway']} style:color={colour} aria-hidden="true">
  {#each specks as { x, y, rise, ms, size = 1 }, i (i)}
    <i style:--size={size} style:--x={x} style:--y={y} style:--rise={rise} style:--ms="{ms}ms" style:--wait="{(-ms * i) / specks.length}ms"></i>
  {/each}
</span>

<style>
  .rising {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  i {
    display: none;
    position: absolute;
    left: calc(var(--x) * var(--u));
    bottom: calc(var(--y) * var(--u));
    width: calc(var(--size) * var(--u));
    height: calc(var(--size) * var(--u));
    background: currentColor;
  }
  @media (prefers-reduced-motion: no-preference) {
    i {
      display: block;
      animation: rise var(--ms) steps(var(--rise), end) var(--wait) infinite;
    }
    @keyframes rise {
      to {
        translate: 0 calc(var(--rise) * var(--u) * -1);
      }
    }
    .rising--sway i {
      animation:
        rise var(--ms) steps(var(--rise), end) var(--wait) infinite,
        drift var(--ms) steps(1, end) var(--wait) infinite;
    }
    @keyframes drift {
      0% {
        margin-left: 0;
        opacity: 0.7;
      }
      25% {
        margin-left: calc(var(--u) * 1);
        opacity: 0.6;
      }
      50% {
        margin-left: 0;
        opacity: 0.45;
        box-shadow: var(--u) 0 0 0 currentColor;
      }
      75% {
        margin-left: calc(var(--u) * -1);
        opacity: 0.25;
        box-shadow:
          var(--u) 0 0 0 currentColor,
          0 calc(var(--u) * -1) 0 0 currentColor;
      }
    }
  }
</style>
