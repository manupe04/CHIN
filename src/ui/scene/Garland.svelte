<!--
  Garland: pennants on a cord tied at both ends, so it sags in a parabola between its two nails. Everything is drawn
  in art pixels: the cord is stepped like the rest of the art, and each pennant hangs from the cord at its centre.
  Decoration only.

  Props
    names   the pennants, from left to right (PNG files in assets/pixel/scenery/wall/, 32 x 48).
    width   from nail to nail, in art pixels. A narrower parent shortens the cord, down to the pennants side by side.
    sag     how far the middle of the cord falls, in art pixels.
-->
<script lang="ts">
  import { cordAt, cordPath } from './cord';

  let { names, width, sag = 12 }: { names: string[]; width: number; sag?: number } = $props();

  const W = 32;
  const H = 48;
  const found = import.meta.glob('../../assets/pixel/scenery/wall/pennant-*.png', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>;
  const art = (name: string) => found[`../../assets/pixel/scenery/wall/${name}.png`];

  let room = $state(0); // CSS width of the parent
  let hundred = $state(0); // CSS width of 100 art px, that is 100 * --art
  const long = $derived(
    room && hundred ? Math.max(names.length * (W + 1), Math.min(width, Math.floor((room * 100) / hundred))) : width,
  );
  const step = $derived(long / names.length);
  const pennants = $derived(
    names.map((name, i) => {
      const middle = Math.round(step * (i + 0.5));
      return { name, x: middle - W / 2, y: cordAt(middle, long, sag) };
    }),
  );
  const cord = $derived(cordPath(long, sag));
</script>

<div class="room" aria-hidden="true" bind:clientWidth={room}><i class="ruler" bind:clientWidth={hundred}></i></div>
<div class="garland" aria-hidden="true" style:--gw={long} style:--gh={sag + H}>
  <svg viewBox="0 0 {long} {sag + 4}" shape-rendering="crispEdges" style:--h={sag + 4}>
    <path class="garland__shade" d={cord} transform="translate(0 1)" />
    <path class="garland__cord" d={cord} />
    <path class="garland__shade" d="M0 0h4v4h-4zM{long - 4} 0h4v4h-4z" />
    <path class="garland__nail" d="M1 1h2v2h-2zM{long - 3} 1h2v2h-2z" />
  </svg>
  {#each pennants as { name, x, y } (name)}
    <img src={art(name)} alt="" style:--w={W} style:--h={H} style:--x={x} style:--y={y} />
  {/each}
</div>

<style>
  .room {
    align-self: stretch;
    height: 0;
  }
  .ruler {
    position: absolute;
    visibility: hidden;
    width: calc(100px * var(--art));
    height: 0;
  }
  .garland {
    position: relative;
    flex: none;
    width: calc(var(--gw) * 1px * var(--art));
    height: calc(var(--gh) * 1px * var(--art));
  }
  .garland svg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: calc(var(--h) * 1px * var(--art));
  }
  .garland img {
    position: absolute;
    left: calc(var(--x) * 1px * var(--art));
    top: calc(var(--y) * 1px * var(--art));
    width: calc(var(--w) * 1px * var(--art));
    height: calc(var(--h) * 1px * var(--art));
    filter: drop-shadow(calc(2px * var(--art)) calc(3px * var(--art)) 0 var(--c-shadow));
  }
  .garland__cord {
    fill: var(--bone-400);
  }
  .garland__shade {
    fill: var(--ink-0);
  }
  .garland__nail {
    fill: var(--brass-300);
  }
</style>
