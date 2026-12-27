<!--
  KindTag: the kind of a power up as a tag (`.tag` in src/styles/pixel.css): the badge, the word and a colour,
  so the kind is never told by colour alone. Red is Ataque, blue is Defensa, gold is Ventaja.
  The three are the same rectangle in either language: the width does not follow the word.

  Props
    kind    the kind.
    block   true = fills the width and the height of a touch target (the jump buttons of the catalogue).
-->
<script lang="ts" module>
  import type { PowerKind } from '../../../engine/types';

  const TONE: Record<PowerKind, string> = { ataque: 'red', defensa: 'blue', ventaja: 'gold' };
</script>

<script lang="ts">
  import { i18n } from '../../../lib/i18n.svelte';

  let { kind, block = false }: { kind: PowerKind; block?: boolean } = $props();
</script>

<span class="tag tag--{TONE[kind]} kind" class:kind--block={block}>
  <svg class="badge" viewBox="0 0 14 14" shape-rendering="crispEdges" focusable="false" aria-hidden="true"><use href="#pk-{kind}" /></svg>
  {i18n.t.kinds[kind]}
</span>

<style>
  .kind {
    flex: none;
    justify-content: center;
    width: calc(4em + var(--px) * 34);
    height: calc(var(--px) * 28);
    white-space: nowrap;
  }
  .kind--block {
    width: 100%;
    height: var(--h-ctl);
    padding-inline: var(--s-4);
  }
  .badge {
    display: block;
    flex: none;
    width: calc(var(--px) * 14);
    height: calc(var(--px) * 14);
  }
</style>
