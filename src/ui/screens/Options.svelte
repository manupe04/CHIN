<!--
  Options (design/pixel/options.html): a chalkboard menu hung over the back bar, with the Mozo waiting at the
  table and the way back to Home. A fixed scene: every position is art pixels in the frame.

  Props
    go          navigate to another screen.
    ontutorial  open the tutorial (the router resets its end state first).

  With the text size Grande the names on the board, what the Mozo says and Volver grow; the lines under each
  name keep their size, because the board has no room for them on the fixed canvas.
-->
<script lang="ts">
  import mozoLarge from '../../assets/pixel/avatars/mozo-large.svg';
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { sfx } from '../../lib/sound';
  import Btn from '../Btn.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Say from '../atoms/Say.svelte';
  import Scene from '../scene/Scene.svelte';
  import type { Screen } from './screen';

  let { go, ontutorial }: { go: (screen: Screen) => void; ontutorial: () => void } = $props();

  const t = $derived(i18n.t);

  /** Copy this screen needs and the dictionary does not have yet (see the T5 report). */
  const MISSING = {
    es: {
      customizeDesc: 'Nombre y Avatar',
      settingsDesc: 'Sonido y texto',
      rulesDesc: 'Cómo se juega',
      tutorialDesc: 'Con el Mozo',
      mozoAlt: 'El Mozo, con delantal y bandeja',
      mozoSays: 'El Mozo dice:',
      mozoAsk: '¿Qué se te ofrece?',
      mozoHint: 'Elegí en la pizarra.',
    },
    en: {
      customizeDesc: 'Name and Avatar',
      settingsDesc: 'Sound and text',
      rulesDesc: 'How to play',
      tutorialDesc: 'With the Mozo',
      mozoAlt: 'The Mozo, with his apron and tray',
      mozoSays: 'The Mozo says:',
      mozoAsk: 'What will it be?',
      mozoHint: 'Pick from the board.',
    },
  };
  const extra = $derived(MISSING[i18n.lang]);

  /** The board, in the order of the mockup. */
  const rows = $derived([
    { name: t.customize, desc: extra.customizeDesc, open: () => go('custom') },
    { name: t.settings, desc: extra.settingsDesc, open: () => go('settings') },
    { name: t.rules, desc: extra.rulesDesc, open: () => go('rules') },
    { name: t.tutorial, desc: extra.tutorialDesc, open: ontutorial },
  ]);

  const grande = $derived(app.settings.look.text > 0);
  const id = $props.id();
</script>

<Scene label={t.options}>
  <nav class="opt__board panel panel--chalk at" class:opt--grande={grande} aria-labelledby="{id}-title">
    <h1 class="opt__title t-h1" id="{id}-title">{t.options}</h1>
    <hr class="opt__rule filete" />
    <ul class="opt__list">
      {#each rows as row (row.name)}
        <li>
          <button
            type="button"
            class="opt__row"
            onclick={() => {
              sfx('click');
              row.open();
            }}
          >
            <span class="opt__name">{row.name}</span>
            <span class="opt__desc ts-keep">{row.desc}</span>
            <Icon name="i-chevron" class="opt__go" />
          </button>
        </li>
      {/each}
    </ul>
  </nav>

  <div class="opt__mozo at" class:opt--grande={grande}>
    <span class="avatar-frame avatar-frame--xl">
      <span class="avatar-frame__art"><img src={mozoLarge} alt={extra.mozoAlt} /></span>
    </span>
  </div>
  <Say class="opt__say at {grande ? 'opt--grande' : ''}">
    <p><span class="sr-only">{extra.mozoSays} </span>{extra.mozoAsk}<span class="opt__hint ts-keep">{extra.mozoHint}</span></p>
  </Say>

  <div class="opt__back at" class:opt--grande={grande}>
    <Btn block onclick={() => go('home')}>{t.back}</Btn>
  </div>
</Scene>

<style>
  /* Portrait canvas 390 x 844: the board hangs at y 100 and ends at 408, the Mozo stands on the table at 500. */
  .opt__board {
    --x: 25;
    --y: 100;
    z-index: 3;
    box-sizing: border-box;
    width: calc(var(--px) * 340);
    margin: 0;
    padding: var(--s-12) var(--s-12) var(--s-8);
  }
  /* the two cords the board hangs from */
  .opt__board::before,
  .opt__board::after {
    content: '';
    position: absolute;
    top: calc(var(--px) * -14);
    width: var(--s-3);
    height: calc(var(--px) * 14);
    background: var(--ink-0);
    box-shadow: inset var(--px) 0 0 0 var(--wood-500);
  }
  .opt__board::before {
    left: calc(var(--px) * 48);
  }
  .opt__board::after {
    right: calc(var(--px) * 48);
  }
  .opt__title {
    margin: 0 var(--s-4) var(--s-6);
    color: var(--chalk);
    text-align: center;
  }
  .opt__rule {
    margin: 0 0 var(--s-4);
    opacity: 0.9;
  }
  .opt__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: 1fr;
  }
  .opt__row {
    position: relative;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    column-gap: var(--s-8);
    box-sizing: border-box;
    width: 100%;
    min-height: calc(var(--px) * 56);
    padding: var(--s-4) var(--s-8);
    color: var(--chalk);
    text-align: start;
    /* dotted chalk line under each row: 2 ap on, 2 ap off */
    background: linear-gradient(90deg, var(--slate-700) 50%, transparent 0) left bottom / calc(var(--px) * 4) var(--px) repeat-x;
  }
  .opt__list li:last-child .opt__row {
    background-image: none;
  }
  .opt__name {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--bone-100);
  }
  .opt__desc {
    grid-column: 1;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--chalk-dim);
  }
  .opt__row :global(.opt__go) {
    grid-column: 2;
    grid-row: 1 / span 2;
    color: var(--chalk-dim);
  }
  @media (hover: hover) {
    .opt__row:hover {
      background-color: var(--slate-700);
    }
    .opt__row:hover .opt__name,
    .opt__row:hover :global(.opt__go) {
      color: var(--gold-500);
    }
  }
  .opt__row:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * -4);
    background-color: var(--slate-700);
  }
  .opt__row:focus-visible .opt__name,
  .opt__row:focus-visible :global(.opt__go) {
    color: var(--gold-500);
  }

  .opt__mozo {
    --x: 24;
    --y: 500;
    z-index: 3;
  }
  /* his frame stands on the table: the same stepped ground shadow as an upright card */
  .opt__mozo::after {
    content: '';
    position: absolute;
    z-index: -1;
    left: calc(var(--px) * -3);
    bottom: calc(var(--px) * -4);
    width: calc(100% + var(--px) * 12);
    height: calc(var(--px) * 8);
    background: rgba(26, 16, 12, 0.62);
    clip-path: polygon(
      0 0,
      100% 0,
      100% calc(var(--px) * 2),
      calc(100% - var(--px) * 3) calc(var(--px) * 2),
      calc(100% - var(--px) * 3) calc(var(--px) * 5),
      calc(100% - var(--px) * 6) calc(var(--px) * 5),
      calc(100% - var(--px) * 6) 100%,
      0 100%
    );
  }
  :global(.opt__say) {
    --x: 148;
    --y: 526;
    z-index: 3;
    width: calc(var(--px) * 218);
  }
  :global(.opt__say) p {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--chalk);
  }
  .opt__hint {
    display: block;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--chalk-dim);
  }
  .opt__back {
    --x: 47;
    --y: 696;
    width: calc(var(--px) * 296);
  }
  .opt__back :global(.btn) {
    margin: 0;
  }
  /* Grande, portrait: nothing moves. The rows are 16 ap taller each, so the board ends at 472 and still clears
     the Mozo at 500; what he says wraps inside its board and Volver is 72 ap tall, above the front edge at 800. */

  @media (orientation: landscape) {
    /* Landscape canvas 720 x 450: the board is a two-column menu over the bar, the Mozo at the far table edge. */
    .opt__board {
      --x: 187;
      --y: 46;
      width: calc(var(--px) * 356);
      padding: var(--s-8) var(--s-12) var(--s-4);
    }
    .opt__board::before,
    .opt__board::after {
      display: none;
    }
    .opt__title {
      margin-bottom: var(--s-4);
    }
    .opt__list {
      grid-template-columns: 1fr 1fr;
      column-gap: var(--s-12);
    }
    .opt__list li:nth-last-child(2) .opt__row {
      background-image: none;
    }
    .opt__mozo {
      --x: 150;
      --y: 248;
    }
    :global(.opt__say) {
      --x: 274;
      --y: 274;
      width: calc(var(--px) * 190);
    }
    .opt__back {
      --x: 270;
      --y: 360;
      width: calc(var(--px) * 180);
    }
    /* Grande, landscape: the names are twice as wide, so the board widens to keep its two columns. It is also
       taller (it ends at 264) and pushes the Mozo down 22 ap, which leaves no row for Volver under him: Volver
       moves to his right, next to what he says, and that line keeps its size. */
    .opt__board.opt--grande {
      --x: 100;
      width: calc(var(--px) * 520);
    }
    .opt__mozo.opt--grande {
      --y: 270;
    }
    :global(.opt__say.opt--grande) {
      --y: 290;
      --fs-h2: var(--type-u);
      --lh-h2: calc(var(--px) * 24);
    }
    .opt__back.opt--grande {
      --x: 476;
      --y: 300;
      width: calc(var(--px) * 140);
    }
  }
</style>
