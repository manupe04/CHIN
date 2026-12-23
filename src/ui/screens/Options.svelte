<!--
  Options: the bar scene (one of the three screens that keep it, S3) with the Mozo asking what will it be and the
  menu as a short list on the counter, under the thumb. The back button is Shell's.

  Props
    go          navigate to another screen.
    ontutorial  open the tutorial (the router resets its end state first).
-->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Say from '../atoms/Say.svelte';
  import BarScene from '../scene/BarScene.svelte';
  import Shell from '../scene/Shell.svelte';
  import type { Screen } from './screen';

  let { go, ontutorial }: { go: (screen: Screen) => void; ontutorial: () => void } = $props();

  const t = $derived(i18n.t);
  const m = $derived(t.optionsMenu);

  const rows = $derived([
    { name: t.customize, desc: m.customize, open: () => go('custom') },
    { name: t.settings, desc: m.settings, open: () => go('settings') },
    { name: t.rules, desc: m.rules, open: () => go('rules') },
    { name: t.tutorial, desc: m.tutorial, open: ontutorial },
  ]);
</script>

<Shell background="bar" label={t.options} onback={() => go('home')}>
  <BarScene>
    {#snippet head()}
      <h1 class="sign opt__title">{t.options}</h1>
      <Say class="opt__say">
        <p><span class="sr-only">{m.mozoSays} </span>{m.mozoAsk}</p>
      </Say>
    {/snippet}

    <nav class="opt__menu" aria-label={t.options}>
      <ul class="opt__list">
        {#each rows as row (row.name)}
          <li>
            <Btn block onclick={row.open}>
              <span class="opt__name">{row.name}</span>
              <span class="opt__desc">{row.desc}</span>
              <Icon name="i-chevron" />
            </Btn>
          </li>
        {/each}
      </ul>
    </nav>
  </BarScene>
</Shell>

<style>
  .opt__title {
    margin: 0 0 var(--s-4);
  }
  :global(.opt__say) {
    text-align: center;
  }
  :global(.opt__say) p {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    text-wrap: balance;
  }

  .opt__menu {
    width: 100%;
    max-width: 24rem;
  }
  .opt__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--s-4);
  }
  .opt__list li {
    margin: 0;
  }
  /* A menu row: the name at the start, what is behind it at the end. The left padding clears Btn's hover arrow. */
  .opt__list :global(.btn) {
    justify-content: flex-start;
    padding: 0 var(--s-16) 0 var(--s-24);
    text-align: start;
  }
  .opt__name {
    flex: none;
  }
  .opt__desc {
    flex: 1;
    min-width: 0;
    text-align: end;
    font: 400 var(--fs-small) / var(--lh-small) var(--font-text);
    color: var(--c-text-muted);
  }

  @media (min-height: 700px) {
    .opt__title {
      font-size: var(--fs-display);
      line-height: var(--lh-display);
    }
    .opt__list {
      gap: var(--s-8);
    }
    .opt__list :global(.btn) {
      min-height: var(--h-ctl-lg);
    }
  }
  /* A phone: bigger rows and text, further apart. */
  @media (max-width: 767px) and (orientation: portrait) {
    .opt__list {
      gap: var(--s-8);
    }
    .opt__list :global(.btn) {
      min-height: 52px;
      font-size: 2rem;
    }
    .opt__desc {
      font-size: var(--fs-body);
    }
    :global(.opt__say) p {
      font-size: 2rem;
    }
  }
  /* a tall window from 900px: the title and the Mozo's board grow as Home's do */
  @media (min-width: 900px) and (min-height: 880px) {
    .opt__title {
      font-size: var(--fs-title);
      line-height: var(--lh-title);
    }
    :global(.opt__say) p {
      font-size: var(--fs-tagline);
    }
  }
  /* A computer: the title and the Mozo's board grow as Home's do, and the menu is two by two, the name over what
     is behind it. */
  @media (min-width: 1100px) and (min-height: 640px) {
    .opt__title {
      font-size: var(--fs-title);
      line-height: var(--lh-title);
    }
    :global(.opt__say) p {
      font-size: var(--fs-tagline);
    }
    .opt__menu {
      max-width: 54rem;
    }
    .opt__list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--s-16);
    }
    .opt__list :global(.btn) {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-content: center;
      row-gap: var(--s-4);
      min-height: 80px;
      padding-inline: var(--s-32) var(--s-24);
      font-size: var(--fs-h1);
    }
    .opt__list :global(.btn svg) {
      grid-area: 1 / 2 / 3 / 3;
    }
    .opt__desc {
      grid-row: 2;
      text-align: start;
      font-size: var(--fs-lead);
    }
  }
  @media (min-width: 1100px) and (min-height: 640px) and (max-height: 719px) {
    .opt__list {
      gap: var(--s-12);
    }
    .opt__list :global(.btn) {
      min-height: 68px;
      row-gap: 0;
    }
  }
</style>
