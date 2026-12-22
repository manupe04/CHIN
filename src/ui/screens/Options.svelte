<!-- Options (old look, not migrated yet): the menu to customization, settings, tutorial and rules. -->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import LegacyShell from './LegacyShell.svelte';
  import type { Screen } from './screen';

  let { go, ontutorial }: { go: (screen: Screen) => void; ontutorial: () => void } = $props();

  const t = $derived(i18n.t);
</script>

<LegacyShell name="options">
  <div class="panel menu">
    <h1 class="display creamtext">{t.options}</h1>
    <Btn onclick={() => go('custom')}>{t.customize}</Btn>
    <Btn onclick={() => go('settings')}>{t.settings}</Btn>
    <Btn onclick={ontutorial}>{t.tutorial}</Btn>
    <Btn onclick={() => go('rules')}>{t.rules}</Btn>
    <span class="gap"></span>
    <Btn onclick={() => go('home')}>{t.back}</Btn>
  </div>
</LegacyShell>

<style>
  h1 {
    margin: 0;
    font-weight: 400;
  }
  .menu {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 2);
    padding: calc(var(--u) * 5) calc(var(--u) * 9);
  }
  .menu h1 {
    font-size: calc(var(--u) * 4);
    margin-bottom: calc(var(--u) * 2);
  }
  .gap {
    height: calc(var(--u) * 2);
  }
  @media (orientation: portrait) {
    .menu {
      padding: calc(var(--u) * 6) calc(var(--u) * 8);
      gap: calc(var(--u) * 3);
    }
    .menu h1 {
      font-size: calc(var(--u) * 6);
    }
  }
</style>
