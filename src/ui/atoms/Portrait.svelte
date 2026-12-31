<!--
  Portrait: an Avatar in its brass frame (the mockups' `.avatar` + `.avatar__art`). The frame is the class
  `.avatar-frame` in src/styles/pixel.css; the picture inside is the existing Avatar component, so a built Avatar,
  an own picture and a Rival all go through the same props as before.

  Props
    recipe  the Avatar to draw (Portrait of src/avatar/avatar.ts).
    photo   own picture; when set it replaces the drawing (same as Avatar).
    title   accessible name of the portrait; leave it empty when the name is written next to it.
    size    art pixels of the picture inside the frame: 'sm' 32 | 'md' 48 (default) | 'lg' 64 | 'xl' 96 | 'hero' 128.
            The art is 32 x 32, so only sm, lg, xl and hero are whole multiples; md is what the mockups use in the
            versus board.
    class   extra classes for the frame (placement, margins).
-->
<script lang="ts">
  import type { Portrait as Recipe } from '../../avatar/avatar';
  import Avatar from '../Avatar.svelte';

  let {
    recipe,
    photo = null,
    title = '',
    size = 'md',
    class: cls = '',
  }: {
    recipe: Recipe;
    photo?: string | null;
    title?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
    class?: string;
  } = $props();
</script>

<span class="avatar-frame avatar-frame--{size} {cls}">
  <span class="avatar-frame__art"><Avatar {recipe} {photo} {title} /></span>
</span>
