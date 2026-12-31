<!--
  Story: the Mozo tells something when a Región opens and when it is won, from behind his counter. When it is
  won, the Parche with the ones before it and the prizes of the Región are under what he says. It is told once, and one button goes on.

  Props
    region   the Región.
    part     'open' | 'close'.
    ondone   go on.
-->
<script lang="ts">
  import { PATCHES } from '../../avatar/avatar';
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { PRIZES } from '../../torneo/prizes';
  import type { RegionId } from '../../torneo/regions';
  import Btn from '../Btn.svelte';
  import Patches from '../atoms/Patches.svelte';
  import Say from '../atoms/Say.svelte';
  import BarScene from '../scene/BarScene.svelte';
  import Shell from '../scene/Shell.svelte';

  let { region, part, ondone }: { region: RegionId; part: 'open' | 'close'; ondone: () => void } = $props();

  const t = $derived(i18n.t.vuelta);
  const lines = $derived(t.story[region][part]);
  const heading = $derived(part === 'close' ? t.won : t.regions[region]);
  const KINDS = ['hat', 'bg', 'back', 'wall'] as const;
  const won = $derived(vuelta.prizes.map((p) => p.patch));
  const patches = $derived(t.patches(won.length, PATCHES.length));
</script>

<Shell label={heading} background="bar">
  <BarScene split {region}>
    <h1 class="sign st__sign" class:sign--gold={part === 'close'}>{heading}</h1>
    <Say who={i18n.t.tutorialScreen.mozo} tail class="st__say st__say--{part}">
      {#each lines as line, i (i)}<p>{line}</p>{/each}
      {#if part === 'close'}
        <h2>{t.prizes}</h2>
        <Patches {won} fresh={PRIZES[region].patch} name={t.prize[region].patch} count={patches} />
        <ul>
          {#each KINDS as p (p)}<li><strong>{t.prize[region][p]}</strong> <span>{t.prizeWhere[p]}</span></li>{/each}
        </ul>
      {/if}
    </Say>
    <div class="st__go">
      <Btn variant="primary" size="lg" block onclick={ondone}>{part === 'close' ? t.thanks : t.letsGo}</Btn>
    </div>
  </BarScene>
</Shell>

<style>
  .st__sign {
    margin: 0;
  }
  :global(.say.st__say) {
    box-sizing: border-box;
    width: 100%;
    max-width: 34rem;
    padding: var(--s-16) var(--s-16) var(--s-12);
  }
  :global(.st__say) p {
    margin: 0;
    text-wrap: pretty;
  }
  :global(.st__say) p + p {
    margin-top: var(--s-8);
  }
  :global(.st__say) h2 {
    margin: var(--s-12) 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  :global(.st__say .patches) {
    margin-block: var(--s-4);
  }
  :global(.st__say) ul {
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
  }
  :global(.st__say) li {
    display: flex;
    justify-content: space-between;
    gap: var(--s-12);
  }
  :global(.st__say) li strong {
    font-weight: 400;
    color: var(--gold-100);
  }
  .st__go {
    width: 100%;
    max-width: 34rem;
  }
  @media (min-height: 561px) {
    :global(.st__say .patches) {
      --patch: 48px;
      --patch-fresh: 128px;
      margin-block: var(--s-8) var(--s-12);
    }
  }
  @media (max-height: 560px) {
    :global(.say.st__say) {
      max-width: 30rem;
      padding-block: var(--s-12) var(--s-8);
    }
    :global(.st__say) p {
      font-size: var(--fs-small);
      line-height: var(--lh-small);
    }
    :global(.st__say .patches) {
      margin-block: 0;
    }
    :global(.st__say .patches__count) {
      font-size: var(--fs-small);
      line-height: 1.2;
    }
    /* With the prizes to show, he only says the first part. */
    :global(.st__say--close) p + p {
      display: none;
    }
    :global(.say.st__say--close) {
      padding-bottom: var(--s-4);
    }
    :global(.st__say) h2 {
      margin-block: var(--s-4) 0;
    }
    /* The prizes two by two, without saying where each one waits. */
    :global(.st__say) ul {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: var(--s-12);
      line-height: 1.2;
    }
    :global(.st__say) li span {
      display: none;
    }
    .st__go {
      --h-ctl-lg: var(--h-ctl);
      max-width: 30rem;
    }
  }
  /* The shortest phones: the heading keeps its place over the prizes. */
  @media (max-height: 340px) {
    :global(.say.st__say--close) {
      padding-block: var(--s-8) 0;
    }
    :global(.st__say--close) p {
      line-height: 1.2;
    }
    :global(.st__say--close) ul {
      grid-template-columns: auto auto;
    }
    :global(.st__say--close) h2 {
      display: none;
    }
    :global(.st__say--close .patches) {
      --patch-fresh: 44px;
    }
    /* The row says by itself how many there are. */
    :global(.st__say--close .patches__count) {
      display: none;
    }
    :global(.st__say--close) ul {
      line-height: 1.1;
    }
  }
  @media (max-height: 315px) {
    :global(.say.st__say) p {
      line-height: 1.2;
    }
  }
</style>
