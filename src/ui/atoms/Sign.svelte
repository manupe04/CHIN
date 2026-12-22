<!--
  Sign: the title lettering painted on the wall (bone letters, ink outline, red extrusion). There is ONE sign;
  its definition is `.sign` in src/styles/pixel.css, and this component only picks the element and the modifiers.

  Props
    size    'h1' (default: screen heading) | 'xl' (display size) | 'title' (the game title, Home only).
    tone    'bone' (default) | 'gold' | 'cold' (a defeat).
    tag     the element: 'h1' (default), 'h2' or 'p'.
    id      id of the element, to point `aria-labelledby` at it.
    class   extra classes, usually the placement: `at at--c my-sign`. Set --y for `my-sign` in the screen's style
            with `:global(.my-sign)`, or skip this component and write
            `<h1 class="sign sign--xl at at--c my-sign">` yourself: it is the same thing.
    children  the text.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    size = 'h1',
    tone = 'bone',
    tag = 'h1',
    id = undefined,
    class: cls = '',
    children,
  }: {
    size?: 'h1' | 'xl' | 'title';
    tone?: 'bone' | 'gold' | 'cold';
    tag?: 'h1' | 'h2' | 'p';
    id?: string;
    class?: string;
    children: Snippet;
  } = $props();
</script>

<svelte:element
  this={tag}
  {id}
  class="sign {cls}"
  class:sign--xl={size === 'xl'}
  class:sign--title={size === 'title'}
  class:sign--gold={tone === 'gold'}
  class:sign--cold={tone === 'cold'}
>
  {@render children()}
</svelte:element>
