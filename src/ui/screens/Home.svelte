<!--
  Home: the title sign and the tagline on the wall, the Mozo behind the counter, five cards dealt on it and the
  three ways in. This is the reference screen of the fluid layout:

    1. The root is Shell (ui/scene/Shell.svelte). The screen never sizes itself or looks at the canvas.
    2. Content is laid out with flex / grid in real CSS sizes: --fs-* for type, --s-* for space.
    3. Art is sized as native px * --art, so it is always a whole multiple.
    4. Motion only inside `@media (prefers-reduced-motion: no-preference)`.

  Props
    go   navigate to another screen.
-->
<script lang="ts">
  import type { Card as CardT } from '../../engine/types';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Card from '../Card.svelte';
  import BarScene from '../scene/BarScene.svelte';
  import Shell from '../scene/Shell.svelte';
  import type { Screen } from './screen';

  let { go }: { go: (screen: Screen) => void } = $props();

  const t = $derived(i18n.t);

  /** The title in two tones: the first word in bone, the rest in gold. */
  const title = $derived(t.title.split(' '));

  /** The fan on the counter, left to right. `y` is how far each card sits below the middle one, in art px. */
  const fan: { card: CardT; y: number }[] = [
    { card: { id: 1, v: 7, s: 'oro' }, y: 10 },
    { card: { id: 2, v: 3, s: 'basto' }, y: 4 },
    { card: { id: 3, v: 12, s: 'copa' }, y: 0 },
    { card: { id: 4, v: 1, s: 'espada' }, y: 4 },
    { card: { id: 5, v: 11, s: 'oro' }, y: 10 },
  ];
</script>

<Shell background="bar" label={t.title}>
  <BarScene>
    {#snippet head()}
      <h1 class="sign sign--title home__sign" aria-label={t.title}>
        {#each title as word, i (i)}{#if i > 0}{' '}{/if}<span aria-hidden="true">{word}</span>{/each}
      </h1>
      <hr class="home__rule filete" />
      <p class="home__tag panel panel--chalk">{t.tagline}</p>
    {/snippet}

    <div class="home__fan" aria-hidden="true">
      {#each fan as { card, y }, i (card.id)}
        <span class="stand" style:--y={y} style:--i={i} style:--from={2 - i}><Card {card} /></span>
      {/each}
    </div>

    <nav class="home__actions" aria-label={t.mainMenu}>
      <Btn variant="primary" size="lg" block onclick={() => go('rivals')}>{t.play}</Btn>
      <Btn onclick={() => go('powers')}>{t.powerUps}</Btn>
      <Btn onclick={() => go('options')}>{t.options}</Btn>
    </nav>
  </BarScene>
</Shell>

<style>
  .home__sign {
    margin: 0 0 var(--s-4);
  }
  .home__sign span + span {
    color: var(--gold-500);
  }
  .home__rule {
    width: 11rem;
  }
  .home__tag {
    margin: 0;
    padding: var(--s-4) var(--s-12);
    text-align: center;
    text-wrap: balance;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--chalk);
  }

  /* Five cards in a shallow arc, each covering 16 art px of the one before. */
  .home__fan {
    display: flex;
    padding-bottom: calc(14px * var(--art));
  }
  .home__fan .stand {
    top: calc(var(--y) * 1px * var(--art));
  }
  .home__fan .stand + .stand {
    margin-left: calc(-16px * var(--art));
  }

  .home__actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--s-12);
    width: 100%;
    max-width: 22rem;
  }
  .home__actions :global(.btn) {
    margin: 0 0 var(--s-4);
    padding-inline: var(--s-8);
  }
  .home__actions :global(.btn--lg) {
    grid-column: 1 / -1;
  }

  /* The deal: the cards leave one spot above the middle of the counter, spread while they fall, go a little past
     their place and settle. Each starts before the one before it has landed. */
  @media (prefers-reduced-motion: no-preference) {
    .home__fan .stand {
      animation: deal 820ms both;
      animation-delay: calc(180ms + var(--i) * 85ms);
    }
    @keyframes deal {
      from {
        transform: translate(calc(var(--from) * 56px * var(--art)), calc(-72px * var(--art))) rotate(calc(var(--from) * 9deg));
        opacity: 0;
        animation-timing-function: cubic-bezier(0.25, 0.7, 0.3, 1);
      }
      25% {
        opacity: 1;
      }
      68% {
        transform: translate(calc(var(--from) * -3px), calc(5px * var(--art))) rotate(calc(var(--from) * -1.5deg));
        animation-timing-function: cubic-bezier(0.45, 0, 0.35, 1);
      }
      to {
        transform: none;
        opacity: 1;
      }
    }
  }

  /* Where there is width to spare the three ways in share one row, Play first and widest. */
  @media (min-width: 768px) {
    .home__actions {
      grid-template-columns: 1.5fr 1fr 1fr;
      max-width: 36rem;
    }
    .home__actions :global(.btn--lg) {
      grid-column: auto;
    }
    .home__actions :global(.btn) {
      min-height: var(--h-ctl-lg);
    }
  }

  @media (max-height: 600px) {
    .home__rule {
      display: none;
    }
  }

  @media (orientation: landscape) and (max-height: 560px) {
    .home__rule {
      display: none;
    }
    .home__fan {
      padding-bottom: 0;
    }
    /* half the width: back to two rows, or "Power ups" breaks in two */
    .home__actions {
      grid-template-columns: 1fr 1fr;
      max-width: 22rem;
    }
    .home__actions :global(.btn--lg) {
      grid-column: 1 / -1;
    }
    .home__actions :global(.btn) {
      min-height: var(--h-ctl);
    }
  }
</style>
