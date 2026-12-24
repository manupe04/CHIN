<!--
  Home: the logo and the tagline on the wall, the Mozo behind the counter, cards dealt on a checkered tablecloth in
  front of the bar and the three ways in. A card under the mouse or a sliding finger rises over the others. This is
  the reference screen of the fluid layout:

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
  import { cardAt, homeTable } from '../scene/fan';
  import Shell from '../scene/Shell.svelte';
  import { faceMatrix, type Lying } from '../table/layout';
  import type { Screen } from './screen';

  let { go }: { go: (screen: Screen) => void } = $props();

  const t = $derived(i18n.t);

  /** The pixel art logo. Until the file exists the title is set in type. */
  const logo = Object.values(
    import.meta.glob('../../assets/pixel/brand/logo-chin-chin.png', { eager: true, query: '?url', import: 'default' }),
  )[0] as string | undefined;

  /** The title in two tones: the first word in bone, the rest in gold. */
  const title = $derived(t.title.split(' '));

  /** The cards on the table, left to right. Where five do not fit, the two ends stay away. */
  const fan: CardT[] = [
    { id: 1, v: 7, s: 'oro' },
    { id: 2, v: 3, s: 'basto' },
    { id: 3, v: 12, s: 'copa' },
    { id: 4, v: 1, s: 'espada' },
    { id: 5, v: 11, s: 'oro' },
  ];

  /* The table is drawn in art pixels from the size of its box, so it reflows with the width. */
  let boxW = $state(0);
  let boxH = $state(0);
  let hundred = $state(0); // CSS width of 100 art px, that is 100 * --art
  const table = $derived.by(() => {
    const art = hundred / 100;
    if (!art || !boxW || !boxH) return null;
    const w = Math.min(440, Math.floor(boxW / art));
    return { ...homeTable(w, Math.round(boxH / art)), art, left: Math.floor((boxW - w * art) / 2) };
  });
  const shown = $derived(table?.cards.length === 3 ? fan.slice(1, 4) : fan);

  /* The card that is up. A mouse hovers; a finger picks while it is down, sliding included. */
  let up = $state(-1);
  let layer = $state<HTMLElement>();
  function point(e: PointerEvent) {
    if (!table || !layer) return;
    const r = layer.getBoundingClientRect();
    up = cardAt(table.cards, (e.clientX - r.left) / table.art, (e.clientY - r.top) / table.art);
  }
  const leave = () => (up = -1);
  const lift = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') leave();
  };

  /** A card's box in CSS px, and the art (72 x 100 art px) bent onto the table inside it. */
  function lie(c: Lying, art: number) {
    const px: Lying = {
      x: c.x * art,
      y: c.y * art,
      w: c.w * art,
      h: c.h * art,
      tl: c.tl * art,
      tr: c.tr * art,
      bl: c.bl * art,
      br: c.br * art,
    };
    return {
      box: `left:${px.x}px;top:${px.y}px;width:${px.w}px;height:${px.h}px`,
      face: `transform:matrix3d(${faceMatrix(px, 72 * art, 100 * art).join(',')})`,
      outline: `polygon(${px.tl}px 0, ${px.tr}px 0, ${px.br}px 100%, ${px.bl}px 100%)`,
    };
  }
</script>

<Shell background="bar" label={t.title}>
  <BarScene flank>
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
      {@render cloth()}
    {/snippet}

    <nav class="home__actions" aria-label={t.mainMenu}>
      <Btn variant="primary" size="lg" block onclick={() => go('rivals')}>{t.play}</Btn>
      <Btn onclick={() => go('powers')}>{t.powerUps}</Btn>
      <Btn onclick={() => go('options')}>{t.options}</Btn>
    </nav>
  </BarScene>
</Shell>

{#snippet cloth()}
  <!-- decoration: nothing to focus or read; the pointer only plays with the cards -->
  <div
    class="home__table"
    aria-hidden="true"
    role="presentation"
    bind:clientWidth={boxW}
    bind:clientHeight={boxH}
    onpointerdown={point}
    onpointermove={point}
    onpointerup={lift}
    onpointercancel={leave}
    onpointerleave={leave}
  >
    <i class="home__ruler" bind:clientWidth={hundred}></i>
    {#if table}
      <div
        class="home__top"
        bind:this={layer}
        style="left:{table.left}px;width:{table.w * table.art}px;height:{table.h * table.art}px"
      >
        <svg
          viewBox="0 0 {table.w} {table.h}"
          width={table.w * table.art}
          height={table.h * table.art}
          shape-rendering="crispEdges"
        >
          {#each table.cloth as d, tone (tone)}<path class="cloth--{tone}" {d} />{/each}
          {#each table.hang as d, tone (tone)}<path class="cloth--{tone} cloth--hang" {d} />{/each}
          <path class="cloth--edge" d={table.edge} />
        </svg>
        {#each shown as card, i (card.id)}
          {@const at = lie(table.cards[i], table.art)}
          <div
            class={['home__card', up === i && 'is-up']}
            style="{at.box};--i:{i};--from:{(shown.length - 1) / 2 - i}"
          >
            <i class="home__shadow" style:clip-path={at.outline}></i>
            <div class="home__lift">
              <div class="home__face" style={at.face}><Card {card} /></div>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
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

  /* The table: --th is its height in art px. A finger sliding over it plays with the cards, not with the page. */
  .home__table {
    --th: 130;
    position: relative;
    height: calc(var(--th) * 1px * var(--art));
    touch-action: none;
  }
  .home__ruler {
    position: absolute;
    width: calc(100px * var(--art));
    height: 0;
  }
  .home__top {
    position: absolute;
    top: 0;
  }
  .home__top svg {
    display: block;
  }
  /* red and bone, both held back so the cards stay the brightest thing on it */
  .cloth--0 {
    fill: color-mix(in srgb, var(--bone-400) 76%, var(--wall-800));
  }
  .cloth--1 {
    fill: color-mix(in srgb, var(--red-700) 58%, var(--bone-400));
  }
  .cloth--2 {
    fill: color-mix(in srgb, var(--red-700) 80%, var(--wall-900));
  }
  .cloth--hang {
    filter: brightness(0.66);
  }
  .cloth--edge {
    fill: var(--ink-0);
  }

  .home__card {
    position: absolute;
    z-index: calc(var(--i) + 1);
  }
  .home__card.is-up {
    z-index: 9;
  }
  .home__lift,
  .home__shadow {
    position: absolute;
    inset: 0;
  }
  /* the shadow stays on the cloth when its card rises */
  .home__shadow {
    translate: calc(3px * var(--art)) calc(3px * var(--art));
    background: color-mix(in srgb, var(--ink-0) 55%, transparent);
  }
  .is-up .home__lift {
    translate: 0 calc(-12px * var(--art));
  }
  .home__face {
    position: absolute;
    left: 0;
    top: 0;
    width: calc(72px * var(--art));
    height: calc(100px * var(--art));
    transform-origin: 0 0;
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
    .home__actions {
      gap: var(--s-12);
    }
  }

  /* On a tall phone there is height for the cards at 2x, numbers and all. Only three fit the width at that size. */
  @media (max-width: 767px) and (min-height: 780px) and (orientation: portrait) {
    .home__table {
      --art: 2;
      --th: 122;
    }
  }
  /* A phone: bigger labels. */
  @media (max-width: 767px) and (orientation: portrait) {
    .home__actions {
      max-width: 26rem;
    }
    .home__actions :global(.btn) {
      min-height: var(--h-ctl-lg);
      font-size: 2rem;
    }
    .home__actions :global(.btn--lg) {
      min-height: 64px;
      font-size: var(--fs-h1);
    }
  }

  /* The deal: the cards leave one spot above the middle of the counter, spread while they fall, go a little past
     their place and settle. Each starts before the one before it has landed. */
  @media (prefers-reduced-motion: no-preference) {
    .home__lift {
      transition: translate 140ms steps(3);
    }
    .home__card {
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

  /* A computer: bigger buttons and labels. */
  @media (min-width: 1100px) and (min-height: 640px) {
    .home__actions {
      max-width: 52rem;
      gap: var(--s-16);
    }
    .home__actions :global(.btn) {
      min-height: 72px;
      font-size: var(--fs-h1);
    }
    .home__actions :global(.btn--lg) {
      font-size: var(--fs-display);
      line-height: var(--lh-display);
    }
    .home__tag {
      padding: var(--s-4) var(--s-16);
    }
  }
  /* A laptop (BarScene `flank`): Play at one side of the table, the other two stacked at the other one. The middle
     column is the table's width, and it stays empty. */
  @media (min-width: 1100px) and (min-height: 640px) and (max-height: 879px) {
    /* The table takes what the wall leaves. */
    .home__table {
      width: calc(360px * var(--art));
      height: clamp(160px, 100dvh - 480px, 232px);
      margin-inline: auto;
    }
    .home__actions {
      grid-template-columns: minmax(0, 1fr) calc(360px * var(--art)) minmax(0, 1fr);
      grid-template-rows: 1fr 1fr;
      max-width: 82rem;
      height: 100%;
      gap: var(--s-12) var(--s-24);
      box-sizing: border-box;
      padding-block: var(--s-16) var(--s-12);
    }
    .home__actions :global(.btn) {
      grid-column: 3;
      justify-self: start;
      width: min(100%, 16rem);
      margin: 0;
      min-height: 0;
    }
    .home__actions :global(.btn--lg) {
      grid-column: 1;
      grid-row: 1 / -1;
      justify-self: end;
      width: min(100%, 18rem);
    }
  }

  /* the narrowest laptops: the cards overlap more, so the buttons keep their room at both sides */
  @media (min-width: 1100px) and (max-width: 1279px) and (min-height: 640px) and (max-height: 879px) {
    .home__table {
      width: calc(280px * var(--art));
    }
    .home__actions {
      grid-template-columns: minmax(0, 1fr) calc(280px * var(--art)) minmax(0, 1fr);
    }
    .home__actions :global(.btn) {
      padding-inline: var(--s-4);
      font-size: var(--fs-h2);
    }
    .home__actions :global(.btn--lg) {
      font-size: var(--fs-h1);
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
