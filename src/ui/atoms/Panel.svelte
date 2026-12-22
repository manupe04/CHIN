<!--
  Panel: a wood plank, or a chalkboard in a wood frame. The look is `.panel` / `.panel--chalk` in
  src/styles/pixel.css; this component only picks the element and the title.

  Props
    chalk   true = chalkboard (slate and chalk text). Default: wood plank.
    title   optional gold plaque title (`.panel__title`), rendered as an <h2>.
    tag     the element: 'div' (default), 'section', 'article', 'li', 'p' or 'fieldset'.
    class   extra classes: your own layout class and, on the wall, the placement (`at`, `at--c`).
    label   accessible name (aria-label), for a panel that is a group or a region.
    children  the content.

  Text on wood uses --c-text, never the muted tone (4.4:1 on wood).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    chalk = false,
    title = undefined,
    tag = 'div',
    class: cls = '',
    label = undefined,
    children,
  }: {
    chalk?: boolean;
    title?: string;
    tag?: 'div' | 'section' | 'article' | 'li' | 'p' | 'fieldset';
    class?: string;
    label?: string;
    children: Snippet;
  } = $props();
</script>

<svelte:element this={tag} class="panel {cls}" class:panel--chalk={chalk} aria-label={label}>
  {#if title}<h2 class="panel__title">{title}</h2>{/if}
  {@render children()}
</svelte:element>
