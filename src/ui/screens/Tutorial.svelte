<!--
  Tutorial welcome and end (design/pixel/tutorial.html, frames A and C): the Mozo offers the tutorial, and closes
  it with what was learned and what to do next. The lessons themselves are played on the table (Play.svelte).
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
  import mozoLarge from '../../assets/pixel/avatars/mozo-large.svg';
  import { app } from '../../game/session.svelte';
  import { BASICS, tutorialText, type LessonId } from '../../game/tutorial';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Say from '../atoms/Say.svelte';
  import Scene from '../scene/Scene.svelte';
  import { MISSING } from './learning/missing';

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
  /** Copy the mockup shows and the dictionary does not have yet (see the T7 report). */
  const x = $derived(MISSING[i18n.lang].tutorial);

  const heading = $derived(ended ? t.tutDone : app.settings.tutorialSeen ? t.tutorial : t.tutOffer);
  /**
   * The sign in two tones, bone then gold. The offer breaks after its second word ("¿Primera vez / en el
   * bodegón?"); the closing sign stays on one line and only its last word is gold ("¡Ya sabés / jugar!").
   */
  const tones = $derived.by(() => {
    const words = heading.split(' ');
    const cut = ended ? words.length - 1 : 2;
    return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')].filter(Boolean);
  });
</script>

<Scene label={heading}>
  <h1 class="sign sign--xl tut__sign at at--c" class:tut__sign--end={ended} aria-label={heading}>
    {#each tones as part, i (i)}{#if i > 0}{' '}{/if}<span aria-hidden="true">{part}</span>{/each}
  </h1>
  <hr class="filete tut__rule at" class:tut__rule--end={ended} />

  {#if !ended}
    <div class="tut__plaque panel panel--chalk at at--c">
      <p class="t-h2">{x.lessons(BASICS.length)}</p>
      <p class="t-body">{x.leave}</p>
    </div>
  {/if}

  <figure class="tut__mozo at" class:tut__mozo--end={ended}>
    <span class="avatar-frame avatar-frame--xl">
      <span class="avatar-frame__art"><img src={mozoLarge} alt={x.mozoAlt} /></span>
    </span>
  </figure>
  <Say who={x.mozo} tail class="at tut__say {ended ? 'tut__say--end' : ''}">
    <p>{ended ? tx.outro : tx.intro}</p>
  </Say>

  {#if ended}
    <section class="tut__list panel panel--chalk at" aria-labelledby="tut-learned">
      <h2 class="panel__title" id="tut-learned">{x.learnedTitle}</h2>
      <ul class="tut__learned">
        {#each x.learned as item (item)}
          <li><Icon name="i-ok" />{item}</li>
        {/each}
      </ul>
    </section>

    <nav class="tut__acts tut__acts--end at" class:tut__acts--short={powersDone} aria-label={x.afterNav}>
      <Btn variant="primary" size="lg" onclick={onplay}>{t.tutPlay}</Btn>
      {#if !powersDone}
        <Btn onclick={() => onlearn(['power'])}>{t.tutPowers}<span class="tag tut__opt">{x.optional}</span></Btn>
      {/if}
      <div class="tut__two">
        <Btn onclick={() => onlearn(BASICS)}>{x.repeat}</Btn>
        <Btn onclick={onhome}>{t.home}</Btn>
      </div>
    </nav>
  {:else}
    <nav class="tut__acts at" aria-label={t.tutorial}>
      <Btn variant="primary" size="lg" onclick={() => onlearn(BASICS)}>{t.tutStart}</Btn>
      <Btn onclick={onskip}>{app.settings.tutorialSeen ? t.back : t.tutLater}</Btn>
    </nav>
  {/if}
</Scene>

<style>
  /* All positions are art pixels in the scene frame: 390 x 844 portrait (table far edge 412, front edge 800),
     720 x 450 landscape (far edge 228, front edge 424). The values are the mockup's `.w-*` (welcome) and `.e-*`
     (end) blocks. */
  .tut__sign {
    --y: 78;
  }
  .tut__sign span {
    display: block;
  }
  .tut__sign span + span {
    color: var(--gold-500);
  }
  /* One line at y 84 in Spanish. It hangs from its bottom edge (y 140), so a language whose sign needs two lines
     grows upwards on the wall instead of covering the Mozo. */
  .tut__sign--end {
    top: auto;
    bottom: calc(var(--px) * (var(--sh) - 140));
    max-width: calc(var(--px) * 366);
    white-space: normal;
  }
  .tut__sign--end span {
    display: inline;
  }
  .tut__rule {
    --x: 83;
    --y: 198;
    width: calc(var(--px) * 224);
  }
  .tut__rule--end {
    --y: 152;
  }
  .tut__plaque {
    --y: 210;
    margin-block: 0;
    padding: var(--s-6) var(--s-16);
    text-align: center;
    background-image: none;
  }
  .tut__plaque p {
    margin: 0;
  }
  .tut__plaque .t-body {
    color: var(--chalk-dim);
  }

  /* The Mozo and what he says: the portrait on the left, the chalkboard's tail pointing at it. */
  .tut__mozo {
    --x: 20;
    --y: 456;
    margin: 0;
  }
  .tut__mozo--end {
    --y: 172;
  }
  :global(.tut__say) {
    --x: 140;
    --y: 460;
    width: calc(var(--px) * 232);
  }
  :global(.tut__say--end) {
    --y: 176;
  }

  .tut__acts {
    --x: 47;
    --y: 636;
    width: calc(var(--px) * 296);
    display: grid;
    gap: var(--s-12);
  }
  .tut__acts :global(.btn) {
    margin: 0;
    padding: 0 var(--s-8);
  }
  .tut__acts--end {
    --y: 594;
  }
  .tut__two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--s-12);
  }
  .tut__opt {
    margin-left: var(--s-6);
  }

  .tut__list {
    --x: 16;
    --y: 336;
    width: calc(var(--px) * 358);
    box-sizing: border-box;
  }
  .tut__learned {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--s-6);
  }
  .tut__learned li {
    display: flex;
    align-items: flex-start;
    gap: var(--s-8);
    margin: 0;
    color: var(--c-chalk);
  }
  .tut__learned :global(svg) {
    color: var(--gold-500);
    margin-top: var(--s-4);
  }

  @media (orientation: landscape) {
    .tut__sign {
      --y: 44;
    }
    .tut__sign--end {
      top: calc(var(--px) * 44);
      bottom: auto;
      max-width: none;
      white-space: nowrap;
    }
    .tut__rule {
      display: none;
    }
    .tut__plaque {
      --y: 166;
    }
    .tut__mozo {
      --x: 150;
      --y: 246;
    }
    :global(.tut__say) {
      --x: 270;
      --y: 252;
      width: calc(var(--px) * 300);
    }
    .tut__acts {
      --x: 160;
      --y: 366;
      width: calc(var(--px) * 400);
      grid-template-columns: 1.5fr 1fr;
    }
    .tut__acts :global(.btn) {
      min-height: var(--h-ctl-lg);
    }
    .tut__acts :global(.btn:not(.btn--lg)) {
      font-size: var(--fs-h2);
      line-height: var(--lh-h2);
    }

    .tut__mozo--end {
      --x: 24;
      --y: 120;
    }
    :global(.tut__say--end) {
      --x: 144;
      --y: 126;
      width: calc(var(--px) * 196);
    }
    .tut__list {
      --x: 360;
      --y: 112;
      width: calc(var(--px) * 340);
    }
    /* One row, one baseline: play, power ups, repeat and home share the same height and bottom edge. */
    .tut__acts--end {
      --x: 24;
      --y: 364;
      width: calc(var(--px) * 672);
      grid-template-columns: 1.3fr 1fr 1fr 0.8fr;
      align-items: stretch;
    }
    .tut__acts--short {
      grid-template-columns: 1.3fr 1fr 0.8fr;
    }
    .tut__two {
      display: contents;
    }
    .tut__acts--end :global(.btn) {
      padding: 0 var(--s-6);
      font-size: var(--fs-h2);
      line-height: var(--lh-h2);
    }
    .tut__opt {
      display: none;
    }
  }
</style>
