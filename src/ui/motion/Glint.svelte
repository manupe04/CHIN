<!--
  Glint: the light catching a piece of glass or paint for an instant, then nothing for a while. It lies over its
  parent, which must be positioned and sets --u, the size of one art pixel. Decoration only; under "reduce motion"
  there is nothing.

  Props
    x, y    the middle of it, in art pixels from the left and the top of the parent.
    every   seconds from one to the next.
    wait    seconds before the first one, so two of them never shine together.
-->
<script lang="ts">
  let { x, y, every = 6, wait = 0 }: { x: number; y: number; every?: number; wait?: number } = $props();
</script>

<i class="glint" style:--x={x} style:--y={y} style:--every="{every}s" style:--wait="{wait}s" aria-hidden="true"></i>

<style>
  .glint {
    display: none;
    position: absolute;
    left: calc(var(--x) * var(--u));
    top: calc(var(--y) * var(--u));
    width: var(--u);
    height: var(--u);
    color: var(--bone-100);
    background: currentColor;
    pointer-events: none;
    opacity: 0;
  }
  @media (prefers-reduced-motion: no-preference) {
    .glint {
      display: block;
      animation: glint var(--every) steps(1, end) var(--wait) infinite;
    }
    /* A dot, a cross, a longer cross and back. */
    @keyframes glint {
      0% {
        opacity: 1;
        box-shadow: none;
      }
      1.5%,
      5% {
        opacity: 1;
        box-shadow:
          var(--u) 0 currentColor,
          calc(var(--u) * -1) 0 currentColor,
          0 var(--u) currentColor,
          0 calc(var(--u) * -1) currentColor;
      }
      3% {
        opacity: 1;
        box-shadow:
          var(--u) 0 currentColor,
          calc(var(--u) * -1) 0 currentColor,
          0 var(--u) currentColor,
          0 calc(var(--u) * -1) currentColor,
          calc(var(--u) * 2) 0 currentColor,
          calc(var(--u) * -2) 0 currentColor,
          0 calc(var(--u) * 2) currentColor,
          0 calc(var(--u) * -2) currentColor;
      }
      6.5%,
      100% {
        opacity: 0;
        box-shadow: none;
      }
    }
  }
</style>
