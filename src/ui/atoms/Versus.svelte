<!--
  Versus: the board with the two players of a Partida, "you contra the Rival" (prep.html `.versus`).
  A chalkboard with a portrait and a name on each side and the joining word in gold between them.
  Portrait: the names sit under the portraits. Landscape: one row, the Rival mirrored.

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
    grid-template-columns: 1fr auto 1fr;
    align-items: start;
    column-gap: var(--s-6);
    padding: var(--s-8);
    margin: 0;
  }
  .vs__side {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: var(--s-4);
    min-width: 0;
  }
  .vs__name {
    margin: 0;
    color: var(--c-text-strong);
    overflow-wrap: anywhere;
  }
  .vs__mid {
    align-self: center;
    margin: 0;
    color: var(--gold-500);
  }
  @media (orientation: landscape) {
    .versus {
      grid-template-columns: auto auto auto;
      justify-content: space-between;
      align-items: center;
      padding: var(--s-8) var(--s-12);
    }
    .vs__side {
      flex-direction: row;
      gap: var(--s-8);
    }
    .vs__side--rv {
      flex-direction: row-reverse;
    }
  }
  .versus--bare {
    padding: 0;
  }
  .versus--bare .vs__name,
  .versus--bare .vs__mid {
    font-size: var(--fs-body);
  }
</style>
