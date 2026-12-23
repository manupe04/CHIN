<!--
  Home: the logo and the tagline on the wall, the Mozo behind the counter, five cards dealt on a table in front of
  the bar and the three ways in. This is the reference screen of the fluid layout:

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

  /** The pixel art logo. Until the file exists the title is set in type. */
  const logo = Object.values(
    import.meta.glob('../../assets/pixel/brand/logo-chin-chin.png', { eager: true, query: '?url', import: 'default' }),
  )[0] as string | undefined;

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

  /* The table under the cards, seen from the player's seat. It is drawn in art pixels from the size of its box, so
     it reflows with the width and its slanted sides step by whole art pixels. */
  let boxW = $state(0);
  let boxH = $state(0);
  let hundred = $state(0); // CSS width of 100 art px, that is 100 * --art
  const tableTop = $derived.by(() => {
    const art = hundred / 100;
    if (!art || !boxW || !boxH) return null;
    const w = Math.min(440, Math.floor(boxW / art));
    const h = Math.round(boxH / art);
    const apron = 9;
    const top = h - apron; // rows of the table top
    const skew = Math.min(36, Math.round(w * 0.07)); // how much narrower each far corner is
    const planks = Math.max(5, Math.round(w / 64));
    const row = (x: number, y: number, width: number, height = 1) => `M${x} ${y}h${width}v${height}h${-width}z`;
    let light = '';
    let dark = '';
    let seam = '';
    let edge = '';
    for (let y = 0; y < top; y++) {
      const inset = Math.round((skew * (top - 1 - y)) / (top - 1));
      const span = w - inset * 2;
      for (let k = 0; k < planks; k++) {
        const x = inset + Math.round((k * span) / planks);
        const next = inset + Math.round(((k + 1) * span) / planks);
        if (k % 2) light += row(x, y, next - x);
        else dark += row(x, y, next - x);
        if (k) seam += row(x, y, 1);
      }
      edge += row(inset, y, 2) + row(w - inset - 2, y, 2);
    }
    return {
      w,
      h,
      art,
      light,
      dark,
      seam,
      edge: edge + row(skew, 0, w - skew * 2, 2) + row(0, h - 2, w, 2) + row(0, top, 2, apron) + row(w - 2, top, 2, apron),
      far: row(skew + 2, 2, w - skew * 2 - 4),
      lip: row(2, top - 3, w - 4, 3),
      face: row(2, top, w - 4, apron - 2),
    };
  });
</script>

<Shell background="bar" label={t.title}>
  <BarScene>
    {#snippet head()}
      {#if logo}
        <h1 class="home__logo"><img src={logo} alt={t.title} /></h1>
      {:else}
        <h1 class="sign sign--title home__sign" aria-label={t.title}>
          {#each title as word, i (i)}{#if i > 0}{' '}{/if}<span aria-hidden="true">{word}</span>{/each}
        </h1>
      {/if}
      <p class="home__tag panel panel--chalk">{t.tagline}</p>
    {/snippet}

    {#snippet table()}
      <div class="home__table" aria-hidden="true" bind:clientWidth={boxW} bind:clientHeight={boxH}>
        <i class="home__ruler" bind:clientWidth={hundred}></i>
        {@render top()}
        <div class="home__fan">
          {#each fan as { card, y }, i (card.id)}
            <span class="stand" style:--y={y} style:--i={i} style:--from={2 - i}><Card {card} /></span>
          {/each}
        </div>
      </div>
    {/snippet}

    <nav class="home__actions" aria-label={t.mainMenu}>
      <Btn variant="primary" size="lg" block onclick={() => go('rivals')}>{t.play}</Btn>
      <Btn onclick={() => go('powers')}>{t.powerUps}</Btn>
      <Btn onclick={() => go('options')}>{t.options}</Btn>
    </nav>
  </BarScene>
</Shell>

{#snippet top()}
  {#if tableTop}
    <svg
      class="home__wood"
      viewBox="0 0 {tableTop.w} {tableTop.h}"
      width={tableTop.w * tableTop.art}
      height={tableTop.h * tableTop.art}
      shape-rendering="crispEdges"
    >
      <path class="wood--dark" d={tableTop.dark} />
      <path class="wood--light" d={tableTop.light} />
      <path class="wood--seam" d={tableTop.seam} />
      <path class="wood--face" d={tableTop.face} />
      <path class="wood--far" d={tableTop.far} />
      <path class="wood--lip" d={tableTop.lip} />
      <path class="wood--edge" d={tableTop.edge} />
    </svg>
  {/if}
{/snippet}

<style>
  .home__logo {
    margin: 0;
    line-height: 0;
  }
  .home__logo img {
    width: calc(240px * var(--art));
    height: calc(84px * var(--art));
  }
  .home__sign {
    margin: 0 0 var(--s-4);
    font-size: calc(var(--fs-title) * 4 / 3);
  }
  .home__sign span + span {
    color: var(--gold-500);
  }
  .home__tag {
    margin: 0;
    padding: var(--s-4) var(--s-8);
    text-align: center;
    text-wrap: balance;
    font: 400 var(--fs-tagline) / var(--lh-h2) var(--font-display);
    color: var(--chalk);
  }

  /* The table: --th is its height in art px. */
  .home__table {
    --th: 130;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    height: calc(var(--th) * 1px * var(--art));
  }
  .home__ruler {
    position: absolute;
    width: calc(100px * var(--art));
    height: 0;
  }
  .home__wood {
    position: absolute;
    top: 0;
    left: 50%;
    translate: -50% 0;
  }
  .wood--dark {
    fill: var(--wood-800);
  }
  .wood--light {
    fill: var(--wood-700);
  }
  .wood--seam {
    fill: var(--wood-900);
  }
  .wood--face {
    fill: var(--wood-900);
  }
  .wood--far {
    fill: var(--wood-500);
  }
  .wood--lip {
    fill: var(--wood-500);
  }
  .wood--edge {
    fill: var(--ink-0);
  }

  /* Five cards in a shallow arc, each covering 16 art px of the one before. */
  .home__fan {
    position: relative;
    display: flex;
    padding-top: calc(5px * var(--art));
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
    gap: var(--s-8);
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

  @media (min-height: 700px) {
    .home__table {
      --th: 142;
    }
    .home__fan {
      padding-top: calc(12px * var(--art));
    }
    .home__actions {
      gap: var(--s-12);
    }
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

  @media (orientation: landscape) and (max-height: 560px) {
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
