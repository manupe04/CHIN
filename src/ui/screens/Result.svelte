<!--
  Result (design/pixel/result.html): who won, painted on the wall (gold for a victory, cold for a defeat), the
  Rival's portrait reacting to it (sweating after losing, smug after winning) with what they say on a chalkboard,
  "la cuenta de la Partida" (the numbers of the match), the record against that Rival and what to do next.

  Portrait: the bill and the record sit on the table and the buttons stay under them; the room is cut under the
  bottle shelf (318 ap instead of 392) so that all of it fits the canvas without scrolling.
  Landscape: the mockup's fixed 720 x 450 frame. Bill left, record and buttons right, placed in art pixels.

  Props
    rival      the Rival of the Partida that ended.
    onhome     back to Home.
    onrematch  play the same Rival again (goes to the preparation).
    onrivals   optional: go and pick another Rival. Without it the "Cambiar de Rival" button is not shown.
-->
<script lang="ts">
  import type { RivalProfile } from '../../bot/bot';
  import { app, session } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import LongScene from '../scene/LongScene.svelte';
  import { matchCopy, RIVAL_SHORT, rivalLine } from './match/copy';

  let {
    rival,
    onhome,
    onrematch,
    onrivals = undefined,
  }: { rival: RivalProfile; onhome: () => void; onrematch: () => void; onrivals?: () => void } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(matchCopy());
  const uid = $props.id();

  /** Where the body starts in each layout, in art pixels from the top of the frame. */
  const ROOM = 318;
  const TOP = 338;
  const TOP_WIDE = 230;

  /** Minutes and seconds, both with two digits: "03:42". */
  const clock = (ms: number) => {
    const s = Math.round(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  const result = $derived(session.result);
  const short = $derived(RIVAL_SHORT[rival.id]);
  const line = $derived(result ? rivalLine(rival.id, result.won, app.name) : undefined);
  /** The record against this Rival; the Partida that just ended is already counted in it. */
  const record = $derived(app.history.rivals[rival.id] ?? { w: 0, l: 0 });
  const title = $derived(result ? (result.won ? t.victory : t.defeat) : t.title);
</script>

<LongScene label={title} bodyLabel={copy.bill} room={ROOM} top={TOP} topWide={TOP_WIDE}>
  {#snippet wall()}
    {#if result}
      <h1 class="sign sign--xl rs-sign at at--c" class:sign--gold={result.won} class:sign--cold={!result.won}>{title}</h1>
      <div class="rs-portrait at">
        <Portrait recipe={rival.avatar} size="xl" />
        <!-- A few pixels drawn over the 32 x 32 portrait, on its own grid: the Rival sweats after losing. -->
        <span class="rs-react" class:rs-react--sweat={result.won} class:rs-react--smug={!result.won} aria-hidden="true"></span>
      </div>
      {#if line}
        <div class="rs-say panel panel--chalk at">
          <h2 class="panel__title">{copy.says(short)}</h2>
          <p>{line}</p>
        </div>
      {/if}
    {/if}
  {/snippet}

  {#if result}
    <section class="panel panel--chalk rs-bill" aria-labelledby="{uid}-bill">
      <h2 class="panel__title" id="{uid}-bill">{copy.bill}</h2>
      <dl>
        <div class="rs-row"><dt>{t.time}</dt><span class="rs-dots" aria-hidden="true"></span><dd>{clock(result.ms)}</dd></div>
        <div class="rs-row"><dt>{copy.chinsOk}</dt><span class="rs-dots" aria-hidden="true"></span><dd>{result.chinOk}</dd></div>
        <div class="rs-row"><dt>{copy.chinsBad}</dt><span class="rs-dots" aria-hidden="true"></span><dd>{result.chinBad}</dd></div>
        {#if session.view?.options.powerUps}
          <div class="rs-row"><dt>{t.powersUsed}</dt><span class="rs-dots" aria-hidden="true"></span><dd>{result.powers}</dd></div>
        {/if}
        <div class="rs-row"><dt>{t.cardsPlayed}</dt><span class="rs-dots" aria-hidden="true"></span><dd>{result.cards}</dd></div>
      </dl>
    </section>
    <section class="panel rs-hist" aria-labelledby="{uid}-hist">
      <h2 class="panel__title" id="{uid}-hist">{copy.historyWith(short)}</h2>
      <p class="tag-row">
        <span class="tag tag--green">{copy.won(record.w)}</span>
        <span class="tag tag--red">{copy.lost(record.l)}</span>
        {#if result.won}
          <span class="tag tag--gold">{copy.plusWin}</span>
        {:else}
          <span class="tag tag--plain">{copy.plusLoss}</span>
        {/if}
      </p>
    </section>
  {/if}

  {#snippet foot()}
    {#if result}
      <div class="rs-actions">
        <Btn variant="primary" size="lg" onclick={onrematch}>{t.rematch}</Btn>
        <div class="rs-actions__row" class:rs-actions__row--one={!onrivals}>
          {#if onrivals}<Btn onclick={onrivals}>{copy.changeRival}</Btn>{/if}
          <Btn onclick={onhome}>{t.home}</Btn>
        </div>
      </div>
    {/if}
  {/snippet}
</LongScene>

<style>
  /* Wall positions are art pixels in the scene frame: portrait canvas 390 x 844, landscape 720 x 450. */
  .rs-sign {
    --y: 86;
  }
  .rs-portrait {
    --x: 14;
    --y: 152;
    z-index: 3;
    margin: 0;
  }
  .rs-say {
    --x: 132;
    --y: 160;
    width: calc(var(--px) * 244);
    box-sizing: border-box;
    margin: 0;
    padding: var(--s-6) var(--s-8) var(--s-8);
  }
  .rs-say .panel__title {
    margin: 0;
  }
  .rs-say p {
    margin: 0;
    color: var(--chalk);
  }

  /* Reactions: single pixels of the portrait's own 32 x 32 grid (--q = one of them, 3 ap at this size), drawn as
     hard shadows of a 1 x 1 box that starts at the top-left of the picture (4 ap inside the frame). */
  .rs-react {
    --q: calc(var(--px) * 3);
    position: absolute;
    left: calc(var(--px) * 4);
    top: calc(var(--px) * 4);
    width: var(--q);
    height: var(--q);
    pointer-events: none;
  }
  .rs-react--smug {
    box-shadow:
      calc(var(--q) * 13) calc(var(--q) * 17) 0 0 #63121f,
      calc(var(--q) * 18) calc(var(--q) * 17) 0 0 #63121f,
      calc(var(--q) * 5) calc(var(--q) * 4) 0 0 var(--gold-500),
      calc(var(--q) * 4) calc(var(--q) * 5) 0 0 var(--gold-500),
      calc(var(--q) * 6) calc(var(--q) * 5) 0 0 var(--gold-500),
      calc(var(--q) * 5) calc(var(--q) * 6) 0 0 var(--gold-500),
      calc(var(--q) * 5) calc(var(--q) * 5) 0 0 var(--gold-100);
  }
  .rs-react--sweat {
    box-shadow:
      calc(var(--q) * 13) calc(var(--q) * 19) 0 0 #63121f,
      calc(var(--q) * 18) calc(var(--q) * 19) 0 0 #63121f,
      calc(var(--q) * 26) calc(var(--q) * 14) 0 0 var(--ink-0),
      calc(var(--q) * 28) calc(var(--q) * 13) 0 0 var(--ink-0),
      calc(var(--q) * 27) calc(var(--q) * 14) 0 0 var(--ink-0),
      calc(var(--q) * 29) calc(var(--q) * 12) 0 0 var(--ink-0),
      calc(var(--q) * 28) calc(var(--q) * 10) 0 0 var(--ink-0),
      calc(var(--q) * 27) calc(var(--q) * 9) 0 0 var(--ink-0),
      calc(var(--q) * 24) calc(var(--q) * 10) 0 0 var(--ink-0),
      calc(var(--q) * 25) calc(var(--q) * 9) 0 0 var(--ink-0),
      calc(var(--q) * 23) calc(var(--q) * 12) 0 0 var(--ink-0),
      calc(var(--q) * 24) calc(var(--q) * 13) 0 0 var(--ink-0),
      calc(var(--q) * 26) calc(var(--q) * 8) 0 0 var(--ink-0),
      calc(var(--q) * 29) calc(var(--q) * 11) 0 0 var(--ink-0),
      calc(var(--q) * 25) calc(var(--q) * 14) 0 0 var(--ink-0),
      calc(var(--q) * 23) calc(var(--q) * 11) 0 0 var(--ink-0),
      calc(var(--q) * 26) calc(var(--q) * 13) 0 0 var(--blue-300),
      calc(var(--q) * 25) calc(var(--q) * 11) 0 0 var(--blue-100),
      calc(var(--q) * 26) calc(var(--q) * 10) 0 0 var(--blue-300),
      calc(var(--q) * 27) calc(var(--q) * 13) 0 0 var(--blue-300),
      calc(var(--q) * 28) calc(var(--q) * 12) 0 0 var(--blue-300),
      calc(var(--q) * 27) calc(var(--q) * 10) 0 0 var(--blue-300),
      calc(var(--q) * 25) calc(var(--q) * 10) 0 0 var(--blue-300),
      calc(var(--q) * 24) calc(var(--q) * 12) 0 0 var(--blue-300),
      calc(var(--q) * 26) calc(var(--q) * 9) 0 0 var(--blue-300),
      calc(var(--q) * 28) calc(var(--q) * 11) 0 0 var(--blue-300),
      calc(var(--q) * 25) calc(var(--q) * 13) 0 0 var(--blue-300),
      calc(var(--q) * 26) calc(var(--q) * 12) 0 0 var(--blue-300),
      calc(var(--q) * 24) calc(var(--q) * 11) 0 0 var(--blue-300),
      calc(var(--q) * 27) calc(var(--q) * 12) 0 0 var(--blue-300),
      calc(var(--q) * 26) calc(var(--q) * 11) 0 0 var(--blue-300),
      calc(var(--q) * 27) calc(var(--q) * 11) 0 0 var(--blue-300),
      calc(var(--q) * 25) calc(var(--q) * 12) 0 0 var(--blue-300);
  }

  /* The bill: one line per number, a dotted leader between the word and the figure. */
  .rs-bill,
  .rs-hist {
    flex: none;
    margin: 0;
  }
  .rs-bill .panel__title,
  .rs-hist .panel__title {
    margin: 0 0 var(--s-4);
  }
  .rs-bill dl {
    margin: 0;
  }
  .rs-row {
    display: flex;
    align-items: baseline;
    gap: var(--s-6);
  }
  .rs-row dt {
    color: var(--chalk);
  }
  .rs-dots {
    flex: 1 1 auto;
    min-width: var(--s-8);
    height: calc(var(--px) * 18);
    align-self: flex-end;
    background: linear-gradient(90deg, var(--chalk-dim) 50%, transparent 0) 0 calc(var(--px) * 16) / calc(var(--px) * 4) var(--px) repeat-x;
  }
  .rs-row dd {
    margin: 0;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--c-text-strong);
  }

  .rs-actions {
    flex: 1 1 100%;
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--s-12);
  }
  .rs-actions :global(.btn) {
    margin: 0 0 var(--s-4);
  }
  .rs-actions__row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--s-12);
  }
  .rs-actions__row--one {
    grid-template-columns: 1fr;
  }

  @media (orientation: landscape) {
    .rs-sign {
      --y: 40;
      font-size: var(--fs-title);
      line-height: var(--lh-title);
    }
    .rs-portrait {
      --x: 596;
      --y: 12;
    }
    .rs-say {
      --x: 180;
      --y: 128;
      width: calc(var(--px) * 360);
    }
    /* The mockup's fixed frame: each block is placed in art pixels. They are positioned from the panel that holds
       the body, which starts 230 ap down the frame (TOP_WIDE), so the frame positions below are minus 230. */
    .rs-bill,
    .rs-hist,
    .rs-actions {
      position: absolute;
      box-sizing: border-box;
    }
    .rs-bill {
      left: calc(var(--px) * 40);
      top: 0;
      width: calc(var(--px) * 316);
    }
    .rs-hist {
      left: calc(var(--px) * 372);
      top: 0;
      width: calc(var(--px) * 308);
    }
    .rs-actions {
      left: calc(var(--px) * 372);
      top: calc(var(--px) * (322 - 230));
      width: calc(var(--px) * 308);
    }
  }
</style>
