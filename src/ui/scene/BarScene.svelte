<!--
  BarScene: the bodegón, composed from separate pieces that reflow with the width (S3). Only the welcome, Home
  and Options use it, inside <Shell background="bar">. From the back to the front:
    the wall     lamp, picture frames, your `head` (title, chalk line)
    the back bar two shelves of bottles with the Mozo between them, behind the counter
    the counter  your `children` (cards, buttons, a menu board), centred, the brightest thing on screen
  A dim layer darkens the edges, over the scenery and under the content.

  On a short landscape viewport the wall and the counter sit side by side.

  Picture frames: drop PNG files in assets/pixel/scenery/wall/ with the names in FRAMES (native size there, wooden
  frame included, transparent outside). A missing file renders nothing.

  Props
    head      optional: what hangs on the wall.
    children  what is on the counter.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import lamp from '../../assets/pixel/scenery/lamp.svg';
  import mozoArt from '../../assets/pixel/avatars/mozo-large.svg?raw';

  let { head = undefined, children }: { head?: Snippet; children: Snippet } = $props();

  /** The Mozo stands behind the counter, so his portrait goes without its three backdrop colours. */
  const mozo = `data:image/svg+xml,${encodeURIComponent(mozoArt.replace(/<path fill="#(442219|572b1f|3a1d17)"[^>]*\/>/g, ''))}`;

  const found = import.meta.glob('../../assets/pixel/scenery/wall/frame-*.png', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>;

  /** `from` is the narrowest screen that hangs it: a phone shows fewer frames, never smaller ones. */
  interface Frame {
    name: 'obelisco' | 'diez' | 'fileteado' | 'copa' | 'tango';
    w: number;
    h: number;
    from: 'phone' | 'mid' | 'wide';
  }
  const FRAMES: { left: Frame[]; right: Frame[] } = {
    left: [
      { name: 'copa', w: 28, h: 36, from: 'mid' },
      { name: 'obelisco', w: 28, h: 36, from: 'phone' },
    ],
    right: [
      { name: 'diez', w: 28, h: 36, from: 'phone' },
      { name: 'fileteado', w: 44, h: 28, from: 'mid' },
      { name: 'tango', w: 28, h: 36, from: 'wide' },
    ],
  };
  const art = (name: string) => found[`../../assets/pixel/scenery/wall/frame-${name}.png`];

  const bottles = import.meta.glob('../../assets/pixel/scenery/bottles/*.svg', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>;
  const bottle = (name: string) => bottles[`../../assets/pixel/scenery/bottles/${name}.svg`];
  /** Native widths; every bottle is drawn standing on the plank. Listed from the Mozo outwards. */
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
  const row = (names: string[]) => [...names, ...names, ...names];
  const SHELVES = {
    left: [
      row(['sifon-chispa', 'fernet-bronca', 'malbec-don-fulano', 'damajuana-vino-de-la-casa', 'birra-mufa']),
      row(['jarra-pinguino', 'vermut-palermo', 'cerveza-chamuyo', 'sifon-chispa', 'malbec-don-fulano']),
    ],
    right: [
      row(['damajuana-vino-de-la-casa', 'vermut-palermo', 'birra-mufa', 'sifon-chispa', 'cerveza-chamuyo']),
      row(['fernet-bronca', 'malbec-don-fulano', 'jarra-pinguino', 'birra-mufa', 'vermut-palermo']),
    ],
  };
</script>

{#snippet frames(list: Frame[])}
  <div class="bar__frames">
    {#each list as frame (frame.name)}
      {#if art(frame.name)}
        <img
          class="bar__frame bar__frame--{frame.from}"
          src={art(frame.name)}
          alt=""
          style:--w={frame.w}
          style:--h={frame.h}
        />
      {/if}
    {/each}
  </div>
{/snippet}

{#snippet shelves(rows: string[][], side: 'left' | 'right')}
  <div class="bar__shelves bar__shelves--{side}">
    {#each rows as names, r (r)}
      <div class="bar__shelf">
        <div class="bar__bottles">
          {#each names as name, i (i)}
            <img src={bottle(name)} alt="" style:--w={W[name]} />
          {/each}
        </div>
      </div>
    {/each}
  </div>
{/snippet}

<div class="bar">
  <div class="bar__wall">
    <div class="bar__hang" aria-hidden="true">
      {@render frames(FRAMES.left)}
      <img class="bar__lamp" src={lamp} alt="" />
      {@render frames(FRAMES.right)}
    </div>
    <div class="bar__head">{@render head?.()}</div>
    <div class="bar__back" aria-hidden="true">
      {@render shelves(SHELVES.left, 'left')}
      <img class="bar__mozo" src={mozo} alt="" />
      {@render shelves(SHELVES.right, 'right')}
    </div>
  </div>
  <div class="bar__counter">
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
  .bar__wall {
    flex: 1 0 auto;
    display: flex;
    flex-direction: column;
    background: radial-gradient(60% 50% at 50% 22%, var(--c-glow), transparent);
  }

  .bar__hang {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: start;
    gap: var(--s-16);
    box-sizing: border-box;
    width: 100%;
    max-width: 52rem;
    margin-inline: auto;
    padding: 0 var(--s-12);
  }
  .bar__lamp {
    position: relative;
    grid-column: 2;
    width: calc(44px * var(--art));
    height: calc(40px * var(--art));
    margin-top: calc(env(safe-area-inset-top, 0px) + var(--s-8) * var(--art));
  }
  .bar__hang::before {
    /* the cord of the lamp */
    content: '';
    position: absolute;
    left: calc(50% - var(--art) * 1px);
    top: 0;
    width: calc(2px * var(--art));
    height: calc(env(safe-area-inset-top, 0px) + var(--s-12) * var(--art));
    background: var(--ink-0);
  }
  .bar__hang {
    position: relative;
  }
  .bar__frames {
    grid-row: 1;
    display: flex;
    justify-content: space-evenly;
    align-items: flex-start;
    gap: var(--s-8);
    padding-top: calc(env(safe-area-inset-top, 0px) + clamp(var(--s-24), 7dvh - 20px, var(--s-48)));
  }
  .bar__frames:first-child {
    grid-column: 1;
  }
  .bar__frames:last-child {
    grid-column: 3;
  }
  .bar__frame {
    flex: none;
    /* Never below 2x: at native size the pictures are too small to read on a phone. */
    --frame-scale: max(var(--art), 2);
    width: calc(var(--w) * 1px * var(--frame-scale));
    height: calc(var(--h) * 1px * var(--frame-scale));
    filter: drop-shadow(calc(2px * var(--frame-scale)) calc(3px * var(--frame-scale)) 0 var(--c-shadow));
  }
  .bar__frame:nth-child(even) {
    margin-top: calc(var(--s-12) * var(--art));
  }
  .bar__frame--mid,
  .bar__frame--wide {
    display: none;
  }
  /* On a phone the two pictures hang at the sides of the sign without taking height from it. */
  @media (max-width: 479px) {
    .bar__frames {
      height: 0;
    }
  }
  /* A short phone has no free wall beside the sign: no pictures rather than pictures over the title. */
  @media (max-width: 479px) and (max-height: 720px) {
    .bar__frames {
      display: none;
    }
  }
  @media (min-width: 480px) {
    .bar__frame--mid {
      display: block;
    }
  }
  @media (min-width: 768px) {
    .bar__frame--wide {
      display: block;
    }
  }

  /* The sign and the chalk line stand out from the dim. */
  .bar__head {
    position: relative;
    z-index: 2;
    flex: 1 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--s-12);
    padding: var(--s-8) var(--gutter);
  }

  .bar__back {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: end;
    gap: var(--s-12);
  }
  .bar__mozo {
    grid-column: 2;
    width: calc(96px * var(--art));
    height: calc(96px * var(--art));
  }
  .bar__shelves {
    display: grid;
    gap: calc(var(--s-4) * var(--art));
    padding-bottom: calc(var(--s-8) * var(--art));
    min-width: 0;
  }
  .bar__shelf {
    border-bottom: calc(6px * var(--art)) solid var(--wood-700);
    box-shadow:
      inset 0 calc(-2px * var(--art)) 0 var(--wood-900),
      0 calc(2px * var(--art)) 0 var(--ink-0);
  }
  /* Only whole bottles: the ones that do not fit wrap to a second line, which is cut off. */
  .bar__bottles {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    column-gap: calc(2px * var(--art));
    height: calc(50px * var(--art));
    overflow: hidden;
  }
  .bar__shelves--left .bar__bottles {
    flex-direction: row-reverse;
  }
  .bar__bottles img {
    flex: none;
    width: calc(var(--w) * 1px * var(--art));
  }

  .bar__counter {
    position: relative;
    flex: none;
    /* the counter top: four flat bands of wood, then the dark table surface in front of it */
    background:
      linear-gradient(
          var(--ink-0) 0 2px,
          var(--wood-300) 2px 4px,
          var(--wood-500) 4px 8px,
          var(--wood-700) 8px 16px,
          var(--ink-0) 16px 18px,
          transparent 18px
        )
        top / 100% 100% no-repeat,
      linear-gradient(var(--wood-800), var(--ink-0));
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
    padding: var(--s-24) var(--gutter) calc(env(safe-area-inset-bottom, 0px) + var(--s-16));
  }

  @media (orientation: landscape) and (max-height: 560px) {
    .bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
    .bar__counter {
      display: flex;
      flex-direction: column;
      justify-content: center;
      background: linear-gradient(var(--wood-800), var(--ink-0));
    }
    .bar__head {
      padding-block: var(--s-4);
      gap: var(--s-4);
    }
    .bar__shelves .bar__shelf:first-child {
      display: none;
    }
  }
</style>
