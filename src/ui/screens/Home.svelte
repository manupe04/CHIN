<!--
  Home: the chalkboard with the three ways in, and the bar with the logo over the Mozo (BarScene).

  Props
    go   navigate to another screen.
-->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import BarScene from '../scene/BarScene.svelte';
  import Logo from '../scene/Logo.svelte';
  import MenuBoard from '../scene/MenuBoard.svelte';
  import Shell from '../scene/Shell.svelte';
  import type { Screen } from './screen';

  let { go }: { go: (screen: Screen) => void } = $props();

  const t = $derived(i18n.t);
</script>

<Shell background="bar" label={t.title}>
  <BarScene>
    {#snippet head()}
      <h1 class="home__logo"><Logo label={t.title} /></h1>
    {/snippet}

    <MenuBoard title={t.menu} label={t.mainMenu}>
      <Btn variant="primary" onclick={() => go('rivals')}>{t.play}</Btn>
      <Btn onclick={() => go('powers')}>{t.powerUps}</Btn>
      <Btn onclick={() => go('options')}>{t.options}</Btn>
    </MenuBoard>
  </BarScene>
</Shell>

<style>
  .home__logo {
    margin: 0;
  }
</style>
