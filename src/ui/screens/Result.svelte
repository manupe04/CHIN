<!--
  Result: Victoria or Derrota on the row of the back button, and two equal boards: the Rival reacting to it, and the
  numbers of the Partida with the record against that Rival. What to do next is under them, each button as wide as
  the board over it. Nothing scrolls. The back button goes Home.

  Props
    rival      the Rival of the Partida that ended.
    onhome     back to Home.
    onrematch  play the same Rival again (goes to the preparation).
    onrivals   optional: go and pick another Rival. Without it the "Cambiar de Rival" button is not shown.
    ontour     go on with La Vuelta: after a Partida of a Torneo, where only a lost Final can be played again, and
               after the Partida that follows the tutorial, while La Vuelta has not been started, as an invitation.
-->
<script lang="ts">
  import type { RivalProfile } from '../../bot/bot';
  import { app, session } from '../../game/session.svelte';
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import Shell from '../scene/Shell.svelte';

  let {
    rival,
    onhome,
    onrematch,
    onrivals = undefined,
    ontour = undefined,
  }: {
    rival: RivalProfile;
    onhome: () => void;
    onrematch: () => void;
    onrivals?: () => void;
    ontour?: () => void;
  } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(i18n.t.match);
  const uid = $props.id();

  /** Minutes and seconds, both with two digits: "03:42". */
  const clock = (ms: number) => {
    const s = Math.round(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  const result = $derived(session.result);
  const says = $derived(i18n.rival(rival.id));
  const short = $derived(says.short);
  const line = $derived(result ? (result.won ? says.won : says.lost)(app.name) : undefined);
  /** What the Partida did to the Tabla, when it was one of a Torneo and not the Final. */
  const torneo = $derived(result?.torneo);
  const isFinal = $derived(torneo?.round === 0);
  /** The record against this Rival; the Partida that just ended is already counted in it. */
  const record = $derived(app.history.rivals[rival.id] ?? { w: 0, l: 0 });
  const title = $derived(result ? (result.won ? t.victory : t.defeat) : t.title);
</script>

<Shell label={title} {title} tone={result ? (result.won ? 'gold' : 'cold') : undefined} width="wide" onback={onhome}>
  {#if result}
    <div class={['rs', line && 'rs--says']}>
      <div class="panel rs__board rs__rival">
        <div class="rs__portrait">
          <Portrait recipe={rival.avatar} size="xl" />
          <!-- A few pixels drawn over the 32 x 32 portrait, on its own grid: the Rival sweats after losing. -->
          <span class="rs-react" class:rs-react--sweat={result.won} class:rs-react--smug={!result.won} aria-hidden="true"></span>
        </div>
        {#if line}
          <figure class="rs__say">
            <figcaption>{copy.says(short)}</figcaption>
            <blockquote>{line}</blockquote>
          </figure>
        {:else}
          <p class="rs__name">{rival.name}</p>
        {/if}
      </div>

      <div class="panel rs__board rs__numbers">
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
        {#if torneo && !isFinal}
          <section aria-labelledby="{uid}-tour">
            <h2 class="rs__head" id="{uid}-tour">{t.vuelta.regions[torneo.region]}</h2>
            <p class="rs__record">
              <span class={torneo.points ? 'rs__won' : 'rs__lost'}>{t.vuelta.earned(torneo.points)}</span>
              <span>{t.vuelta.nowAt(vuelta.place(torneo.region))}</span>
            </p>
          </section>
        {:else}
        <section aria-labelledby="{uid}-hist">
          <h2 class="rs__head" id="{uid}-hist">{copy.historyWith(short)}</h2>
          <p class="rs__record">
            <span class="rs__won">{copy.won(record.w)}</span>
            <span class="rs__lost">{copy.lost(record.l)}</span>
            <span class="rs__plus">{result.won ? copy.plusWin : copy.plusLoss}</span>
          </p>
        </section>
        {/if}
      </div>

      <div class="rs__actions">
        {#if ontour}
          <!-- A Partida of the Tabla is played once; only a lost Final can be tried again. -->
          {#if isFinal && !result.won}
            <Btn variant="primary" size="lg" block onclick={onrematch}>{t.vuelta.retryFinal}</Btn>
            <Btn size="lg" block onclick={ontour}>{t.vuelta.toTable}</Btn>
          {:else}
            <Btn variant="primary" size="lg" block onclick={ontour}>{torneo ? t.next : t.vuelta.name}</Btn>
            {#if !torneo}<Btn size="lg" block onclick={onrematch}>{t.rematch}</Btn>{/if}
          {/if}
        {:else}
          <Btn variant="primary" size="lg" block onclick={onrematch}>{t.rematch}</Btn>
          {#if onrivals}<Btn block onclick={onrivals}>{copy.changeRival}</Btn>{/if}
        {/if}
      </div>
    </div>
  {/if}
</Shell>

<style>
  /* --f is the whole factor of the portrait and of the pixels drawn over it. */
  .rs {
    --f: 8;
    flex: 1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-content: center;
    gap: var(--s-24) var(--s-32);
    width: 100%;
    max-width: 60rem;
    margin-inline: auto;
  }
  .rs__board {
    box-sizing: border-box;
    min-width: 0;
    margin: 0;
    padding: var(--s-24) var(--s-32);
  }
  .rs__rival {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--s-16);
    text-align: center;
  }
  .rs__portrait {
    position: relative;
    flex: none;
  }
  .rs__portrait :global(.avatar-frame) {
    --av: calc(32 * var(--f));
  }
  .rs__name {
    margin: 0;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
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
    justify-content: space-evenly;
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
    grid-column: 1 / -1;
    display: flex;
    gap: var(--s-32);
  }
  .rs__actions :global(.btn) {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
    padding-inline: var(--s-8);
  }

  /* Reactions: single pixels of the portrait's own 32 x 32 grid (--q = one of them, --f px), drawn as
     hard shadows of a 1 x 1 box that starts at the top-left of the picture (4px inside the frame). */
  .rs-react {
    --q: calc(var(--px) * var(--f));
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


  /* Tablet and computer: the group in the middle of the screen, big. */
  @media (min-height: 561px) {
    .rs--says {
      --f: 6;
    }
    .rs__numbers {
      gap: var(--s-24);
      font-size: var(--fs-lead);
    }
    .rs__say blockquote {
      font-size: var(--fs-body);
      line-height: var(--lh-body);
    }
    .rs__head,
    .rs__row dd {
      font-size: var(--fs-h1);
      line-height: var(--lh-h1);
    }
    .rs__row {
      line-height: var(--lh-h1);
    }
  }
  @media (min-height: 880px) {
    .rs {
      --f: 10;
      --h-ctl-lg: 72px;
      --h-ctl: 72px;
      --fs-lead: 1.75rem;
      --fs-h1: 2.6667rem;
      max-width: 68rem;
    }
    .rs--says {
      --f: 8;
    }
  }

  /* A phone lying down: the boards take the height the buttons leave. */
  @media (max-height: 560px) {
    .rs {
      --f: 3;
      align-content: stretch;
      grid-template-rows: minmax(0, 1fr) auto;
      gap: var(--s-8) var(--s-16);
      max-width: 50rem;
    }
    .rs__board {
      padding: var(--s-6) var(--s-16);
    }
    .rs__rival {
      gap: var(--s-6);
    }
    /* what the Rival says stands beside the portrait */
    .rs--says .rs__rival {
      flex-direction: row;
      gap: var(--s-16);
      text-align: start;
    }
    .rs__numbers {
      gap: var(--s-2);
    }
    .rs__name,
    .rs__say figcaption,
    .rs__head {
      font-size: var(--fs-body);
      line-height: var(--lh-h2);
    }
    .rs__head {
      margin: 0;
    }
    .rs__row {
      line-height: var(--lh-h2);
    }
    .rs__row dd {
      font-size: var(--fs-body);
      line-height: var(--lh-h2);
    }
    .rs__actions {
      gap: var(--s-16);
    }
  }
  /* The shortest phones: the buttons go down to the small control height. */
  @media (max-height: 360px) {
    .rs {
      row-gap: var(--s-4);
    }
    .rs__actions {
      --h-ctl-lg: var(--h-ctl);
    }
  }
  /* The taller phones: a bigger portrait and more air between the rows. */
  @media (min-height: 380px) and (max-height: 560px) {
    .rs {
      --f: 5;
    }
    .rs--says {
      --f: 4;
    }
    .rs__board {
      padding-block: var(--s-12);
    }
    .rs__name,
    .rs__head {
      font-size: var(--fs-h2);
    }
  }
  @media (min-height: 420px) and (max-height: 560px) {
    .rs:not(.rs--says) {
      --f: 6;
    }
    .rs__numbers {
      font-size: var(--fs-lead);
    }
    .rs__row {
      line-height: 1.3;
    }
    .rs__row dd {
      font-size: var(--fs-h2);
    }
  }
</style>
