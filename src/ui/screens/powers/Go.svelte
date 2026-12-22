<!--
  Go: the chevrons of the catalogue (design/pixel/powerups.html, symbols `go`, `go-l`, `go-on`), drawn on a
  2 art pixel grid and never scaled. They take the text colour.

  Props
    name   'go' (8 x 14, points right: "open this"), 'go-l' (8 x 14, points left: "back"),
           'go-on' (8 x 28, filled arrow: the row that is open).
    class  extra classes for the <svg>.
-->
<script lang="ts" module>
  const SHAPES = {
    go: { h: 14, d: 'M0 0h2v2h-2zM2 2h2v2h-2zM4 4h2v2h-2zM6 6h2v2h-2zM4 8h2v2h-2zM2 10h2v2h-2zM0 12h2v2h-2z' },
    'go-l': { h: 14, d: 'M6 0h2v2h-2zM4 2h2v2h-2zM2 4h2v2h-2zM0 6h2v2h-2zM2 8h2v2h-2zM4 10h2v2h-2zM6 12h2v2h-2z' },
    'go-on': { h: 28, d: 'M0 0h2v4h-2zM0 4h4v4h-4zM0 8h6v4h-6zM0 12h8v4h-8zM0 16h6v4h-6zM0 20h4v4h-4zM0 24h2v4h-2z' },
  } as const;
</script>

<script lang="ts">
  let { name, class: cls = '' }: { name: keyof typeof SHAPES; class?: string } = $props();

  const shape = $derived(SHAPES[name]);
</script>

<svg class="go {cls}" viewBox="0 0 8 {shape.h}" style:--gh={shape.h} shape-rendering="crispEdges" focusable="false" aria-hidden="true">
  <path fill="currentColor" d={shape.d} />
</svg>

<style>
  .go {
    display: block;
    flex: none;
    width: calc(var(--px) * 8);
    height: calc(var(--px) * var(--gh));
  }
</style>
