<!--
  KindTag: the kind of a power up as a tag (`.tag` in src/styles/pixel.css): the badge, the word and a colour,
  so the kind is never told by colour alone. Red is Ataque, blue is Defensa, gold is Ventaja.

  Props
    kind   the kind.
-->
<script lang="ts" module>
  import type { PowerKind } from '../../../engine/types';

  const TONE: Record<PowerKind, string> = { ataque: 'red', defensa: 'blue', ventaja: 'gold' };
</script>

<script lang="ts">
  import { i18n } from '../../../lib/i18n.svelte';

  let { kind }: { kind: PowerKind } = $props();
</script>

<span class="tag tag--{TONE[kind]}">
  <svg class="badge" viewBox="0 0 14 14" shape-rendering="crispEdges" focusable="false" aria-hidden="true"><use href="#pk-{kind}" /></svg>
  {i18n.t.kinds[kind]}
</span>

<style>
  .tag {
    flex: none;
    white-space: nowrap;
  }
  .badge {
    display: block;
    flex: none;
    width: calc(var(--px) * 14);
    height: calc(var(--px) * 14);
  }
</style>
