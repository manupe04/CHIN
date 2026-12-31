<!--
  Rivals: pick who to play a Partida suelta against. The seven Regiones are tabs; under them stand the eight Rivales of
  the chosen one, the seven of its Tabla in order and the Campeón, all in view without scrolling. Each one is a small
  chalkboard and a single button that opens their profile, where they are challenged. A Rival still to be beaten in La Vuelta is darkened and
  says so; their profile can be read all the same.

  Props
    onsee    open the profile of a Rival.
    last     the Rival whose profile was open: the screen comes back to their Región.
    onback   back to Home.
-->
<script lang="ts">
  import type { RivalId, RivalProfile } from '../../bot/rivals';
  import { app } from '../../game/session.svelte';
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { sfx } from '../../lib/sound';
  import { homeOf, REGIONS, rivalsOf, type RegionId } from '../../torneo/regions';
  import board from '../../assets/pixel/scenery/wall/board-frame.png';
  import Portrait from '../atoms/Portrait.svelte';
  import Stars from '../atoms/Stars.svelte';
  import Shell from '../scene/Shell.svelte';

  let {
    onsee,
    last = undefined,
    onback,
  }: { onsee: (rival: RivalProfile) => void; last?: RivalId; onback: () => void } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(i18n.t.match);
  const uid = $props.id();

  // Only where the screen opens: from then on the tabs decide.
  // svelte-ignore state_referenced_locally
  let region = $state<RegionId>(last ? homeOf(last) : vuelta.current);
  const rivals = $derived(rivalsOf(region));

  const MAX_STARS = 5;
  const record = (id: RivalId) => app.history.rivals[id] ?? { w: 0, l: 0 };
  /** "1,5 de 5": the level in words, with the decimal mark of the language. */
  const level = (stars: number) => copy.outOf(stars.toLocaleString(i18n.lang), MAX_STARS);

  function choose(id: RegionId) {
    if (id === region) return;
    sfx('click');
    region = id;
  }
  /** Arrow keys, Home and End move the choice and the focus with it. */
  function onkeydown(e: KeyboardEvent) {
    const at = REGIONS.findIndex((r) => r.id === region);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: REGIONS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + REGIONS.length) % REGIONS.length;
    choose(REGIONS[next].id);
    (e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }
</script>

<Shell label={t.rivals} title={copy.rivalsTitle} width="wide" {onback}>
  <div class="rv">
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div class="rv__tabs" role="tablist" aria-label={t.vuelta.choose} {onkeydown}>
      {#each REGIONS as { id } (id)}
        <button
          type="button"
          class="tab"
          id="{uid}-tab-{id}"
          role="tab"
          aria-selected={id === region}
          aria-controls="{uid}-panel"
          tabindex={id === region ? 0 : -1}
          onclick={() => choose(id)}
        >
          {t.vuelta.regions[id]}
        </button>
      {/each}
    </div>

    <div class="rv__panel" id="{uid}-panel" role="tabpanel" aria-labelledby="{uid}-tab-{region}">
      <ul class="rv__list" style:--board="url({board})">
        {#each rivals as r, i (r.id)}
          {@const rec = record(r.id)}
          {@const open = vuelta.canChallenge(r.id)}
          {@const champion = i === rivals.length - 1}
          <li>
            <button
              type="button"
              class="card"
              class:card--shut={!open}
              class:card--champion={champion}
              aria-label={t.profileOf.seeWho(r.name)}
              aria-describedby="{uid}-{r.id}"
              onclick={() => {
                sfx('click');
                onsee(r);
              }}
            >
              <span class="card__face"><Portrait recipe={r.avatar} /></span>
              <span class="card__who" id="{uid}-{r.id}">
                <span class="card__name">{i18n.rival(r.id).short}</span>
                <span class="card__nick">“{r.nick}”</span>
                <span class="card__stars"><Stars value={r.stars} max={MAX_STARS} label="{copy.levelWord} {level(r.stars)}" /></span>
                {#if champion}<span class="card__title">{i18n.rival(r.id).champion ?? t.vuelta.champion}</span>{/if}
                <span class="card__record">
                  {#if !open}
                    <span>{t.vuelta.name}</span>
                  {:else if rec.w + rec.l}
                    <span class="sr-only">{copy.won(rec.w)}, {copy.lost(rec.l)}</span>
                    <span aria-hidden="true">{t.record(rec.w, rec.l)}</span>
                  {:else}
                    <span>{copy.noMatches}</span>
                  {/if}
                </span>
              </span>
            </button>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</Shell>

<style>
  .rv {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--s-24);
    width: 100%;
  }

  /* The Regiones: all seven in one row, each as wide as its name asks for. */
  .rv__tabs {
    display: flex;
    gap: var(--s-4);
  }
  .tab {
    flex: 1 1 auto;
    box-sizing: border-box;
    min-width: 0;
    min-height: var(--h-ctl);
    padding-inline: var(--s-8);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    background: var(--wall-600);
    box-shadow: inset 0 0 0 var(--px) var(--ink-0);
    -webkit-tap-highlight-color: transparent;
  }
  .rv .tab {
    color: var(--bone-100);
  }
  .rv .tab[aria-selected='true'] {
    color: var(--ink);
    background: var(--gold-500);
    box-shadow:
      inset 0 0 0 var(--px) var(--ink-0),
      inset 0 calc(var(--px) * -4) 0 0 var(--gold-700);
  }

  .rv__panel {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    /* two rows of cards, so that changing the Región does not move the tabs */
    min-height: calc(var(--card-h) * 2 + var(--s-16));
    --card-h: 11rem;
  }
  .rv__list {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: minmax(var(--card-h), auto);
    gap: var(--s-16);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rv__list li {
    display: flex;
    min-width: 0;
  }
  /* One Rival, one button: a small chalkboard, the same one the menu of Home is written on. */
  .card {
    box-sizing: border-box;
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--s-12);
    padding: var(--s-4);
    text-align: start;
    border: 8px solid;
    border-image: var(--board) 8 fill / 1 / 0 stretch;
    image-rendering: pixelated;
    filter: drop-shadow(2px 3px 0 var(--c-shadow));
    -webkit-tap-highlight-color: transparent;
  }
  @media (hover: hover) {
    .card:hover {
      filter: drop-shadow(2px 3px 0 var(--c-shadow)) brightness(1.2);
    }
  }
  .card:active {
    filter: brightness(1.2);
    translate: 0 2px;
  }
  .card__face {
    flex: none;
  }
  .card__face :global(.avatar-frame) {
    --av: 64;
  }
  .card--shut .card__face {
    filter: brightness(0.45) saturate(0.6);
  }
  .card__who {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    min-width: 0;
  }
  .card__name {
    font: 400 1.75rem / var(--lh-h1) var(--font-display);
    color: var(--chalk);
    white-space: nowrap;
  }
  .card--champion .card__name {
    color: var(--gold-500);
  }
  .card__nick,
  .card__title {
    color: var(--gold-100);
    line-height: var(--lh-h2);
  }
  .card__title {
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .card__stars :global(.rival__stars) {
    height: auto;
    margin: var(--s-2) 0;
  }
  .card__record {
    font-size: var(--fs-small);
    line-height: var(--lh-h2);
    color: var(--chalk);
  }

  /* A tall window: the portrait on top, twice as big, and the words under it. */
  @media (min-height: 760px) {
    .rv__panel {
      --card-h: 17.5rem;
    }
    .card {
      flex-direction: column;
      justify-content: center;
      gap: var(--s-8);
      text-align: center;
    }
    .card__who {
      align-items: center;
    }
    .card__name {
      font-size: 2rem;
    }
    .card__face :global(.avatar-frame) {
      --av: 128;
    }
  }
  /* The shortest phones: a thinner frame, so the four lines of the Campeón fit. */
  @media (max-height: 339px) {
    .card {
      border-width: 5px;
    }
  }
  /* A phone lying down: the two rows share the height there is; the nickname is in the profile. */
  @media (max-height: 560px) {
    .rv {
      gap: var(--s-8);
    }
    .tab {
      min-height: 44px;
      font-size: var(--fs-body);
    }
    .rv__panel {
      --card-h: 0px;
      flex: 1;
      min-height: 0;
    }
    .rv__list {
      flex: 1;
      grid-template-rows: repeat(2, minmax(min-content, 1fr));
      gap: var(--s-8);
    }
    .card {
      gap: var(--s-8);
      padding: 0;
    }
    .card__nick {
      display: none;
    }
    .card__who {
      gap: 0;
    }
    .card__name {
      font-size: 1.625rem;
      line-height: 1;
    }
    .card__title,
    .card__record {
      line-height: 1.05;
    }
  }
  @media (max-height: 560px) and (max-width: 899px) {
    .card__name {
      font-size: var(--fs-h2);
    }
  }
  @media (max-height: 560px) and (max-width: 799px) {
    .card__name {
      font-size: 1.375rem;
    }
    .card {
      gap: var(--s-4);
    }
    .card__face :global(.avatar-frame) {
      --av: 32;
    }
  }
</style>
