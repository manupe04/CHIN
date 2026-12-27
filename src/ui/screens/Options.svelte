<!--
  Options: the same bar as Home (BarScene), with the title of the screen over the same chalkboard, headed with what the
  Mozo asks. The four options are always in view without scrolling. The back button is Shell's.

  Props
    go          navigate to another screen.
    ontutorial  open the tutorial (the router resets its end state first).
-->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import BarScene from '../scene/BarScene.svelte';
  import MenuBoard from '../scene/MenuBoard.svelte';
  import Shell from '../scene/Shell.svelte';
  import type { Screen } from './screen';

  let { go, ontutorial }: { go: (screen: Screen) => void; ontutorial: () => void } = $props();

  const t = $derived(i18n.t);
  const m = $derived(t.optionsMenu);
</script>

<Shell background="bar" label={t.options} onback={() => go('home')}>
  <BarScene split>
    <h1 class="sign">{t.options}</h1>
    <MenuBoard title={m.mozoAsk} label={t.options}>
      <Btn onclick={() => go('custom')}>{t.customize}</Btn>
      <Btn onclick={() => go('settings')}>{t.settings}</Btn>
      <Btn onclick={() => go('rules')}>{t.rules}</Btn>
      <Btn onclick={ontutorial}>{t.tutorial}</Btn>
    </MenuBoard>
  </BarScene>
</Shell>
