<!--
  Customization (design/pixel/customize.html): the wall with the title and the back bar, and on the counter the
  avatar builder (src/ui/Customize.svelte) with the way back under it. The builder is longer than the canvas, so
  it scrolls inside the scene's body (LongScene); the page never does.

  Props
    onback  go back to Options.
-->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Customize from '../Customize.svelte';
  import LongScene from '../scene/LongScene.svelte';
  import Wall, { WALL } from './options/Wall.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
</script>

<LongScene room={WALL.room} roomWide={WALL.roomWide} label={t.customize}>
  {#snippet wall()}
    <Wall title={t.customize} />
  {/snippet}

  <Customize />
  <div class="custom__back">
    <Btn onclick={onback}>{t.back}</Btn>
  </div>
</LongScene>

<style>
  .custom__back {
    flex: none;
    display: flex;
    justify-content: center;
    padding-bottom: var(--s-8);
  }
  .custom__back :global(.btn) {
    padding-inline: var(--s-16);
  }
  @media (orientation: landscape) {
    .custom__back {
      justify-content: flex-start;
    }
  }
</style>
