<!--
  Patches: the Parche just won, at the full size of its drawing, and beside it the seven of La Vuelta in a row with how
  many there are. Those won show their drawing and the missing ones only their empty silhouette. The art is
  `parches.png`: a column of 64 x 64 per Parche, won on top and empty under it.

  Props
    won     the Parches won.
    fresh   the one just won. It drops into its place when motion is welcome.
    name    what the one just won is called, for who does not see it.
    count   how many there are, written under the row.
-->
<script lang="ts">
  import { PATCHES, type Patch } from '../../avatar/avatar';
  import art from '../../assets/pixel/avatars/parches.png';

  let { won, fresh, name, count }: { won: readonly Patch[]; fresh: Patch; name: string; count: string } = $props();
</script>

{#snippet drawing(patch: Patch, kind: string)}
  <span
    class="patch {kind}"
    style:background-image="url({art})"
    style:background-position="{(PATCHES.indexOf(patch) / (PATCHES.length - 1)) * 100}% {won.includes(patch) ? 0 : 100}%"
  ></span>
{/snippet}

<div class="patches" role="img" aria-label="{count}. {name}">
  {@render drawing(fresh, 'patch--fresh')}
  <div class="patches__all">
    <div class="patches__row">
      {#each PATCHES as patch (patch)}{@render drawing(patch, 'patch--small')}{/each}
    </div>
    <span class="patches__count">{count}</span>
  </div>
</div>

<style>
  .patches {
    display: flex;
    align-items: center;
    gap: var(--s-12);
  }
  .patches__all {
    display: grid;
    flex: 1;
    gap: var(--s-4);
    min-width: 0;
  }
  .patches__row {
    display: flex;
    gap: var(--s-4);
  }
  .patches__count {
    color: var(--gold-100);
  }
  .patch {
    aspect-ratio: 1;
    background-size: 700% 200%;
    background-repeat: no-repeat;
  }
  .patch--fresh {
    flex: none;
    width: var(--patch-fresh, 64px);
    image-rendering: pixelated;
  }
  /* Smaller than their drawing, so the browser blends them; they shrink before they leave a narrow box. */
  .patch--small {
    flex: 0 1 var(--patch, 32px);
    min-width: 0;
  }
  @media (prefers-reduced-motion: no-preference) {
    .patch--fresh {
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
