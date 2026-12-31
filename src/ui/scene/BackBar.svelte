<!--
  BackBar: the cabinet behind the Mozo. It is the far plane of BarScene: drawn at --art, one whole factor under what
  stands on the counter, and veiled with the colour of the wall, so the Mozo and the glasses in front read as closer.
  Decoration only. The pennant sways, and now and then a bottle catches the light.

  It is kept in order: on the top shelf, at one side, the picture of the cup, the pennant of Argentina over a glass, whisky
  and fernet; rum over his head; at the other one soda, one cola and one juice, then gin and sparkling wine; clean glasses in the middle;
  vermouth and bitter at the bottom. The pictures won in La Vuelta hang there too: the
  newest beside the Mozo, the others further out, where the screen is wide enough. What is alike stands together. Nothing here is served: the full glasses are on the counter.

  In the Bodegón of another Región (`region`) the things are the ones of that place, out of its kit (bodegones.ts), and
  the only picture is the one won there. The glasses are the same everywhere.

  It fills its parent. The shelves share the height, and the bottles stay out where three do not fit. A shelf is filled
  from its middle outwards, so what comes first is behind the Mozo, and a piece that does not fit whole stays out. A
  parent wider than the screen hides the post of that side.
-->
<script lang="ts">
  import { vuelta } from '../../game/vuelta.svelte';
  import { PRIZES } from '../../torneo/prizes';
  import type { RegionId } from '../../torneo/regions';
  import Glint from '../motion/Glint.svelte';
  import { KIT, isAway, type KitPiece } from './bodegones';
  import { kitArt } from './kit';

  let { region }: { region?: RegionId } = $props();
  const away = $derived(isAway(region) ? region : null);

  const FOLDER = '../../assets/pixel/scenery/';
  const found = import.meta.glob('../../assets/pixel/scenery/{bottles,glasses,wall}/*.png', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>;

  const won = $derived(
    away ? (vuelta.isWon(away) ? [PRIZES[away].wall] : []) : vuelta.prizes.map((p) => p.wall).reverse(),
  );

  interface Piece {
    /** Its file in `scenery/`, or in the kit of the Región. */
    art: string;
    w: number;
    h: number;
    hung?: boolean;
  }
  /** What each Región has of its own, by letter. */
  const KIT_PIECES: Record<string, Piece & { art: KitPiece }> = {
    M: { art: 'centre', ...KIT.centre },
    B: { art: 'banner', ...KIT.banner, hung: true },
    X: { art: 'shelf-a', ...KIT['shelf-a'] },
    Y: { art: 'shelf-b', ...KIT['shelf-b'] },
    Z: { art: 'shelf-c', ...KIT['shelf-c'] },
  };
  const srcOf = (key: string) =>
    away && key in KIT_PIECES ? kitArt(away, KIT_PIECES[key].art) : found[`${FOLDER}${PIECES[key].art}.png`];

  /** What a letter of SHELVES stands for, with its native size. */
  const PIECES: Record<string, Piece> = $derived({
    ...KIT_PIECES,
    // the pictures won in La Vuelta, 1 the newest
    ...Object.fromEntries(won.map((art, i) => [i + 1, { art: `wall/${art}`, w: 56, h: 72 }])),
    s: { art: 'bottles/soda', w: 26, h: 58 },
    c: { art: 'bottles/cola', w: 20, h: 52 },
    j: { art: 'bottles/orange-juice', w: 28, h: 54 },
    y: { art: 'bottles/whisky', w: 26, h: 58 },
    r: { art: 'bottles/rum', w: 24, h: 58 },
    g: { art: 'bottles/gin', w: 24, h: 58 },
    e: { art: 'bottles/sparkling', w: 24, h: 58 },
    f: { art: 'bottles/fernet', w: 24, h: 58 },
    v: { art: 'bottles/vermouth', w: 22, h: 58 },
    b: { art: 'bottles/bitter', w: 24, h: 58 },
    u: { art: 'glasses/flute-empty', w: 14, h: 46 },
    w: { art: 'glasses/wine-empty', w: 20, h: 38 },
    k: { art: 'glasses/whisky-empty', w: 24, h: 24 },
    t: { art: 'glasses/tall-empty', w: 20, h: 36 },
    C: { art: 'wall/frame-copa', w: 56, h: 72 },
    A: { art: 'wall/pennant-argentina', w: 32, h: 48, hung: true },
  });
  /** From the top down: what is at the left and at the right of the middle, from it outwards, and what
      stands in the `middle`, over the head of the Mozo: 80 wide at most. */
  const hung = (...at: number[]) => at.filter((n) => n <= won.length).join('');
  const HOME = $derived([
    { kind: 'mixers', sides: [`CAkyy${hung(4, 5, 6, 7)}fffff`, `${hung(1)}scj${hung(2, 3)}ggeeeeee`], middle: 'rrr' },
    { kind: 'glasses', sides: ['wwwwwwuuuuuutttttt', 'wwwwwwuuuuuutttttt'] },
    { kind: 'bottles', sides: ['vvvvvvbbbbbbbb', 'vvvvvvbbbbbbbb'] },
  ]);
  const AWAY = $derived([
    { kind: 'mixers', sides: ['MBkXZYXZYXZY', `${hung(1)}YXZYXZYXZY`], middle: 'ZX' },
    { kind: 'glasses', sides: ['wwwwwwuuuuuutttttt', 'wwwwwwuuuuuutttttt'] },
    { kind: 'bottles', sides: ['ZZZYYYXXXZZZ', 'XXXZZZYYYXXX'] },
  ]);
  const SHELVES = $derived(away ? AWAY : HOME);
</script>

<!-- `wait`: this one catches the light, that many seconds from now. -->
{#snippet piece(key: string, wait?: number)}
  {@const { w, h, hung } = PIECES[key]}
  {@const src = srcOf(key)}
  <div class={['piece', { hung }]} style:--w={w} style:--h={h}>
    {#if hung}
      <!-- the rod, the cloth and its tip: the same picture cut in three, each part swinging wider than the one over it -->
      {#each ['rod', 'cloth', 'tip'] as part (part)}<img class={part} {src} alt="" />{/each}
    {:else}
      <img {src} alt="" />
    {/if}
    {#if wait !== undefined}<Glint x={7} y={h - 34} every={11} {wait} />{/if}
  </div>
{/snippet}

<div class="back" aria-hidden="true">
  {#each SHELVES as { kind, sides, middle }, i (kind)}
    <div class="back__shelf back__shelf--{kind}">
      {#each sides as side, j (j)}
        <div class="back__side">
          {#each side as key, n (n)}
            {@render piece(key, n === 3 + j ? 2 + i * 3.7 + j * 1.9 : undefined)}
          {/each}
        </div>
      {/each}
      {#if middle}
        <div class="back__middle">
          {#each middle as key, n (n)}{@render piece(key)}{/each}
        </div>
      {/if}
    </div>
  {/each}
</div>

<style>
  .back {
    box-sizing: border-box;
    position: absolute;
    inset: 0;
    display: flex;
    /* a shelf that does not fit goes to a second column, out of sight */
    flex-flow: column wrap;
    align-content: flex-start;
    border: solid color-mix(in srgb, var(--wood-700) 45%, var(--wall-900));
    border-width: calc(6px * var(--art)) calc(6px * var(--art)) 0;
    box-shadow: 0 0 0 calc(1px * var(--art)) var(--ink-0);
    background: var(--wall-900);
    overflow: hidden;
  }
  /* the air between the shelves and the Mozo, lighter where the lamp falls */
  .back::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(
      70% 90% at 50% 40%,
      color-mix(in srgb, var(--wall-700) 50%, transparent),
      color-mix(in srgb, var(--wall-900) 74%, transparent)
    );
  }
  .back__shelf {
    position: relative;
    /* the tallest piece and the board under it */
    flex: 1 0 calc(63px * var(--art));
    box-sizing: border-box;
    width: 100%;
    overflow: hidden;
    display: flex;
    border-bottom: calc(5px * var(--art)) solid var(--wood-700);
    /* the edge of the board that catches the light, and the shade of the board above */
    background:
      linear-gradient(var(--wood-300), var(--wood-300)) bottom / 100% calc(1px * var(--art)) no-repeat,
      linear-gradient(var(--ink-0), var(--ink-0)) top / 100% calc(5px * var(--art)) no-repeat;
  }
  .back__shelf--mixers {
    flex-basis: calc(77px * var(--art));
  }
  /* room for the middle */
  .back__shelf--mixers .back__side:first-child {
    padding-right: calc(44px * var(--art));
  }
  .back__shelf--mixers .back__side:nth-child(2) {
    padding-left: calc(42px * var(--art));
  }
  .back__side {
    flex: 1 1 0;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    align-content: flex-start;
    gap: calc(3px * var(--art));
    padding-left: calc(3px * var(--art));
  }
  .back__side:first-child {
    flex-direction: row-reverse;
    padding-left: 0;
  }
  /* makes the first line as tall as the shelf, so the next one is out of sight */
  .back__side::before {
    content: '';
    height: 100%;
    margin-inline-end: calc(-3px * var(--art));
  }
  /* the room is 44 at the left and 42 at the right */
  .back__middle {
    position: absolute;
    bottom: 0;
    left: calc(50% - 40px * var(--art));
    width: calc(78px * var(--art));
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: calc(3px * var(--art));
  }
  .piece {
    --u: calc(1px * var(--art));
    position: relative;
    flex: none;
    width: calc(var(--w) * 1px * var(--art));
    height: calc(var(--h) * 1px * var(--art));
  }
  .piece img {
    display: block;
    width: 100%;
    height: 100%;
  }
  .hung img {
    position: absolute;
    inset: 0;
  }
  .rod {
    clip-path: inset(0 0 calc(34 * var(--u)) 0);
  }
  .cloth {
    clip-path: inset(calc(14 * var(--u)) 0 calc(16 * var(--u)) 0);
  }
  .tip {
    clip-path: inset(calc(32 * var(--u)) 0 0 0);
  }
  @media (prefers-reduced-motion: no-preference) {
    .cloth {
      animation: back-cloth 4.8s steps(1, end) infinite;
    }
    .tip {
      animation: back-tip 4.8s steps(1, end) infinite;
    }
    /* Never more than one art pixel between a part and the next, or the cloth would tear. */
    @keyframes back-cloth {
      12.5% {
        translate: var(--u) 0;
      }
      50% {
        translate: 0 0;
      }
      62.5% {
        translate: calc(var(--u) * -1) 0;
      }
    }
    @keyframes back-tip {
      12.5%,
      37.5% {
        translate: var(--u) 0;
      }
      25% {
        translate: calc(var(--u) * 2) 0;
      }
      50% {
        translate: 0 0;
      }
      62.5%,
      87.5% {
        translate: calc(var(--u) * -1) 0;
      }
      75% {
        translate: calc(var(--u) * -2) 0;
      }
    }
  }
  /* the next piece stands under it, so it must be 24 wide and 24 tall at most */
  .back__shelf .hung {
    align-self: flex-start;
    margin-left: calc(-31px * var(--art));
  }
</style>
