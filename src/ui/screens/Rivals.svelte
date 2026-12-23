<!--
  Rivals: pick who to play against. The three Rivals fit one phone screen; each one is a single button (portrait,
  name, level and your record against them), so choosing is one tap. Where there is width they stand side by side.
  The line about how each one plays shows when there is height for it.

  Props
    onchallenge   called with the Rival that was chosen.
    onback        back to Home.
-->
<script lang="ts">
  import { RIVALS, type RivalProfile } from '../../bot/bot';
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import Stars from '../atoms/Stars.svelte';
  import { sfx } from '../../lib/sound';
  import Shell from '../scene/Shell.svelte';

  let { onchallenge, onback }: { onchallenge: (rival: RivalProfile) => void; onback: () => void } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(i18n.t.match);
  const uid = $props.id();

  const MAX_STARS = 5;
  const record = (id: string) => app.history.rivals[id] ?? { w: 0, l: 0 };
  /** "1,5 de 5": the level in words, with the decimal mark of the language. */
  const level = (stars: number) => copy.outOf(stars.toLocaleString(i18n.lang), MAX_STARS);
  /** The hardest Rival, who gets a word of warning while there is no record against them. */
  const toughest = RIVALS.reduce((a, b) => (b.stars > a.stars ? b : a));
</script>

<Shell label={t.rivals} width="wide" {onback}>
  <div class="rv">
    <header class="rv__head">
      <h1 class="sign rv__title" id="{uid}-title">{copy.rivalsTitle}</h1>
      <p class="rv__order">{copy.rivalsOrder}</p>
    </header>

    <ul class="rv__list" aria-labelledby="{uid}-title">
      {#each RIVALS as r (r.id)}
        {@const rec = record(r.id)}
        <li>
          <button
            type="button"
            class="card"
            aria-label={copy.challengeWho(r.name)}
            aria-describedby="{uid}-{r.id}-level {uid}-{r.id}-record {uid}-{r.id}-blurb"
            onclick={() => {
              sfx('click');
              onchallenge(r);
            }}
          >
            <span class="card__face"><Portrait recipe={r.avatar} size="lg" /></span>
            <span class="card__who">
              <span class="card__name">{r.name}</span>
              <span class="card__nick">“{r.nick}”</span>
              <span class="card__level" id="{uid}-{r.id}-level">
                <span class="sr-only">{copy.levelWord} {level(r.stars)}</span>
                <span aria-hidden="true" class="card__stars"><Stars value={r.stars} max={MAX_STARS} /></span>
                <span aria-hidden="true">{level(r.stars)}</span>
              </span>
              <span class="card__record" id="{uid}-{r.id}-record">
                {#if rec.w + rec.l > 0}
                  <span class="card__won">{copy.won(rec.w)}</span>
                  <span class="card__lost">{copy.lost(rec.l)}</span>
                {:else}
                  <span>{copy.noMatches}</span>
                  {#if r === toughest}<span class="card__lost">{copy.toughest}</span>{/if}
                {/if}
              </span>
            </span>
            <span class="card__go" aria-hidden="true"><Icon name="i-chevron" /></span>
            <span class="card__blurb" id="{uid}-{r.id}-blurb">{t.rivalBlurbs[r.id]}</span>
            <span class="card__cta" aria-hidden="true">{t.challenge}</span>
          </button>
        </li>
      {/each}
    </ul>
  </div>
</Shell>

<style>
  .rv {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    width: 100%;
    max-width: var(--content-narrow);
    margin-inline: auto;
  }
  .rv__head {
    text-align: center;
  }
  .rv__title {
    margin: 0;
    white-space: normal;
    text-wrap: balance;
  }
  .rv__order {
    margin: var(--s-4) 0 0;
  }
  .rv__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
  }
  .rv__list li {
    display: flex;
  }

  /* One Rival, one button: a flat darker patch of wall, no frame around it. */
  .card {
    box-sizing: border-box;
    width: 100%;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--s-12);
    padding: var(--s-12);
    text-align: start;
    background-color: var(--wall-900);
  }
  @media (hover: hover) {
    .card:hover {
      background-color: var(--wall-700);
    }
    .card:hover .card__cta {
      background-color: var(--red-600);
    }
  }
  .card:active {
    background-color: var(--wall-700);
  }
  .card__face {
    display: block;
  }
  .card__who {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .card__name {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--c-text-strong);
  }
  .card__nick {
    color: var(--gold-100);
    line-height: var(--lh-h2);
  }
  .card__level {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--s-8);
  }
  .card__stars :global(.rival__stars) {
    height: auto;
    margin: 0;
  }
  .card__record {
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--s-12);
    font-size: var(--fs-small);
    line-height: var(--lh-small);
  }
  .card__won {
    color: var(--green-100);
  }
  .card__lost {
    color: var(--red-100);
  }
  .card__go {
    display: flex;
    color: var(--gold-500);
  }
  .card__blurb,
  .card__cta {
    display: none;
    grid-column: 1 / -1;
  }

  /* The blurb needs height; without it, screen readers still get it as the description. */
  @media (min-height: 800px) {
    .card__blurb {
      display: block;
      margin-top: var(--s-8);
      font-size: var(--fs-small);
      line-height: var(--lh-small);
      text-wrap: pretty;
    }
  }

  @media (min-width: 768px) {
    .rv {
      max-width: none;
      margin-block: auto;
      gap: var(--s-24);
    }
    .rv__list {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--s-16);
    }
    .card {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto 1fr auto;
      justify-items: center;
      row-gap: var(--s-12);
      padding: var(--s-16);
      text-align: center;
    }
    .card__who {
      align-items: center;
    }
    .card__level,
    .card__record {
      justify-content: center;
    }
    .card__go {
      display: none;
    }
    .card__blurb {
      display: block;
      grid-column: auto;
      align-self: start;
      margin: 0;
      font-size: var(--fs-body);
      line-height: var(--lh-body);
      text-wrap: pretty;
    }
    .card__cta {
      display: flex;
      align-items: center;
      justify-content: center;
      grid-column: auto;
      justify-self: stretch;
      min-height: var(--h-ctl);
      font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
      background-color: var(--red-700);
      box-shadow: var(--pix-outline);
    }
  }
  @media (min-width: 900px) and (min-height: 700px) {
    .card {
      padding: var(--s-24) var(--s-16) var(--s-16);
    }
    .card__face :global(.avatar-frame) {
      --av: 128;
    }
  }
  @media (orientation: landscape) and (max-height: 560px) {
    .rv {
      gap: var(--s-6);
    }
    .rv__order,
    .card__blurb {
      display: none;
    }
    .card {
      row-gap: var(--s-4);
      padding: var(--s-8);
    }
    .card__cta {
      min-height: 44px;
    }
  }
</style>
