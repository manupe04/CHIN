<script lang="ts">
  import { avatarSvg, type AvatarRecipe } from '../avatar/avatar';
  /** Con `photo` se muestra esa imagen en lugar del retrato, dentro del mismo marco dorado. */
  let { recipe, title = '', photo = null }: { recipe: AvatarRecipe; title?: string; photo?: string | null } = $props();
</script>

{#if photo}
  <span class="avatar photo" role={title ? 'img' : undefined} aria-label={title || undefined} style:background-image="url({photo})"></span>
{:else}
  <span class="avatar">{@html avatarSvg(recipe, title)}</span>
{/if}

<style>
  .avatar {
    display: block;
    aspect-ratio: 1;
    flex: none;
    border-radius: 50%;
    box-shadow: 0 calc(var(--u) * 0.5) calc(var(--u) * 1.4) rgba(0, 0, 0, 0.45);
  }
  .photo {
    background: #1d1b16 center / cover no-repeat;
    border: calc(var(--u) * 0.35) solid var(--gold);
    outline: calc(var(--u) * 0.1) solid rgba(243, 216, 140, 0.7);
    outline-offset: calc(var(--u) * -0.75);
  }
  .avatar :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
