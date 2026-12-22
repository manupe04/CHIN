<!--
  Rivals (design/pixel/rivals.html): pick who to play against. The question is painted on the wall, with a chalk
  plaque under it in portrait; each Rival is a wood plank with the portrait, the name, the nickname, the level in
  stars and in words, a line about how they play, the record against them and Desafiar.

  Portrait: the planks are a column that scrolls inside the body of the long scene, and Volver comes after them.
  Landscape: the three planks stand side by side over the wall and Volver sits on the table, bottom left.

  Props
    onchallenge   called with the Rival that was challenged.
    onback        back to Home.
-->
<script lang="ts">
  import { RIVALS, type RivalProfile } from '../../bot/bot';
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import Stars from '../atoms/Stars.svelte';
  import LongScene from '../scene/LongScene.svelte';
  import { matchCopy } from './match/copy';

  let { onchallenge, onback }: { onchallenge: (rival: RivalProfile) => void; onback: () => void } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(matchCopy());
  const uid = $props.id();

  const MAX_STARS = 5;
  const record = (id: string) => app.history.rivals[id] ?? { w: 0, l: 0 };
  /** "1,5 de 5": the level in words, with the decimal mark of the language. */
  const level = (stars: number) => copy.outOf(stars.toLocaleString(i18n.lang), MAX_STARS);
  /** The hardest Rival, who gets a word of warning while there is no record against them. */
  const toughest = RIVALS.reduce((a, b) => (b.stars > a.stars ? b : a));
</script>

<LongScene label={t.rivals} bodyLabel={t.rivals} topWide={110}>
  {#snippet wall()}
    <h1 class="sign rv-sign at at--c" id="{uid}-title">{copy.rivalsTitle}</h1>
    <p class="rv-plaque panel panel--chalk at at--c">{copy.rivalsOrder}</p>
  {/snippet}

  <ul class="rivals" aria-labelledby="{uid}-title">
    {#each RIVALS as r (r.id)}
      {@const rec = record(r.id)}
      <li class="rv panel">
        <Portrait recipe={r.avatar} size="lg" />
        <div class="rv__who">
          <h2 class="t-h2 rv__name">{r.name}</h2>
          <p class="rv__meta">
            <span class="rival__nick">“{r.nick}”</span>
            <Stars value={r.stars} max={MAX_STARS} label="{copy.levelWord} {level(r.stars)}">
              <span class="rv__lvl">{copy.levelWord}</span> {level(r.stars)}
            </Stars>
          </p>
          <p class="rv__desc">{t.rivalBlurbs[r.id]}</p>
        </div>
        <div class="rv__foot">
          <p class="rv__rec">
            {#if rec.w + rec.l > 0}
              <span class="sr-only">{copy.recordWith(r.name)}</span>
              <span class="tag tag--green">{copy.won(rec.w)}</span>
              <span class="tag tag--red">{copy.lost(rec.l)}</span>
            {:else}
              <span class="tag tag--plain">{copy.noMatches}</span>
              {#if r === toughest}<span class="rv__recmsg">{copy.toughest}</span>{/if}
            {/if}
          </p>
          <Btn variant="primary" label={copy.challengeWho(r.name)} onclick={() => onchallenge(r)}>{t.challenge}</Btn>
        </div>
      </li>
    {/each}
  </ul>
  <div class="rv-back"><Btn onclick={onback}>{copy.backHome}</Btn></div>
</LongScene>

<style>
  /* Wall positions are art pixels in the scene frame: portrait canvas 390 x 844, landscape 720 x 450. */
  .rv-sign {
    --y: 120;
  }
  .rv-plaque {
    --y: 188;
    margin-block: 0;
    padding: var(--s-6) var(--s-16);
    text-align: center;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--chalk);
    background-image: none;
  }

  .rivals {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
  }
  .rv {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    column-gap: var(--s-8);
    row-gap: var(--s-6);
    padding: var(--s-8);
    align-items: start;
    flex: none;
  }
  .rv__who {
    min-width: 0;
  }
  .rv__who > * {
    margin: 0;
  }
  .rv__name {
    color: var(--c-text-strong);
  }
  .rv__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--s-8);
  }
  .rv :global(.rival__stars) {
    flex-wrap: wrap;
    height: auto;
    margin: 0;
    row-gap: 0;
    min-height: calc(var(--px) * 24);
  }
  .rv :global(.rival__score) {
    margin-left: var(--s-4);
  }
  .rv__desc {
    color: var(--c-text);
  }
  .rv__foot {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-8);
  }
  .rv__rec {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-6);
    align-items: center;
    min-width: 0;
  }
  .rv__recmsg {
    color: var(--c-text);
  }
  .rv :global(.btn) {
    margin: 0;
    flex: none;
    min-width: calc(var(--px) * 120);
    padding: 0 var(--s-12);
  }
  .rv-back {
    flex: none;
    align-self: flex-start;
    margin-top: var(--s-4);
  }

  @media (orientation: landscape) {
    .rv-sign {
      --y: 54;
    }
    .rv-plaque {
      display: none;
    }
    /* "Nivel" is only heard here: the stars and "1,5 de 5" are all that fits beside the portrait. */
    .rv__lvl {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .rv__meta {
      display: block;
    }
    .rv :global(.rival__stars) {
      flex-wrap: nowrap;
    }
    /* Three planks in a row, 16 ap from the frame edges (the body already pads 12). */
    .rivals {
      flex-direction: row;
      align-items: stretch;
      margin-inline: var(--s-4);
    }
    .rv {
      flex: 1 1 0;
      min-width: 0;
      grid-template-rows: auto 1fr auto;
    }
    .rv__who {
      display: contents;
    }
    .rv__name,
    .rv__meta {
      grid-column: 2;
      grid-row: 1;
    }
    .rv__name {
      align-self: start;
    }
    .rv__meta {
      margin-top: calc(var(--px) * 24);
    }
    .rv__desc {
      grid-column: 1 / -1;
      grid-row: 2;
    }
    .rv__foot {
      grid-row: 3;
      flex-direction: column;
      align-items: stretch;
    }
    .rv :global(.btn) {
      min-width: 0;
      width: 100%;
    }
    /* Volver sits on the table at frame (16, 372), outside the body's flow: it is placed from the panel that holds
       the body, which starts 110 ap down the frame, so nothing clips it and the body never has to scroll for it. */
    .rv-back {
      position: absolute;
      left: calc(var(--px) * 16);
      top: calc(var(--px) * (372 - 110));
      margin: 0;
    }
  }
</style>
