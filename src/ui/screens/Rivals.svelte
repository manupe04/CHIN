<!--
  Rivals: pick who to play against. The Rivals stand side by side, one for each level and those beaten in La Vuelta, and go on to the side when they do not fit; each one is a single button
  (portrait, name, level and your record against them) that opens their profile, where they are challenged. A phone lying down leaves out the
  line about the order and the one about how each one plays (screen readers still get the latter).

  Props
    onsee    open the profile of a Rival.
    last     the Rival whose profile was open, brought into view on coming back.
    onback   back to Home.
-->
<script lang="ts">
  import { ALL_RIVALS, RIVALS, type RivalId, type RivalProfile } from '../../bot/rivals';
  import { app } from '../../game/session.svelte';
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import Stars from '../atoms/Stars.svelte';
  import { sfx } from '../../lib/sound';
  import Shell from '../scene/Shell.svelte';

  let {
    onsee,
    last = undefined,
    onback,
  }: { onsee: (rival: RivalProfile) => void; last?: RivalId; onback: () => void } = $props();

  const show = (li: HTMLElement, id: RivalId) => {
    if (id === last) li.scrollIntoView({ inline: 'center', block: 'nearest' });
  };

  const t = $derived(i18n.t);
  const copy = $derived(i18n.t.match);
  const uid = $props.id();

  /** One Rival for each level, and those already beaten in La Vuelta, from easiest to hardest. */
  const rivals = $derived(ALL_RIVALS.filter((r) => RIVALS.includes(r) || vuelta.hasBeaten(r.id)).sort((a, b) => a.stars - b.stars));

  const MAX_STARS = 5;
  const record = (id: string) => app.history.rivals[id] ?? { w: 0, l: 0 };
  /** "1,5 de 5": the level in words, with the decimal mark of the language. */
  const level = (stars: number) => copy.outOf(stars.toLocaleString(i18n.lang), MAX_STARS);
  /** The hardest Rival, who gets a word of warning while there is no record against them. */
  const toughest = RIVALS.reduce((a, b) => (b.stars > a.stars ? b : a));
</script>

<Shell label={t.rivals} title={copy.rivalsTitle} width="wide" {onback}>
  <div class="rv">
    <p class="rv__order">{copy.rivalsOrder}</p>

    <ul class="rv__list" aria-label={copy.rivalsTitle}>
      {#each rivals as r (r.id)}
        {@const rec = record(r.id)}
        <li use:show={r.id}>
          <button
            type="button"
            class="card"
            aria-label={t.profileOf.seeWho(r.name)}
            aria-describedby="{uid}-{r.id}-level {uid}-{r.id}-record {uid}-{r.id}-blurb"
            onclick={() => {
              sfx('click');
              onsee(r);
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
            <span class="card__blurb" id="{uid}-{r.id}-blurb">{i18n.rival(r.id).blurb}</span>
            <span class="card__cta" aria-hidden="true">{t.profileOf.see}</span>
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
    gap: var(--s-24);
    width: 100%;
    margin-block: auto;
  }
  .rv__order {
    margin: 0;
    text-align: center;
  }
  .rv__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(11.5rem, 1fr);
    gap: var(--s-16);
    /* more Rivales than fit go on to the side; the last one in view is cut, so it is plain that there are more */
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
  }
  .rv__list li {
    scroll-snap-align: start;
    display: flex;
  }

  /* One Rival, one button: a flat darker patch of wall, no frame around it. */
  .card {
    box-sizing: border-box;
    width: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto 1fr auto;
    justify-items: center;
    row-gap: var(--s-12);
    padding: var(--s-24) var(--s-16) var(--s-16);
    text-align: center;
    background-color: var(--wall-900);
  }
  @media (hover: hover) {
    .card:hover {
      background-color: var(--wall-700);
    }
    .card:hover .card__cta {
      background-color: var(--teal-600);
    }
  }
  .card:active {
    background-color: var(--wall-700);
  }
  .card__face {
    display: block;
  }
  .card__face :global(.avatar-frame) {
    --av: 128;
  }
  .card__who {
    display: flex;
    flex-direction: column;
    align-items: center;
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
    justify-content: center;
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
    justify-content: center;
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
  .card__blurb {
    align-self: start;
    text-wrap: pretty;
  }
  .card__cta {
    display: flex;
    align-items: center;
    justify-content: center;
    justify-self: stretch;
    min-height: var(--h-ctl);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    background-color: var(--teal-700);
    box-shadow: var(--pix-outline);
  }

  /* A low window: how each one plays is in the profile. */
  @media (max-height: 719px) {
    .card__blurb {
      display: none;
    }
  }
  /* A phone lying down: the order and the blurbs give up their place, and the card tightens. */
  @media (max-height: 560px) {
    .rv__list {
      gap: var(--s-12);
    }
    .rv__order,
    .card__blurb {
      display: none;
    }
    .card {
      grid-template-rows: auto 1fr auto;
      row-gap: var(--s-4);
      padding: var(--s-8);
    }
    .card__face :global(.avatar-frame) {
      --av: 64;
    }
    .card__nick,
    .card__name {
      line-height: var(--lh-h1);
    }
    .card__record {
      line-height: var(--lh-h2);
    }
  }
  /* The shortest phones, so that a Rival with no record yet (two lines) still fits. */
  @media (max-height: 349px) {
    .card {
      row-gap: 0;
      padding-block: var(--s-4);
    }
    .card__level {
      line-height: var(--lh-h2);
    }
  }
  /* The bigger phones: the cards reach the bottom, with a bigger portrait and the air shared out inside. */
  @media (min-height: 350px) and (max-height: 560px) {
    .rv,
    .rv__list {
      flex: 1;
    }
    .rv {
      margin-block: 0;
    }
    .card {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-evenly;
    }
    .card__face :global(.avatar-frame) {
      --av: 96;
    }
    .card__name {
      font-size: var(--fs-h1);
    }
    .card__cta {
      align-self: stretch;
      min-height: clamp(44px, 14dvh, 56px);
    }
  }
  @media (min-width: 800px) and (min-height: 420px) and (max-height: 560px) {
    .card__face :global(.avatar-frame) {
      --av: 128;
    }
  }
</style>
