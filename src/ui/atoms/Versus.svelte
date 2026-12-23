<!--
  Versus: the board with the two players of a Partida, "you contra the Rival" (prep.html `.versus`).
  A chalkboard with a portrait and a name on each side and the joining word in gold between them.
  One row, the Rival mirrored: the names meet at the joining word, which stays in the exact middle.

  The screen decides how it stands with custom properties set on any parent:
    --vs-dir   `column` = the names sit under the portraits.
    --vs-art   art pixels of the portraits, over `size`. Whole multiples of 32: 32, 64, 96, 128.
    --vs-gap, --vs-near   room around the joining word, and between a portrait and its name.
    --vs-type  size of the names and the word on a bare board.

  Props
    you     `{ name, recipe, photo? }` the person playing (left).
    rival   `{ name, recipe }` the Rival (right).
    word    the joining word, already translated ("contra").
    size    portrait size, see Portrait.svelte. Default 'md', as in the mockup.
    bare    true = no board: it stands on whatever is behind it, with smaller names.
    class   extra classes: the placement (`at`) and your own class for --x / --y / width.
-->
<script lang="ts">
  import type { AvatarRecipe } from '../../avatar/avatar';
  import Portrait from './Portrait.svelte';

  let {
    you,
    rival,
    word,
    size = 'md',
    class: cls = '',
    bare = false,
  }: {
    you: { name: string; recipe: AvatarRecipe; photo?: string | null };
    rival: { name: string; recipe: AvatarRecipe };
    word: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    class?: string;
    bare?: boolean;
  } = $props();
</script>

<div class="versus {cls}" class:panel={!bare} class:panel--chalk={!bare} class:versus--bare={bare} role="group" aria-label="{you.name} {word} {rival.name}">
  <div class="vs__side">
    <Portrait recipe={you.recipe} photo={you.photo ?? null} {size} />
    <p class="vs__name t-h2">{you.name}</p>
  </div>
  <p class="vs__mid t-h2">{word}</p>
  <div class="vs__side vs__side--rv">
    <Portrait recipe={rival.recipe} {size} />
    <p class="vs__name t-h2">{rival.name}</p>
  </div>
</div>

<style>
  .versus {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    column-gap: var(--vs-gap, var(--s-12));
    padding: var(--s-8) var(--s-12);
    margin: 0;
  }
  .versus :global(.avatar-frame) {
    --av: var(--vs-art, 48);
  }
  .versus :global(.avatar-frame--sm) {
    --av: var(--vs-art, 32);
  }
  .versus :global(.avatar-frame--lg) {
    --av: var(--vs-art, 64);
  }
  .versus :global(.avatar-frame--xl) {
    --av: var(--vs-art, 96);
  }
  .vs__side {
    display: flex;
    flex-direction: var(--vs-dir, row);
    align-items: center;
    justify-content: flex-end;
    gap: var(--vs-near, var(--s-8));
    min-width: 0;
  }
  /* The Rival's side is mirrored; under the portraits there is nothing to mirror. */
  .vs__side--rv {
    flex-direction: var(--vs-dir, row-reverse);
  }
  .vs__name {
    min-width: 0;
    margin: 0;
    color: var(--c-text-strong);
    text-align: center;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }
  .vs__mid {
    margin: 0;
    color: var(--gold-500);
  }
  .versus--bare {
    padding: 0;
  }
  .versus--bare .vs__name,
  .versus--bare .vs__mid {
    font-size: var(--vs-type, var(--fs-body));
  }
</style>
