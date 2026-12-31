<!--
  Patches: the Parches of the Campera de La Vuelta in a row. Those won show their drawing and the missing ones only
  their empty silhouette. The art is `parches.png`: a column per Parche, won on top and empty under it.

  Props
    won     the Parches won.
    fresh   the one just won: it stands out, and drops into its place when motion is welcome.
    label   what the row says to who does not see it.
-->
<script lang="ts">
  import { PATCHES, type Patch } from '../../avatar/avatar';
  import art from '../../assets/pixel/avatars/parches.png';

  let { won, fresh, label }: { won: readonly Patch[]; fresh?: Patch; label: string } = $props();
</script>

<div class="patches" role="img" aria-label={label}>
  {#each PATCHES as patch, i (patch)}
    <span
      class="patch"
      class:fresh={patch === fresh}
      style:background-image="url({art})"
      style:background-position="calc(var(--side) * {-i}) {won.includes(patch) ? '0' : 'calc(var(--side) * -1)'}"
    ></span>
  {/each}
</div>

<style>
  .patches {
    --side: calc(28px * var(--patch, 1));
    display: flex;
    justify-content: center;
    gap: var(--s-8);
  }
  .patch {
    flex: none;
    width: var(--side);
    height: var(--side);
    background-size: calc(var(--side) * 7) calc(var(--side) * 2);
    background-repeat: no-repeat;
    image-rendering: pixelated;
  }
  .fresh {
    border-radius: 50%;
    box-shadow: 0 0 0 2px var(--gold-500);
  }
  @media (prefers-reduced-motion: no-preference) {
    .fresh {
      animation: sew 480ms steps(6) 300ms backwards;
    }
    @keyframes sew {
      from {
        opacity: 0;
        transform: translateY(-16px) scale(2);
      }
    }
  }
</style>
