<!--
  Icon: one pixel glyph from glyphs.ts, drawn at 1 art pixel per cell (never scaled).

  Props
    name    'i-ok' | 'i-warn' | 'i-error' | 'i-info' (16 x 16, take the text colour), 'i-chevron' (6 x 11),
            'star-full' | 'star-half' | 'star-empty' (11 x 11, own colours).
    label   accessible name. Without it the icon is decorative (aria-hidden), which is the usual case: the word
            next to it carries the meaning.
    class   extra classes for the <svg> (for example `toast__icon`).
-->
<script lang="ts">
  import { GLYPHS, type GlyphName } from './glyphs';

  let { name, label = undefined, class: cls = '' }: { name: GlyphName; label?: string; class?: string } = $props();

  const glyph = $derived(GLYPHS[name]);
  const size = $derived(glyph.box.split(' ').slice(2).map(Number));
</script>

<svg
  class="glyph {cls}"
  viewBox={glyph.box}
  style:--gw={size[0]}
  style:--gh={size[1]}
  shape-rendering="crispEdges"
  focusable="false"
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
>
  {@html glyph.body}
</svg>

<style>
  .glyph {
    display: block;
    flex: none;
    width: calc(var(--px) * var(--gw));
    height: calc(var(--px) * var(--gh));
  }
</style>
