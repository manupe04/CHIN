<!--
  Tutorial welcome and end (S9): the Mozo offers the tutorial, and closes it with what was learned and what to do
  next. He stands behind the counter (BarScene); his chalkboard and the choices hang right under him, in one
  column that flows with the length of the text. The lessons themselves are played on the table (Play.svelte).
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
  @media (min-width: 1100px) and (min-height: 640px), (min-width: 900px) and (min-height: 880px) {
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
  /* The closing screen is the longest one: its choices stay at the bottom while the chalkboard scrolls under. */
  .tut__acts--end {
    position: sticky;
    bottom: 0;
    padding-block: var(--s-8);
    background: var(--wall-900);
  }
  /* Narrow buttons put "optional" under the name instead of breaking the name in two. */
  @media (max-width: 479px) {
    .tut__acts :global(.btn:has(.tut__opt)) {
      flex-direction: column;
      gap: 0;
    }
  }
  /* On a wide but not tall screen the small pieces come off the wall, for the same reason. */
  @media (min-width: 768px) and (min-height: 561px) and (max-height: 1000px) {
    :global(.bar:has(.tut__sign--end)) :global(.bar__extras) {
      display: none;
    }
  }
  /* On a phone the closing screen needs the top of the wall for what was learned. */
  @media (max-width: 767px) {
    :global(.tut__sign--end) {
      font-size: var(--fs-h2);
    }
    .tut__learned {
      gap: var(--s-2);
    }
    :global(.bar:has(.tut__sign--end)) :global(.bar__string),
    :global(.bar:has(.tut__sign--end)) :global(.bar__extras),
    :global(.bar:has(.tut__sign--end)) :global(.bar__lamp) {
      display: none;
    }
  }
</style>
