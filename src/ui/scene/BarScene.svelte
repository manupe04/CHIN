<!--
  BarScene: the bodegón, composed from separate pieces that reflow with the width (S3, S6, S20). Only the welcome,
  Home and Options use it, inside <Shell background="bar">. From the back to the front:
    the wall     pennants on a string, lamp, menu chalkboard, clock, flag, picture frames, your `head` (the title)
    the back bar a few bottles on short planks with the Mozo between them, behind the counter
    the counter  a tin top with a brass rail over a tiled front: your `table` (full width, in front of the bar) and
                 your `children` (buttons), centred
  A dim layer darkens the edges, over the scenery and under the content.

  A phone stacks the wall above and beside the Mozo; a wide screen hangs it on both sides of him; a short landscape
  viewport puts the wall and the counter side by side. A small screen shows fewer pieces, never smaller ones.
  From 1100x640 the scene draws its art at 2x (--art is raised here, on its own root).

  Wall pieces: PNG files in assets/pixel/scenery/wall/ (native sizes in PIECE, transparent outside). A missing file
  renders nothing.

  Props
    head      optional: what hangs in the middle of the wall.
    table     optional: what stands in front of the bar, as wide as the screen.
    children  what is under it.
    flank     on a wide and not so tall screen, lay `children` over `table` instead of under it, so they can stand
              at both sides of it (`children` must then leave the middle free; only its buttons and links take the
              pointer there, so the table under them does too).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import lamp from '../../assets/pixel/scenery/lamp.svg';
  import mozoArt from '../../assets/pixel/avatars/mozo-large.svg?raw';

  let {
    head = undefined,
    table = undefined,
    children,
    flank = false,
  }: { head?: Snippet; table?: Snippet; children: Snippet; flank?: boolean } = $props();

  /** The Mozo stands behind the counter, so his portrait goes without its three backdrop colours. */
  const mozo = `data:image/svg+xml,${encodeURIComponent(mozoArt.replace(/<path fill="#(442219|572b1f|3a1d17)"[^>]*\/>/g, ''))}`;

  const found = import.meta.glob('../../assets/pixel/scenery/wall/*.png', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>;
  const art = (name: string) => found[`../../assets/pixel/scenery/wall/${name}.png`];

  /** Native width and height. */
  const PIECE = {
    'frame-diez': [56, 72],
    'frame-copa': [56, 72],
    'frame-obelisco': [56, 72],
    'frame-fileteado': [88, 56],
    'pennant-1': [32, 48],
    'pennant-2': [32, 48],
    'pennant-3': [32, 48],
    'pennant-4': [32, 48],
    'menu-board': [64, 80],
    flag: [48, 32],
    clock: [28, 28],
  } as const;

  const bottles = import.meta.glob('../../assets/pixel/scenery/bottles/*.svg', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>;
  const bottle = (name: string) => bottles[`../../assets/pixel/scenery/bottles/${name}.svg`];
  /** Native widths; every bottle is drawn standing on the plank. */
  const W: Record<string, number> = {
    'birra-mufa': 20,
    'cerveza-chamuyo': 20,
    'damajuana-vino-de-la-casa': 34,
    'fernet-bronca': 20,
    'jarra-pinguino': 28,
    'malbec-don-fulano': 20,
    'sifon-chispa': 28,
    'vermut-palermo': 20,
  };

  /** Everything on one side of the Mozo. `shelves` are short planks; the second one only shows where there is room. */
  const SIDES = [
    {
      side: 'left',
      pennants: [
        { name: 'pennant-1', only: '' },
        { name: 'pennant-2', only: '' },
        { name: 'pennant-3', only: 'wide' },
      ],
      extras: [
        { name: 'menu-board', only: '' },
        { name: 'clock', only: '' },
        { name: 'frame-copa', only: 'wide' },
      ],
      frame: 'frame-obelisco',
      shelves: [
        ['sifon-chispa', 'fernet-bronca', 'birra-mufa'],
        ['damajuana-vino-de-la-casa', 'malbec-don-fulano'],
      ],
    },
    {
      side: 'right',
      pennants: [
        { name: 'pennant-2', only: 'wide' },
        { name: 'pennant-3', only: '' },
        { name: 'pennant-4', only: '' },
      ],
      extras: [
        { name: 'flag', only: '' },
        { name: 'frame-fileteado', only: '' },
      ],
      frame: 'frame-diez',
      shelves: [
        ['vermut-palermo', 'jarra-pinguino', 'cerveza-chamuyo'],
        ['malbec-don-fulano', 'sifon-chispa'],
      ],
    },
  ] as const;
</script>

{#snippet piece(name: keyof typeof PIECE, only: string)}
  {#if art(name)}
    <img
      class={['bar__piece', only && `bar__piece--${only}`]}
      src={art(name)}
      alt=""
      style:--w={PIECE[name][0]}
      style:--h={PIECE[name][1]}
    />
  {/if}
{/snippet}

<div class={['bar', flank && 'bar--flank']}>
  <div class="bar__wall">
    <img class="bar__lamp" src={lamp} alt="" />
    {#each SIDES as { side, pennants, extras, frame, shelves } (side)}
      <div class="bar__side bar__side--{side}" aria-hidden="true">
        <div class="bar__string">
          {#each pennants as { name, only } (name)}{@render piece(name, only)}{/each}
        </div>
        <div class="bar__extras">
          {#each extras as { name, only } (name)}{@render piece(name, only)}{/each}
        </div>
        <div class="bar__nook">
          {@render piece(frame, '')}
          <div class="bar__shelves">
            {#each shelves as names, r (r)}
              <div class="bar__shelf">
                {#each names as name (name)}
                  <img src={bottle(name)} alt="" style:--w={W[name]} />
                {/each}
              </div>
            {/each}
          </div>
        </div>
      </div>
    {/each}
    <div class="bar__head">{@render head?.()}</div>
    <img class="bar__mozo" src={mozo} alt="" aria-hidden="true" />
  </div>
  <div class="bar__counter">
    {#if table}<div class="bar__table">{@render table()}</div>{/if}
    <div class="bar__front">{@render children()}</div>
  </div>
</div>

<style>
  .bar {
    position: relative;
    isolation: isolate;
    flex: 1 0 auto;
    display: flex;
    flex-direction: column;
    background-color: var(--wall-800);
    /* the counter: tin mixed from chalk and slate, and small petrol and bone tiles, held back so the buttons on
       them stay the most visible thing */
    --zinc-hi: color-mix(in srgb, var(--chalk) 72%, var(--teal-800));
    --zinc: color-mix(in srgb, var(--chalk-dim) 52%, var(--slate-700));
    --zinc-lo: color-mix(in srgb, var(--chalk-dim) 30%, var(--slate-800));
    --tile: calc(12px * var(--art));
    --top:
      linear-gradient(
          var(--ink-0) 0 2px,
          var(--zinc-hi) 2px 4px,
          var(--zinc) 4px 10px,
          var(--zinc-lo) 10px 16px,
          var(--ink-0) 16px 18px,
          var(--brass-300) 18px 20px,
          var(--brass-500) 20px 22px,
          var(--ink-0) 22px 24px,
          transparent 24px
        )
        top / 100% 100% no-repeat;
    --tiles:
      linear-gradient(90deg, var(--ink-0) 0 2px, transparent 2px) 0 24px / var(--tile) var(--tile),
      linear-gradient(var(--ink-0) 0 2px, transparent 2px) 0 24px / var(--tile) var(--tile),
      repeating-conic-gradient(
          color-mix(in srgb, var(--bone-400) 17%, var(--teal-900)) 0 25%,
          var(--teal-900) 0 50%
        )
        0 24px / calc(var(--tile) * 2) calc(var(--tile) * 2);
  }
  /* The dim: everything away from the middle goes toward black. Scenery sits under it, content over it. */
  .bar::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: radial-gradient(90% 72% at 50% 46%, transparent 45%, var(--c-dim) 110%);
  }

  /* Phone: pennants and lamp on top, then (tall phones) the small pieces, the title, and the Mozo with a picture
     and a few bottles at each side. */
  .bar__wall {
    /* the Mozo's whole factor, and how many of his native rows the counter hides */
    --mozo: 2;
    --hidden: 12;
    flex: 1 0 auto;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    grid-template-rows: auto auto minmax(min-content, 1fr) auto;
    grid-template-areas:
      'penl lamp penr'
      'ext  ext  ext'
      'head head head'
      'sidl mozo sidr';
    column-gap: var(--s-4);
    /* room for the back button where there is one (Shell) */
    padding-top: var(--shell-top, env(safe-area-inset-top, 0px));
    background: radial-gradient(60% 50% at 50% 22%, var(--c-glow), transparent);
  }
  /* On a phone the two sides are not boxes: their three parts are placed on the wall grid one by one. */
  .bar__side {
    display: contents;
  }

  .bar__lamp {
    grid-area: lamp;
    justify-self: center;
    width: calc(44px * var(--art));
    height: calc(40px * var(--art));
    /* the cord, which reaches the ceiling past the room kept for the back button */
    --cord: calc(var(--s-12) * var(--art) + var(--shell-top, 0px));
    margin-top: calc(-1 * var(--shell-top, 0px));
    padding-top: var(--cord);
    background: linear-gradient(var(--ink-0), var(--ink-0)) top / calc(2px * var(--art)) var(--cord) no-repeat;
  }

  .bar__piece {
    flex: none;
    width: calc(var(--w) * 1px * var(--art));
    height: calc(var(--h) * 1px * var(--art));
    filter: drop-shadow(calc(2px * var(--art)) calc(3px * var(--art)) 0 var(--c-shadow));
  }
  .bar__piece--wide {
    display: none;
  }

  /* The pennants hang from a cord tied across their top edge. */
  .bar__string {
    display: flex;
    align-self: start;
    justify-content: center;
    gap: var(--s-4);
    margin-top: var(--s-4);
    background: linear-gradient(var(--ink-0), var(--ink-0)) top / 100% calc(1px * var(--art)) no-repeat;
  }
  .bar__side--left .bar__string {
    grid-area: penl;
  }
  .bar__side--right .bar__string {
    grid-area: penr;
  }
  .bar__string .bar__piece:nth-child(even) {
    margin-top: calc(var(--s-4) * var(--art));
  }

  .bar__extras {
    display: none;
    grid-area: ext;
    align-items: center;
    gap: var(--s-8);
    padding: var(--s-8) var(--s-12) 0;
  }
  .bar__side--left .bar__extras {
    justify-self: start;
  }
  .bar__side--right .bar__extras {
    justify-self: end;
    flex-direction: row-reverse;
  }

  /* The sign stands out from the dim. */
  .bar__head {
    grid-area: head;
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--s-4);
    padding: var(--s-4) var(--s-8);
  }

  .bar__mozo {
    grid-area: mozo;
    align-self: end;
    justify-self: center;
    width: calc(96px * var(--mozo));
    height: calc((96px - 1px * var(--hidden)) * var(--mozo));
    object-fit: cover;
    object-position: top;
  }

  .bar__nook {
    display: flex;
    flex-direction: column;
    align-self: end;
    align-items: center;
    gap: var(--s-8);
    min-width: 0;
    padding-bottom: var(--s-4);
  }
  .bar__side--left .bar__nook {
    grid-area: sidl;
  }
  .bar__side--right .bar__nook {
    grid-area: sidr;
  }
  .bar__shelves {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--s-4) * var(--art));
  }
  /* A short plank with a few bottles on it, never a wall to wall shelf. */
  .bar__shelf {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: calc(2px * var(--art));
    height: calc(50px * var(--art));
    padding-inline: calc(2px * var(--art));
    border-bottom: calc(4px * var(--art)) solid var(--brass-500);
    background: linear-gradient(var(--brass-300), var(--brass-300)) bottom / 100% calc(2px * var(--art)) no-repeat;
    box-shadow: 0 calc(2px * var(--art)) 0 var(--ink-0);
  }
  .bar__shelf:nth-child(2) {
    display: none;
  }
  .bar__shelf img {
    flex: none;
    width: calc(var(--w) * 1px * var(--art));
  }

  /* The counter: the tin top, the brass rail and the tiles. */
  .bar__counter {
    position: relative;
    flex: none;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding-top: 24px;
    background: var(--top), var(--tiles);
  }
  .bar__table {
    position: relative;
    z-index: 2;
  }
  .bar__front {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-12);
    box-sizing: border-box;
    width: 100%;
    max-width: calc(var(--content-narrow) + var(--gutter) * 2);
    margin-inline: auto;
    padding: var(--s-8) var(--gutter) calc(env(safe-area-inset-bottom, 0px) + var(--s-8));
  }

  /* A short phone: no lamp, and the pennants move to the corners beside the title, so the Mozo gets their height. */
  @media (max-width: 767px) and (max-height: 779px) and (orientation: portrait) {
    .bar__wall {
      position: relative;
    }
    .bar__lamp {
      display: none;
    }
    .bar__string {
      position: absolute;
      top: var(--shell-top, 0px);
      margin-top: 0;
      padding-inline: var(--s-8);
      gap: var(--s-8);
    }
    .bar__side--left .bar__string {
      left: 0;
    }
    .bar__side--right .bar__string {
      right: 0;
    }
    .bar__head {
      padding-top: var(--s-12);
    }
  }
  /* the logo takes 240px: a narrow phone has room for one pennant at each side of it */
  @media (max-width: 439px) and (max-height: 779px) and (orientation: portrait) {
    .bar__side--left .bar__piece:nth-child(2),
    .bar__side--right .bar__string .bar__piece:nth-child(3) {
      display: none;
    }
  }
  /* The shortest phones: the Mozo gives back a few rows, still down to the bow tie. */
  @media (max-width: 767px) and (max-height: 679px) and (orientation: portrait) {
    .bar__wall {
      --hidden: 20;
    }
  }

  /* A tall phone has wall to spare: the small pieces and a second plank of bottles. A `flank` scene (Home) gives
     the small pieces' height to its bigger cards. */
  @media (max-width: 767px) and (min-height: 780px) {
    .bar__wall {
      --hidden: 8;
    }
    .bar__extras {
      display: flex;
    }
    .bar__shelf:nth-child(2) {
      display: flex;
    }
    .bar--flank .bar__extras {
      display: none;
    }
  }

  /* Wide: each side is a wall of its own, pennants over pieces over a picture and its bottles. */
  @media (min-width: 768px) and (min-height: 561px) {
    .bar__wall {
      --hidden: 16;
      grid-template-rows: auto minmax(min-content, 1fr) auto;
      grid-template-areas:
        'left lamp right'
        'left head right'
        'left mozo right';
      column-gap: var(--s-16);
    }
    .bar__side {
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
      gap: calc(var(--s-12) * var(--art));
      min-width: 0;
      padding: 0 var(--s-12) calc(var(--s-8) * var(--art));
    }
    .bar__side--left {
      grid-area: left;
    }
    .bar__side--right {
      grid-area: right;
    }
    .bar__string {
      align-self: center;
      margin-top: var(--s-8);
      margin-bottom: auto;
      padding-inline: calc(var(--s-24) * var(--art));
      gap: calc(var(--s-16) * var(--art));
    }
    .bar__extras {
      display: flex;
      justify-content: center;
      gap: calc(var(--s-16) * var(--art));
      margin-bottom: auto;
      padding: 0;
    }
    .bar__side--left .bar__extras,
    .bar__side--right .bar__extras {
      justify-self: auto;
    }
    .bar__nook {
      flex-direction: row;
      align-self: center;
      align-items: flex-end;
      gap: calc(var(--s-16) * var(--art));
      padding: 0;
    }
    /* the picture stays on the outer side, the bottles next to the Mozo */
    .bar__side--right .bar__nook {
      flex-direction: row-reverse;
    }
    .bar__shelves {
      flex-direction: row;
      align-items: flex-end;
      gap: calc(var(--s-12) * var(--art));
    }
  }
  @media (min-width: 1280px) and (min-height: 561px) {
    .bar__piece--wide,
    .bar__shelf:nth-child(2) {
      display: flex;
    }
  }
  /* A tall window from 900px: the Mozo goes to 3 and the lamp gives its height to him and the title. */
  @media (min-width: 900px) and (min-height: 880px) {
    .bar__wall {
      --mozo: 3;
    }
    .bar__lamp {
      display: none;
    }
    .bar__head {
      padding-top: var(--s-12);
    }
  }
  /* A computer: the art goes to 2x, the Mozo to 3, and the lamp gives its height to him and the title. The card
     sizes and the big type of tokens.css are computed on .shell, so they are set again here. */
  @media (min-width: 1100px) and (min-height: 640px) {
    .bar {
      --art: 2;
      --card-w: calc(72px * var(--art));
      --card-h: calc(100px * var(--art));
      --fs-title: 4.6667rem;
      --fs-tagline: 2.6667rem;
    }
    .bar__wall {
      --mozo: 3;
      --hidden: 14; /* the whole bow tie shows */
      column-gap: var(--s-8);
    }
    /* a screen with a back button has a lower counter (Options), so more of him shows */
    :global(.shell--back) .bar__wall {
      --hidden: 8;
    }
    /* the portrait's first rows are empty: they slide up behind the title */
    .bar__mozo {
      margin-top: calc(-6px * var(--mozo));
    }
    .bar__lamp {
      display: none;
    }
    .bar__head {
      padding-block: var(--s-4) 0;
    }
    .bar__side {
      justify-content: space-evenly;
      gap: var(--s-8);
      padding: var(--s-4) var(--s-4) var(--s-8);
    }
    .bar__string,
    .bar__extras {
      margin: 0;
    }
    .bar__front {
      max-width: 56rem;
    }
  }
  /* A short window (a browser with its bars showing): the house's lines go down a step. */
  @media (min-width: 1100px) and (min-height: 640px) and (max-height: 719px) {
    .bar {
      --fs-tagline: 2rem;
    }
    .bar__side {
      gap: var(--s-4);
      padding-bottom: var(--s-4);
    }
  }
  /* at 2x the third pennant, the second plank and the third picture need a really wide wall */
  @media (min-width: 1100px) and (max-width: 1439px) and (min-height: 640px) {
    .bar__piece--wide,
    .bar__shelf:nth-child(2) {
      display: none;
    }
    .bar__extras,
    .bar__nook {
      gap: var(--s-16);
    }
  }
  /* there the back button is over the wall's left side: the pennants make room for it, and the title, which is far
     from it, takes back the height kept for it */
  @media (min-width: 1100px) and (max-width: 1439px) and (min-height: 640px) and (max-height: 799px) {
    :global(.shell--back) .bar__string {
      display: none;
    }
    :global(.shell--back) .bar__head {
      margin-top: calc(var(--s-8) - var(--shell-top, 0px));
    }
  }
  /* Width to spare: nothing hangs far out in the corners, and the back button is far from the pieces. */
  @media (min-width: 1440px) and (min-height: 640px) {
    .bar__side {
      width: 100%;
      max-width: 34rem;
    }
    .bar__side--left {
      justify-self: end;
    }
    .bar__side--right {
      justify-self: start;
    }
    :global(.shell--back) .bar__wall {
      padding-top: var(--s-8);
    }
  }
  @media (min-width: 1200px) and (min-height: 800px) {
    :global(.shell--back) .bar__wall {
      --mozo: 4;
    }
  }
  @media (min-width: 1600px) and (min-height: 1000px) {
    .bar__wall {
      --mozo: 4;
    }
    :global(.shell--back) .bar__wall {
      --mozo: 5;
    }
  }
  /* A wide and not so tall screen (a laptop): `flank` puts the buttons beside the table, not under it. */
  @media (min-width: 1100px) and (min-height: 640px) and (max-height: 879px) {
    .bar--flank .bar__counter {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }
    .bar--flank .bar__table,
    .bar--flank .bar__front {
      grid-area: 1 / 1;
    }
    .bar--flank .bar__front {
      justify-content: center;
      max-width: none;
      padding-block: 0;
      pointer-events: none;
    }
    .bar--flank .bar__front :global(:is(button, a)) {
      pointer-events: auto;
    }
  }

  @media (orientation: landscape) and (max-height: 560px) {
    .bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
    /* no counter under the wall here, so the Mozo gets its top edge of his own */
    .bar__wall {
      --hidden: 28;
      padding-bottom: 24px;
      background:
        linear-gradient(
            var(--ink-0) 0 2px,
            var(--zinc-hi) 2px 4px,
            var(--zinc) 4px 10px,
            var(--zinc-lo) 10px 16px,
            var(--ink-0) 16px 18px,
            var(--brass-300) 18px 20px,
            var(--brass-500) 20px 22px,
            var(--ink-0) 22px 24px
          )
          bottom / 100% 24px no-repeat,
        radial-gradient(60% 50% at 50% 22%, var(--c-glow), transparent);
    }
    .bar__nook {
      padding-bottom: 0;
    }
    .bar__counter {
      padding-top: 0;
      background: var(--tiles);
    }
  }
</style>
