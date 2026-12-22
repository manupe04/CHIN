<!--
  Stars: a Rival's level as five pixel stars (full, half, empty), 11 ap each. The number is always given in words
  too, so the level never depends on the drawing.

  Props
    value   the level, 0 to `max`, in halves (1.5, 2.5, 3.5).
    max     number of stars, default 5.
    label   what a screen reader hears instead of the stars, for example "Nivel 1,5 de 5".
    children  optional: text shown after the stars (the mockups' `.rival__score`, "Nivel 1,5 de 5").
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';

  let { value, max = 5, label = undefined, children = undefined }: { value: number; max?: number; label?: string; children?: Snippet } =
    $props();

  /** Each star, rounded to the nearest half. */
  const stars = $derived(
    Array.from({ length: max }, (_, i) => {
      const fill = Math.round(Math.max(0, Math.min(1, value - i)) * 2) / 2;
      return fill === 1 ? 'star-full' : fill === 0.5 ? 'star-half' : 'star-empty';
    }),
  );
</script>

<span class="rival__stars" role={label ? 'img' : undefined} aria-label={label}>
  {#each stars as name, i (i)}<Icon {name} />{/each}
  {#if children}<span class="rival__score" aria-hidden={label ? 'true' : undefined}>{@render children()}</span>{/if}
</span>
