<!--
  Logo: CHIN CHIN, whose two I are toasting glasses, with the wine alive: bubbles climb inside each glass, leave over
  the rim, grow on their way up and burst. It is 240 x 84 art pixels, at the --logo of BarScene.

  The three marks drawn over each glass (small bubble, big bubble, spark) are the three ages of one bubble. While
  things move, the picture is cut at the rim and those marks, taken from the same picture, do the climbing; the
  bubbles drawn still in the wine are painted over. Under "reduce motion" the picture is shown whole, as it was drawn.

  Props
    label  accessible name.
-->
<script lang="ts">
  import logo from '../../assets/pixel/brand/logo-chin-chin.png';
  import Glint from '../motion/Glint.svelte';
  import Rising, { type Speck } from '../motion/Rising.svelte';

  let { label }: { label: string } = $props();

  /** `x`: where a bubble leaves the glass; `way`: the side it drifts to; `ms`: how long it lives; the rest, columns of the marks in the picture. */
  const GLASSES = [
    { side: 'left', x: 67, way: 1, ms: 3600, small: 68, big: 74, spark: 80 },
    { side: 'right', x: 190, way: -1, ms: 4100, small: 189, big: 182, spark: 176 },
  ];
  /** Bubbles in the air over a glass. They keep the same pace, spaced as in the drawing, so none runs into another. */
  const AIR = 3;
  /** How far to the side each one ends. */
  const DRIFT = 12;
  const WINE: Speck[] = [
    { x: 69, y: 37, rise: 19, ms: 2300 },
    { x: 71, y: 34, rise: 21, ms: 3100, size: 2 },
    { x: 73, y: 37, rise: 19, ms: 2700 },
    { x: 187, y: 37, rise: 19, ms: 2600 },
    { x: 189, y: 34, rise: 21, ms: 3300, size: 2 },
    { x: 191, y: 37, rise: 19, ms: 2200 },
  ];
</script>

<div class="logo" style:--art-url="url({logo})">
  {#each GLASSES as { side, x, way, ms, small, big, spark }, g (side)}
    {#each { length: AIR }, i (i)}
      <i
        class="air"
        style:--x={x - (way < 0 ? 3 : 0)}
        style:--drift={way * DRIFT}
        style:--turns={DRIFT}
        style:--ms="{ms}ms"
        style:--wait="{-ms * (i / AIR + g * 0.17)}ms"
        style:--small={small}
        style:--big={big}
        style:--spark={spark}
        aria-hidden="true"
      ></i>
    {/each}
  {/each}
  <img src={logo} alt={label} />
  <i class="still still--left" aria-hidden="true"></i>
  <i class="still still--right" aria-hidden="true"></i>
  <Rising specks={WINE} colour="var(--gold-100)" />
  <Glint x={13} y={30} every={8} wait={1.5} />
  <Glint x={217} y={30} every={8} wait={5} />
</div>

<style>
  .logo {
    --u: calc(1px * var(--logo));
    position: relative;
    width: calc(240 * var(--u));
    height: calc(84 * var(--u));
    line-height: 0;
  }
  img {
    position: relative;
    width: 100%;
    height: 100%;
  }
  .air,
  .still {
    display: none;
    position: absolute;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    /* From the rim down. */
    img {
      clip-path: inset(calc(16 * var(--u)) 0 0 0);
    }
    .air,
    .still {
      display: block;
    }
    /* The bubbles drawn in the wine, covered with its colour, a little past their edge:
       on phones the scale is not whole and a rim would show. */
    .still {
      top: calc(32 * var(--u));
      width: var(--u);
      height: var(--u);
      background: currentColor;
    }
    .still--left {
      left: calc(73 * var(--u));
      color: var(--gold-500);
      box-shadow:
        calc(var(--u) * -2) calc(var(--u) * 5) 0 calc(var(--u) * 0.3) currentColor,
        calc(var(--u) * -1) calc(var(--u) * 5) 0 calc(var(--u) * 0.3) currentColor,
        calc(var(--u) * -2) calc(var(--u) * 6) 0 calc(var(--u) * 0.3) currentColor,
        calc(var(--u) * -1) calc(var(--u) * 6) 0 calc(var(--u) * 0.3) currentColor,
        calc(var(--u) * -4) calc(var(--u) * 13) 0 calc(var(--u) * 0.3) currentColor;
    }
    .still--right {
      left: calc(186 * var(--u));
      color: var(--gold-600);
      box-shadow:
        calc(var(--u) * 2) calc(var(--u) * 5) 0 calc(var(--u) * 0.3) currentColor,
        calc(var(--u) * 3) calc(var(--u) * 5) 0 calc(var(--u) * 0.3) currentColor,
        calc(var(--u) * 2) calc(var(--u) * 6) 0 calc(var(--u) * 0.3) currentColor,
        calc(var(--u) * 3) calc(var(--u) * 6) 0 calc(var(--u) * 0.3) currentColor,
        calc(var(--u) * 4) calc(var(--u) * 13) 0 calc(var(--u) * 0.3) currentColor;
    }
    /* It starts behind the glass, which is drawn over it, and climbs 16 art pixels to the top of the picture. */
    .air {
      left: calc(var(--x) * var(--u));
      top: calc(17 * var(--u));
      background: var(--art-url) 0 0 / calc(240 * var(--u)) calc(84 * var(--u)) no-repeat;
      image-rendering: pixelated;
      animation:
        logo-climb var(--ms) steps(16, end) var(--wait) infinite,
        logo-drift var(--ms) steps(var(--turns), end) var(--wait) infinite,
        logo-age var(--ms) steps(1, end) var(--wait) infinite;
    }
    @keyframes logo-climb {
      85%,
      100% {
        translate: 0 calc(var(--u) * -16);
      }
    }
    @keyframes logo-drift {
      85%,
      100% {
        margin-left: calc(var(--drift) * var(--u));
      }
    }
    @keyframes logo-age {
      0% {
        width: calc(4 * var(--u));
        height: calc(4 * var(--u));
        background-position: calc(var(--small) * var(--u) * -1) calc(11 * var(--u) * -1);
      }
      45% {
        width: calc(6 * var(--u));
        height: calc(6 * var(--u));
        background-position: calc(var(--big) * var(--u) * -1) calc(8 * var(--u) * -1);
      }
      85% {
        width: calc(5 * var(--u));
        height: calc(5 * var(--u));
        background-position: calc(var(--spark) * var(--u) * -1) calc(2 * var(--u) * -1);
      }
      93%,
      100% {
        width: 0;
        height: 0;
      }
    }
  }
</style>
