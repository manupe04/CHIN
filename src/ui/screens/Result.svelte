<!--
  Result: the outcome first (Victoria or Derrota and the Rival reacting to it), then the numbers of the Partida and
  the record against that Rival, then what to do next. The back button goes Home.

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
  import Shell from '../scene/Shell.svelte';

  let {
    rival,
    onhome,
    onrematch,
    onrivals = undefined,
  }: { rival: RivalProfile; onhome: () => void; onrematch: () => void; onrivals?: () => void } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(i18n.t.match);
  const uid = $props.id();

  /** Minutes and seconds, both with two digits: "03:42". */
  const clock = (ms: number) => {
    const s = Math.round(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  const result = $derived(session.result);
  const short = $derived(copy.short[rival.id]);
  const lines = $derived(copy.lines[rival.id]);
  const line = $derived(result && lines ? (result.won ? lines.won : lines.lost)(app.name) : undefined);
  /** The record against this Rival; the Partida that just ended is already counted in it. */
  const record = $derived(app.history.rivals[rival.id] ?? { w: 0, l: 0 });
  const title = $derived(result ? (result.won ? t.victory : t.defeat) : t.title);
</script>

<Shell label={title} width="wide" onback={onhome}>
  {#if result}
    <div class="rs">
      <div class="rs__outcome">
        <h1 class="sign sign--xl rs__title" class:sign--gold={result.won} class:sign--cold={!result.won}>{title}</h1>
        <div class="rs__rival" class:rs__rival--quiet={!line}>
          <div class="rs__portrait">
            <Portrait recipe={rival.avatar} size="xl" title={line ? '' : rival.name} />
            <!-- A few pixels drawn over the 32 x 32 portrait, on its own grid: the Rival sweats after losing. -->
            <span class="rs-react" class:rs-react--sweat={result.won} class:rs-react--smug={!result.won} aria-hidden="true"></span>
          </div>
          {#if line}
            <figure class="rs__say">
              <figcaption>{copy.says(short)}</figcaption>
              <blockquote>{line}</blockquote>
            </figure>
          {/if}
        </div>
      </div>

      <div class="rs__numbers">
        <section aria-labelledby="{uid}-bill">
          <h2 class="rs__head" id="{uid}-bill">{copy.bill}</h2>
          <dl>
            <div class="rs__row"><dt>{t.time}</dt><dd>{clock(result.ms)}</dd></div>
            <div class="rs__row"><dt>{copy.chinsOk}</dt><dd>{result.chinOk}</dd></div>
            <div class="rs__row"><dt>{copy.chinsBad}</dt><dd>{result.chinBad}</dd></div>
            {#if session.view?.options.powerUps}
              <div class="rs__row"><dt>{t.powersUsed}</dt><dd>{result.powers}</dd></div>
            {/if}
            <div class="rs__row"><dt>{t.cardsPlayed}</dt><dd>{result.cards}</dd></div>
          </dl>
        </section>
        <section aria-labelledby="{uid}-hist">
          <h2 class="rs__head" id="{uid}-hist">{copy.historyWith(short)}</h2>
          <p class="rs__record">
            <span class="rs__won">{copy.won(record.w)}</span>
            <span class="rs__lost">{copy.lost(record.l)}</span>
            <span class="rs__plus">{result.won ? copy.plusWin : copy.plusLoss}</span>
          </p>
        </section>
      </div>
    </div>
  {/if}

  {#snippet foot()}
    {#if result}
      <div class="rs__actions">
        <Btn variant="primary" size="lg" block onclick={onrematch}>{t.rematch}</Btn>
        {#if onrivals}<Btn block onclick={onrivals}>{copy.changeRival}</Btn>{/if}
      </div>
    {/if}
  {/snippet}
</Shell>

<style>
  .rs {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    width: 100%;
    max-width: var(--content-narrow);
    margin: auto;
  }
  .rs__outcome {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
  }
  .rs__title {
    margin: 0;
  }
  .rs__rival {
    display: flex;
    align-items: center;
    gap: var(--s-16);
  }
  .rs__rival--quiet {
    justify-content: center;
  }
  .rs__portrait {
    position: relative;
    flex: none;
  }
  .rs__say {
    margin: 0;
    min-width: 0;
  }
  .rs__say figcaption {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .rs__say blockquote {
    margin: var(--s-4) 0 0;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    text-wrap: pretty;
  }
  .rs__numbers {
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
  }
  .rs__head {
    margin: 0 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .rs__numbers dl {
    margin: 0;
  }
  .rs__row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--s-12);
    line-height: var(--lh-small);
  }
  .rs__row dd {
    margin: 0;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    font-variant-numeric: tabular-nums;
    color: var(--c-text-strong);
  }
  .rs__record {
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--s-16);
    margin: 0;
  }
  .rs__won {
    color: var(--green-100);
  }
  .rs__lost {
    color: var(--red-100);
  }
  .rs__plus {
    color: var(--gold-100);
    margin-inline-start: auto;
  }
  .rs__actions {
    display: flex;
    flex-direction: column;
    gap: var(--s-8);
    width: min(100%, 22rem);
  }

  /* A short phone: tighter, and the two actions share one row so that everything is in view. */
  @media (max-height: 700px) {
    .rs,
    .rs__outcome {
      gap: var(--s-12);
    }
    .rs__actions {
      flex-direction: row;
      width: 100%;
    }
    .rs__actions :global(.btn) {
      flex: 1 1 auto;
      width: auto;
      padding-inline: var(--s-8);
    }
  }

  /* Reactions: single pixels of the portrait's own 32 x 32 grid (--q = one of them, 3px at this size), drawn as
     hard shadows of a 1 x 1 box that starts at the top-left of the picture (4px inside the frame). */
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
      calc(var(--q) * 13) calc(var(--q) * 17) 0 0 var(--red-900),
      calc(var(--q) * 18) calc(var(--q) * 17) 0 0 var(--red-900),
      calc(var(--q) * 5) calc(var(--q) * 4) 0 0 var(--gold-500),
      calc(var(--q) * 4) calc(var(--q) * 5) 0 0 var(--gold-500),
      calc(var(--q) * 6) calc(var(--q) * 5) 0 0 var(--gold-500),
      calc(var(--q) * 5) calc(var(--q) * 6) 0 0 var(--gold-500),
      calc(var(--q) * 5) calc(var(--q) * 5) 0 0 var(--gold-100);
  }
  .rs-react--sweat {
    box-shadow:
      calc(var(--q) * 13) calc(var(--q) * 19) 0 0 var(--red-900),
      calc(var(--q) * 18) calc(var(--q) * 19) 0 0 var(--red-900),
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

  /* Two columns: the outcome on the left, the numbers on the right, the two actions in one row. */
  @media (min-width: 768px), (orientation: landscape) and (max-height: 560px) {
    .rs {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: center;
      gap: var(--s-48);
      max-width: 52rem;
    }
    .rs__actions {
      flex-direction: row;
      width: min(100%, 30rem);
    }
    .rs__actions :global(.btn) {
      flex: 1 1 0;
      width: auto;
      min-width: 0;
      padding-inline: var(--s-8);
    }
  }
  @media (min-width: 900px) and (min-height: 880px) {
    .rs__portrait :global(.avatar-frame) {
      --av: 128;
    }
    .rs-react {
      --q: 4px;
    }
  }
  @media (orientation: landscape) and (max-height: 560px) {
    .rs__title {
      font-size: var(--fs-h1);
      line-height: var(--lh-h1);
    }
    .rs__numbers {
      gap: var(--s-4);
    }
    .rs__row {
      line-height: var(--lh-h2);
    }
    .rs__head {
      margin: 0;
    }
    .rs__row dd {
      font-size: var(--fs-body);
    }
  }
</style>
