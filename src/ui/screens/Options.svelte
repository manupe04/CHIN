<!--
  Options: the bar scene (one of the three screens that keep it, S3) with the Mozo asking what will it be and the
  menu as a short list of chalkboards on the counter, under the thumb, each with its title only. The back button is
  Shell's.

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
    { name: t.customize, open: () => go('custom') },
    { name: t.settings, open: () => go('settings') },
    { name: t.rules, open: () => go('rules') },
    { name: t.tutorial, open: ontutorial },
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
  /* A menu row is a small chalkboard in a brass frame: the title, and a chevron at the end. The left padding clears
     Btn's hover arrow. */
  .opt__list :global(.btn) {
    --btn-face: var(--slate-800);
    --btn-face-hover: var(--slate-700);
    --btn-hi: var(--slate-700);
    --btn-lo: var(--slate-900);
    --btn-text: var(--chalk);
    justify-content: space-between;
    padding: 0 var(--s-16) 0 var(--s-24);
    border: calc(var(--px) * 3) solid var(--c-frame);
    text-align: start;
  }
  .opt__list :global(.btn:focus-visible) {
    border-color: var(--c-frame-hi);
  }
  @media (hover: hover) {
    .opt__list :global(.btn:hover) {
      border-color: var(--c-frame-hi);
    }
  }
  .opt__list :global(.btn:active) {
    border-color: var(--c-frame-lo);
  }
  .opt__name {
    min-width: 0;
  }

  @media (min-height: 700px) {
    .opt__title {
      font-size: var(--fs-display);
      line-height: var(--lh-display);
    }
    .opt__list {
      gap: var(--s-12);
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
  /* A computer: the title and the Mozo's board grow as Home's do, and the menu is two by two. */
  @media (min-width: 1100px) and (min-height: 640px) {
    .opt__title {
      font-size: var(--fs-title);
      line-height: var(--lh-title);
    }
    :global(.opt__say) p {
      font-size: var(--fs-tagline);
    }
    .opt__menu {
      max-width: 46rem;
    }
    .opt__list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--s-16) var(--s-24);
    }
    .opt__list :global(.btn) {
      min-height: 76px;
      padding-inline: var(--s-32) var(--s-24);
      font-size: var(--fs-h1);
    }
  }
  @media (min-width: 1100px) and (min-height: 640px) and (max-height: 719px) {
    .opt__list {
      gap: var(--s-12) var(--s-24);
    }
    .opt__list :global(.btn) {
      min-height: 64px;
    }
  }
</style>
