<!--
  Home: the chalkboard with the ways in, La Vuelta first with the Partida that comes next, and the bar with the logo over the Mozo (BarScene).

  Props
    go       navigate to another screen.
-->
<script lang="ts">
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import BarScene from '../scene/BarScene.svelte';
  import Logo from '../scene/Logo.svelte';
  import MenuBoard from '../scene/MenuBoard.svelte';
  import Shell from '../scene/Shell.svelte';
  import type { Screen } from './screen';

  let { go }: { go: (screen: Screen) => void } = $props();

  const t = $derived(i18n.t);

  /** What is waiting in La Vuelta, in one line. */
  const next = $derived.by(() => {
    const region = vuelta.current;
    const match = vuelta.next(region);
    if (!match) return t.vuelta.regions[region];
    if (!match.round) return t.vuelta.finalVs(i18n.rival(match.rival.id).short);
    const first = match.round === 1 && region === 'buenos-aires' && !vuelta.heard(region, 'open');
    return first ? t.vuelta.begin : t.vuelta.nextIs(match.round, i18n.rival(match.rival.id).short);
  });
</script>

<Shell background="bar" label={t.title}>
  <BarScene>
    {#snippet head()}
      <h1 class="home__logo"><Logo label={t.title} /></h1>
    {/snippet}

    <MenuBoard title={t.menu} label={t.mainMenu}>
      <Btn variant="primary" onclick={() => go('vuelta')}>
        <span class="home__tour">{t.vuelta.name}<small>{next}</small></span>
      </Btn>
      <Btn onclick={() => go('rivals')}>{t.vuelta.single}</Btn>
      <Btn onclick={() => go('powers')}>{t.powerUps}</Btn>
      <div class="home__pair">
        <Btn onclick={() => go('logros')}>{t.logros.title}</Btn>
        <Btn onclick={() => go('options')}>{t.options}</Btn>
      </div>
    </MenuBoard>
  </BarScene>
</Shell>

<style>
  .home__logo {
    margin: 0;
  }
  /* Two in one row, so the board is no taller than on Options. */
  .home__pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: inherit;
  }
  .home__pair :global(.btn) {
    padding-inline: var(--s-4);
  }
  .home__tour {
    display: flex;
    flex-direction: column;
    line-height: 1;
  }
  .home__tour small {
    font: 400 var(--fs-body) / 1 var(--font-text);
  }
  /* On a big screen the text face is too small under a label of this size. */
  @media (min-height: 561px) {
    .home__tour small {
      font: 400 var(--fs-h2) / 1 var(--font-display);
    }
  }
</style>
