<!--
  Customization host (old look, not migrated yet): the title and the way back around Customize.svelte, which
  holds the avatar builder itself and stays in src/ui/.
-->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Customize from '../Customize.svelte';
  import LegacyShell from './LegacyShell.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
</script>

<LegacyShell name="custom">
  <h1 class="title long display silver">{t.customize}</h1>
  <Customize />
  <Btn onclick={onback}>{t.back}</Btn>
</LegacyShell>

<style>
  h1 {
    margin: 0;
    font-weight: 400;
  }
  .title {
    font-size: calc(var(--u) * 7);
    text-transform: none;
    text-align: center;
  }
  @media (orientation: landscape) {
    .title {
      font-size: calc(var(--u) * 5.5);
      line-height: 1.1;
    }
  }
  @media (orientation: portrait) {
    .title.long {
      font-size: calc(var(--u) * 6.2);
    }
  }
</style>
