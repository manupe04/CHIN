<script lang="ts">
  import { avatarSvg, type AvatarRecipe } from '../avatar/avatar';
  let { recipe, title = '' }: { recipe: AvatarRecipe; title?: string } = $props();
</script>

<span class="avatar">{@html avatarSvg(recipe, title)}</span>

<style>
  .avatar {
    display: block;
    aspect-ratio: 1;
    flex: none;
    border-radius: 50%;
    box-shadow: 0 calc(var(--u) * 0.5) calc(var(--u) * 1.4) rgba(0, 0, 0, 0.45);
  }
  .avatar :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
