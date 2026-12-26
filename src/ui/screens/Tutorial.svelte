<!--
  Tutorial welcome and end (S9): the Mozo offers the tutorial, and closes it with what was learned and what to do
  next. He stands behind the counter (BarScene); his chalkboard and the choices hang right under him, or beside
  him on a phone lying down, where the closing board gets the wider half and scrolls inside itself only if the
  text cannot fit. The lessons themselves are played on the table (Play.svelte).
  Which lesson is running, and whether the tutorial has ended, is App.svelte's state and comes in as props.

  Props
    ended       true once a chapter was finished: the screen is the closing one.
    powersDone  true once the power ups chapter was done, so it is not offered again.
    onlearn     start a run of lessons.
    onplay      play a Partida.
    onhome      go to the home screen.
    onskip      leave the offer without taking the tutorial.
-->
<script lang="ts">
  import { app } from '../../game/session.svelte';
  import { BASICS, tutorialText, type LessonId } from '../../game/tutorial';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Say from '../atoms/Say.svelte';
  import BarScene from '../scene/BarScene.svelte';
  import Shell from '../scene/Shell.svelte';
  import { lessonCounts } from './learning/lessons';

  let {
    ended,
    powersDone,
    onlearn,
    onplay,
    onhome,
    onskip,
  }: {
    /** true once a chapter was finished: the screen is the closing one. */
    ended: boolean;
    /** true once the power ups chapter was done, so it is not offered again. */
    powersDone: boolean;
    onlearn: (lessons: LessonId[]) => void;
    onplay: () => void;
    onhome: () => void;
    onskip: () => void;
  } = $props();

  const t = $derived(i18n.t);
  const tx = $derived(tutorialText(i18n.lang));
  const x = $derived(t.tutorialScreen);
  const count = lessonCounts();

  /* Opened again from Options, leaving the offer is just going back. */
  const onback = $derived(ended ? onhome : app.settings.tutorialSeen ? onskip : undefined);

  const heading = $derived(ended ? t.tutDone : app.settings.tutorialSeen ? t.tutorial : t.tutOffer);
  /**
   * The sign in two tones, bone then gold. The offer breaks after its second word ("¿Primera vez / en el
   * bodegón?"); the closing sign has only its last word in gold ("¡Ya sabés / jugar!").
   */
  const tones = $derived.by(() => {
    const words = heading.split(' ');
    const cut = ended ? words.length - 1 : 2;
    return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')].filter(Boolean);
  });
</script>

<Shell label={heading} background="bar" {onback}>
  <BarScene>
    {#snippet head()}
      <h1 class="sign tut__sign" class:tut__sign--end={ended} aria-label={heading}>
        {#each tones as part, i (i)}{#if i > 0}{' '}{/if}<span aria-hidden="true">{part}</span>{/each}
      </h1>
    {/snippet}

    <Say who={x.mozo} tail="up" class="tut__say">
      <div class="tut__text">
        <p>{ended ? tx.outro : tx.intro}</p>
        {#if ended}
          <h2 class="tut__learnedtitle" id="tut-learned">{x.learnedTitle}</h2>
          <ul class="tut__learned" aria-labelledby="tut-learned">
            {#each x.learned as item (item)}
              <li><Icon name="i-ok" />{item}</li>
            {/each}
          </ul>
        {:else}
          <p class="tut__note">{x.lessons(count.total, count.basics, count.optional)}</p>
        {/if}
      </div>
    </Say>

    {#if ended}
      <nav class="tut__acts tut__acts--end" aria-label={x.afterNav}>
        <Btn variant="primary" size="lg" block onclick={onplay}>{t.tutPlay}</Btn>
        <div class="tut__row">
          {#if !powersDone}
            <Btn onclick={() => onlearn(['power'])}>{t.tutPowers}<span class="tag tut__opt">{x.optional}</span></Btn>
          {/if}
          <Btn onclick={() => onlearn(BASICS)}>{x.repeat}</Btn>
        </div>
      </nav>
    {:else}
      <nav class="tut__acts tut__row" aria-label={t.tutorial}>
        <div class="tut__main"><Btn variant="primary" size="lg" block onclick={() => onlearn(BASICS)}>{t.tutStart}</Btn></div>
        {#if !app.settings.tutorialSeen}
          <Btn size="lg" onclick={onskip}>{t.tutLater}</Btn>
        {/if}
      </nav>
    {/if}
  </BarScene>
</Shell>

<style>
  /* The sign wraps by itself, so both languages fit. */
  .tut__sign {
    max-width: 36rem;
    white-space: normal;
    text-wrap: balance;
  }
  .tut__sign span {
    display: block;
  }
  .tut__sign span + span {
    color: var(--gold-500);
  }
  .tut__sign--end span {
    display: inline;
  }
  /* The offer's sign takes the size of Options' title, on the same scene. */
  @media (min-height: 700px) {
    .tut__sign:not(.tut__sign--end) {
      font-size: var(--fs-display);
      line-height: var(--lh-display);
    }
  }
  @media (min-width: 1000px) and (min-height: 640px) {
    .tut__sign:not(.tut__sign--end) {
      font-size: var(--fs-title);
      line-height: var(--lh-title);
    }
  }

  /* Under the Mozo, the tail pointing up at him. */
  :global(.tut__say) {
    width: 100%;
  }
  :global(.tut__say) p {
    margin: 0;
    text-wrap: pretty;
  }
  .tut__note {
    margin-top: var(--s-8) !important;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    color: var(--chalk-dim) !important;
  }
  .tut__learnedtitle {
    margin: var(--s-12) 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .tut__learned {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: var(--s-4) var(--s-12);
    font-size: var(--fs-small);
    line-height: var(--lh-small);
  }
  .tut__learned li {
    display: flex;
    align-items: flex-start;
    gap: var(--s-8);
    margin: 0;
  }
  .tut__learned :global(svg) {
    flex: none;
    color: var(--gold-500);
    margin-top: var(--s-4);
  }

  .tut__acts {
    display: grid;
    gap: var(--s-12);
    width: 100%;
  }
  .tut__row {
    display: flex;
    gap: var(--s-12);
  }
  .tut__row > :global(.btn),
  .tut__main {
    flex: 1 1 0;
    min-width: 0;
  }
  .tut__main {
    flex-grow: 1.6;
  }
  .tut__acts :global(.btn) {
    padding-inline: var(--s-12);
  }
  @media (min-width: 1100px) and (min-height: 640px) {
    .tut__acts--end {
      padding-block: var(--s-8);
    }
  }
  /* On a tablet or a short window the small pieces come off the wall, so the closing screen fits. */
  @media (min-height: 561px) and (max-height: 1000px) {
    :global(.bar:has(.tut__sign--end)) :global(.bar__extras) {
      display: none;
    }
  }
  /* A phone lying down: the choices stay whole and the board gives way. */
  @media (max-height: 560px) {
    .tut__sign {
      margin: 0;
    }
    :global(.bar:has(.tut__sign--end)) {
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    }
    .tut__sign--end {
      font-size: var(--fs-h1);
      line-height: var(--lh-h1);
    }
    :global(.tut__say) {
      display: flex;
      flex-direction: column;
      min-height: 0;
      max-width: 30rem;
    }
    .tut__text {
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: var(--c-frame) var(--c-frame-lo);
    }
    .tut__acts {
      flex: none;
      gap: var(--s-8);
      max-width: 30rem;
    }
    .tut__row {
      gap: var(--s-8);
    }
    .tut__acts :global(.btn) {
      padding-inline: var(--s-8);
    }
    .tut__learnedtitle {
      margin: var(--s-4) 0 var(--s-2);
      font-size: var(--fs-body);
    }
    .tut__learned {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--s-2) var(--s-8);
      line-height: 1.1;
    }
    .tut__learned li {
      gap: var(--s-4);
    }
    .tut__learned :global(svg) {
      margin-top: 0;
    }
    /* "optional" stays beside the name: the button that carries it takes the width it needs */
    .tut__row > :global(.btn:has(.tut__opt)) {
      flex: 1 0 auto;
      white-space: nowrap;
    }
    :global(.say:has(.tut__learned)) .tut__text > p:first-child {
      font-size: var(--fs-small);
      line-height: 1.15;
    }
  }
  /* The smallest phones: the three closing choices share one row, so the board keeps its height. */
  @media (max-height: 360px), (max-width: 700px) and (max-height: 400px) {
    .tut__acts--end {
      display: flex;
    }
    .tut__acts--end .tut__row {
      display: contents;
    }
    .tut__acts--end > :global(.btn) {
      flex: 1.2 1 0;
      width: auto;
      min-width: 0;
      font-size: var(--fs-h2);
    }
    .tut__acts--end .tut__row > :global(.btn:has(.tut__opt)) {
      flex: 1 1 0;
      flex-direction: column;
      gap: 0;
    }
  }
  /* The smallest phones: the Mozo's lines go down a step. */
  @media (max-height: 360px) {
    .tut__text > p {
      font-size: var(--fs-small);
      line-height: 1.2;
    }
  }
  /* A narrow half: the long closing sign does not fit beside the back button, so it goes under it. */
  @media (max-height: 560px) {
    @container (max-width: 319px) {
      :global(.shell--back .bar .bar__head) .tut__sign.tut__sign--end {
        margin: var(--h-ctl) var(--s-4) 0;
        font-size: var(--fs-h2);
        line-height: var(--lh-h2);
      }
    }
  }
</style>
