<!--
  Home (design/pixel/home.html): the title sign, the tagline on a chalkboard, five cards standing on the table
  and the three ways in. This is the reference screen of the pixel look; the pattern is:

    1. The root is a scene (Scene or LongScene). It applies the fit rule; the screen never sizes itself.
    2. Everything is placed in art pixels from the frame's top-left: class `at` (or `at at--c` to centre) plus an
       own class that sets --x / --y. Sizes are calc(var(--px) * k) or --s-*.
    3. The portrait canvas (390 x 844) is the default; the landscape canvas (720 x 450) goes under
       `@media (orientation: landscape)`.
    4. Shared looks are classes from src/styles/pixel.css (`sign`, `panel`, `filete`, `stand`) or atoms from
       src/ui/atoms; only the placement is written here.
    5. Motion only inside `@media (prefers-reduced-motion: no-preference)`, with steps().

  Props
    go   navigate to another screen.
-->
<script lang="ts">
  import type { Card as CardT } from '../../engine/types';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Card from '../Card.svelte';
  import Scene from '../scene/Scene.svelte';
  import type { Screen } from './screen';

  let { go }: { go: (screen: Screen) => void } = $props();

  const t = $derived(i18n.t);

  /** Copy this screen needs and the dictionary does not have yet (see the T1 report). */
  const MISSING = { es: { mainMenu: 'Menú principal' }, en: { mainMenu: 'Main menu' } };
  const extra = $derived(MISSING[i18n.lang]);

  /** The title in two tones: the first word in bone, the rest in gold. */
  const title = $derived(t.title.split(' '));

  /** The fan on the table: five cards 50 ap apart, on a shallow arc. `x` and `y` are art pixels inside the fan. */
  const fan: { card: CardT; x: number; y: number }[] = [
    { card: { id: 1, v: 7, s: 'oro' }, x: 0, y: 10 },
    { card: { id: 2, v: 3, s: 'basto' }, x: 50, y: 4 },
    { card: { id: 3, v: 12, s: 'copa' }, x: 100, y: 0 },
    { card: { id: 4, v: 1, s: 'espada' }, x: 150, y: 4 },
    { card: { id: 5, v: 11, s: 'oro' }, x: 200, y: 10 },
  ];
</script>

<Scene label={t.title}>
  <h1 class="sign sign--title home__sign at at--c" aria-label={t.title}>
    {#each title as word, i (i)}{#if i > 0}{' '}{/if}<span aria-hidden="true">{word}</span>{/each}
  </h1>
  <hr class="home__rule filete at" />
  <p class="home__plaque panel panel--chalk at at--c">{t.tagline}</p>

  <div class="home__fan at" aria-hidden="true">
    {#each fan as { card, x, y }, i (card.id)}
      <span class="stand" style:--cx={x} style:--cy={y} style:--i={i}><Card {card} /></span>
    {/each}
  </div>

  <nav class="home__actions at" aria-label={extra.mainMenu}>
    <Btn variant="primary" size="lg" onclick={() => go('rivals')}>{t.play}</Btn>
    <Btn onclick={() => go('powers')}>{t.powerUps}</Btn>
    <Btn onclick={() => go('options')}>{t.options}</Btn>
  </nav>
</Scene>

<style>
  /* All positions are art pixels in the scene frame. Portrait canvas 390 x 844: table far edge at y 412, front
     edge at y 800. Landscape canvas 720 x 450: far edge 228, front edge 424. */
  .home__sign {
    --y: 98;
  }
  .home__sign span + span {
    color: var(--gold-500);
  }
  .home__rule {
    --x: 83;
    --y: 182;
    width: calc(var(--px) * 224);
  }
  .home__plaque {
    --y: 200;
    margin-block: 0;
    padding: var(--s-6) var(--s-16);
    text-align: center;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--chalk);
    background-image: none;
  }
  /* The five cards stand upright on the table (billboards, never scaled), fanned 50 ap apart with a shallow arc. */
  .home__fan {
    --x: 59;
    --y: 494;
    width: calc(var(--px) * 272);
    height: calc(var(--px) * 112);
  }
  .home__fan .stand {
    position: absolute;
    left: calc(var(--px) * var(--cx));
    top: calc(var(--px) * var(--cy));
  }
  .home__actions {
    --x: 47;
    --y: 636;
    width: calc(var(--px) * 296);
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--s-12) var(--s-16);
  }
  .home__actions :global(.btn) {
    margin: 0;
    padding: 0 var(--s-8);
  }
  .home__actions :global(.btn--lg) {
    grid-column: 1 / -1;
  }

  @media (prefers-reduced-motion: no-preference) {
    .home__fan .stand {
      animation: deal 360ms steps(6) both;
      animation-delay: calc(var(--i) * 70ms);
    }
    @keyframes deal {
      from {
        transform: translateY(calc(var(--px) * 40));
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
  }

  @media (orientation: landscape) {
    /* glyphs start 1 ap below the lamp; the board then fits between the title and the shelf tiles (y 142) */
    .home__sign {
      --y: 28;
    }
    .home__rule {
      display: none;
    }
    .home__plaque {
      --y: 100;
      padding-block: var(--s-4);
    }
    .home__fan {
      --x: 224;
      --y: 244;
    }
    /* One row, one baseline: the three buttons share the same height and bottom edge; Jugar is wider and red. */
    .home__actions {
      --x: 160;
      --y: 366;
      width: calc(var(--px) * 400);
      grid-template-columns: 1.5fr 1fr 1fr;
      gap: var(--s-12);
      align-items: stretch;
    }
    .home__actions :global(.btn) {
      min-height: var(--h-ctl-lg);
    }
    .home__actions :global(.btn--lg) {
      grid-column: auto;
    }
  }
</style>
