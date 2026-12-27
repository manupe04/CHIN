<!--
  Preparation: who plays against whom (on the row of the back button) and the settings of the Partida (name, power
  ups, refill, decks), with the power ups dealt for it. Nothing scrolls, and Empezar is always in view.

  Changing an option deals the Partida again, so the power ups in view are the ones that will be played.

  Tablet and computer: the settings on the left with every label, control and explanation on the same two edges, the
  power ups on a chalkboard of their own on the right and Empezar at the bottom.
  Phone lying down: the settings on the left; on the right the dealt power ups as three icons with the line of the
  chosen one, and Empezar under them.
  A classic Partida has no power ups: three cards stand in that place.

  Props
    rival     the Rival that was chosen.
    onback    back to the Rivals.
    onstart   start the Partida.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import type { RivalProfile } from '../../bot/bot';
  import { cardCount, deckCount } from '../../engine/rules';
  import { MAX_DECKS, POWER_KIND, type Card as CardData, type PowerKind } from '../../engine/types';
  import { app, session } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Card from '../Card.svelte';
  import PowerIcon from '../PowerIcon.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Seg from '../atoms/Seg.svelte';
  import Versus from '../atoms/Versus.svelte';
  import Shell from '../scene/Shell.svelte';

  let { rival, onback, onstart }: { rival: RivalProfile; onback: () => void; onstart: () => void } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(i18n.t.match);
  const uid = $props.id();
  /** The same query as the styles below: on a phone Empezar stands beside the settings, not in a footer. */
  const phone = new MediaQuery('(max-height: 560px)');

  /** Longest name the game shows. */
  const NAME_MAX = 16;
  const DECKS = Array.from({ length: MAX_DECKS }, (_, i) => ({ value: i + 1, label: String(i + 1) }));
  /** The cards that stand in for the power ups of a classic Partida. */
  const CLASSIC: CardData[] = [
    { id: 1, v: 7, s: 'oro' },
    { id: 2, v: 3, s: 'basto' },
    { id: 3, v: 12, s: 'copa' },
  ];
  /** The text colour of each kind of power up; the word beside it says the kind. */
  const KIND_TEXT: Record<PowerKind, string> = { ataque: 'kind--red', defensa: 'kind--blue', ventaja: 'kind--gold' };

  /** Changing an option deals the Partida again, so the power ups in view are the ones that will be played. */
  function setOption<K extends 'powerUps' | 'refill' | 'decks'>(key: K, value: (typeof app.settings.options)[K]) {
    app.settings.options[key] = value;
    app.save();
    session.prepare(rival, $state.snapshot(app.settings.options));
  }

  /**
   * The name is never refused: an empty one plays as the default name, as before. The error only tells the
   * person what is wrong, and the empty one waits until they have typed in the field, so a first visit with no
   * name yet does not open on an error.
   */
  let nameTouched = $state(false);
  const nameError = $derived.by(() => {
    const name = app.settings.name;
    if (name.length > NAME_MAX) return copy.nameLong(NAME_MAX, name.length - NAME_MAX);
    if (nameTouched && !name.trim()) return copy.nameEmpty;
    return undefined;
  });

  const options = $derived(app.settings.options);
  const decks = $derived(deckCount(options.decks));
  const total = $derived(session.view ? cardCount(session.view.players[0]) + cardCount(session.view.players[1]) : 0);
  const dealt = $derived(session.view?.options.powerUps ? session.view.players[0].powers : []);
  /** The power up whose line is shown on a phone. */
  let shown = $state(0);
  const current = $derived(dealt[shown] ?? dealt[0]);
</script>

{#snippet start()}
  <Btn variant="primary" size="lg" block onclick={onstart}>{t.start}</Btn>
{/snippet}
{#snippet footer()}
  <div class="pp__go">{@render start()}</div>
{/snippet}

<Shell label={t.prep} width="wide" {onback} foot={phone.current ? undefined : footer}>
  {#snippet top()}
    <div class="pp__head">
      <h1 class="sign pp__title">{t.prep}</h1>
      <Versus
        bare
        size="sm"
        you={{ name: app.name, recipe: app.settings.avatar, photo: app.photo }}
        rival={{ name: rival.name, recipe: rival.avatar }}
        word={t.vs}
      />
    </div>
  {/snippet}

  <div class="pp">
    <form class="pp__form" aria-label={copy.settings} onsubmit={(e) => e.preventDefault()}>
      <div class="pp__set">
        <label class="pp__label" for="{uid}-name">{t.yourName}</label>
        <input
          class="input"
          id="{uid}-name"
          type="text"
          maxlength={NAME_MAX}
          placeholder={t.guest}
          autocomplete="nickname"
          spellcheck="false"
          aria-describedby={nameError ? `${uid}-name-hint ${uid}-name-error` : `${uid}-name-hint`}
          aria-invalid={nameError ? 'true' : undefined}
          bind:value={app.settings.name}
          oninput={() => (nameTouched = true)}
          onchange={() => app.save()}
        />
        <p class="pp__note pp__note--extra" id="{uid}-name-hint">{copy.nameHint(NAME_MAX)}</p>
        {#if nameError}
          <p class="err pp__err" id="{uid}-name-error" role="alert"><Icon name="i-error" /><span>{nameError}</span></p>
        {/if}
      </div>
      <div class="pp__set pp__set--mode">
        <span class="pp__label" id="{uid}-pu">{t.optPowerUps}</span>
        <Seg
          full
          labelledby="{uid}-pu"
          options={[
            { value: true, label: copy.withPowerUps },
            { value: false, label: copy.classicMatch },
          ]}
          value={options.powerUps}
          onchange={(v) => setOption('powerUps', v)}
        />
        <p class="pp__note pp__note--extra" aria-live="polite">{options.powerUps ? copy.powerUpsOn : copy.powerUpsOff}</p>
      </div>
      <div class="pp__set">
        <span class="pp__label" id="{uid}-rf">{t.refill}</span>
        <Seg
          full
          labelledby="{uid}-rf"
          options={[
            { value: 'auto' as const, label: t.auto },
            { value: 'manual' as const, label: t.manual },
          ]}
          value={options.refill}
          onchange={(v) => setOption('refill', v)}
        />
        <p class="pp__note" aria-live="polite">{options.refill === 'auto' ? t.refillAuto : copy.refillManual}</p>
      </div>
      <div class="pp__set">
        <span class="pp__label" id="{uid}-dk">{t.decks}</span>
        <Seg full labelledby="{uid}-dk" options={DECKS} value={decks} onchange={(v) => setOption('decks', v)} />
        <p class="pp__note" aria-live="polite">{t.decksHint(total)}</p>
      </div>
    </form>

    <section class="pp__dealt" aria-labelledby="{uid}-dealt">
      {#if current}
        <div class="pp__pick">
          <h2 class="pp__label pp__board-title" id="{uid}-dealt">{copy.yourPowers}</h2>
          <div class="pp__icons">
            {#each dealt as pw, i (i)}
              <button
                type="button"
                class="pp__icon"
                aria-pressed={pw === current}
                aria-label={i18n.power(pw.id).name}
                onclick={() => (shown = i)}
              >
                <PowerIcon id={pw.id} size="sm" />
              </button>
            {/each}
          </div>
        </div>
        <p class="pp__detail" aria-live="polite">
          <strong>{i18n.power(current.id).name}</strong>
          <span class={KIND_TEXT[POWER_KIND[current.id]]}>({t.kinds[POWER_KIND[current.id]]}).</span>
          {i18n.power(current.id).short}
        </p>
        <ul class="pp__list" aria-label={copy.yourPowers}>
          {#each dealt as pw, i (i)}
            {@const kind = POWER_KIND[pw.id]}
            <li>
              <span class="pp__art"><PowerIcon id={pw.id} size="sm" /></span>
              <div>
                <p class="pp__name">
                  <strong>{i18n.power(pw.id).name}</strong> <span class={KIND_TEXT[kind]}>{t.kinds[kind]}</span>
                </p>
                <p>{i18n.power(pw.id).short}</p>
              </div>
            </li>
          {/each}
        </ul>
      {:else}
        <h2 class="pp__label pp__board-title" id="{uid}-dealt">{copy.classicMatch}</h2>
        <div class="pp__classic">
          <div class="pp__cards" aria-hidden="true">
            {#each CLASSIC as card, i (i)}<span class="stand"><Card {card} /></span>{/each}
          </div>
          <p class="pp__detail">{copy.powerUpsOff}</p>
        </div>
      {/if}
    </section>

    {#if phone.current}
      <div class="pp__start">{@render start()}</div>
    {/if}
  </div>
</Shell>

<style>
  /* The players stand on the row of the back button, centred on the screen: the padding answers for the button.
     The row keeps the button's height, so the button stays where it is on every screen and the portraits hang
     under it; .pp starts below them. */
  .pp__head {
    --vs-art: 64;
    --vs-gap: var(--s-32);
    --vs-near: var(--s-16);
    --vs-type: var(--fs-h1);
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    height: var(--h-ctl);
    padding-inline-end: 8.25rem; /* the back button and the gap after it */
  }
  /* The two players are the title: the heading is only heard. */
  .pp__title,
  .pp__note--extra {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }

  .pp {
    --wide: min(100vw - var(--gutter) * 2, 70rem);
    --art: 2;
    /* Space between the groups: what the screen has left over, shared out. Inside a group it is --near. */
    --gap: clamp(var(--s-16), calc((100dvh - 32rem) / 7), var(--s-48));
    --near: var(--s-6);
    --label: 7.5rem;
    flex: 1 0 auto;
    display: grid;
    grid-template-columns: minmax(0, 9fr) minmax(0, 10fr);
    align-content: center;
    column-gap: var(--s-48);
    width: var(--wide);
    margin: 0 calc(50% - var(--wide) / 2);
    font-size: var(--fs-body);
  }
  .pp__form {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--gap);
    margin: 0;
  }
  .pp__set {
    display: grid;
    grid-template-columns: var(--label) minmax(0, 1fr);
    align-items: center;
    column-gap: var(--s-16);
    row-gap: var(--near);
  }
  .pp__note,
  .pp__err {
    grid-column: 2;
    margin: 0;
  }
  .pp__note {
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    text-wrap: pretty;
  }
  /* A clear gap between the check mark of the chosen option and its word. */
  .pp__form :global(.seg__opt[aria-checked='true']::before) {
    margin-inline-end: 12px;
  }
  .pp__label {
    margin: 0;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--c-text);
  }

  /* The chalkboard. */
  .pp__dealt {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    box-sizing: border-box;
    padding: var(--s-16) var(--s-24) var(--s-24);
    color: var(--chalk);
    background-color: var(--slate-800);
    border: 3px solid var(--c-frame);
    box-shadow:
      var(--pix-outline),
      inset 0 0 0 1px var(--ink-0),
      4px 4px 0 0 var(--c-shadow);
  }
  .pp__board-title {
    color: var(--gold-500);
  }
  /* Icons and the chosen line are the phone's; here every power up has its row. */
  .pp__icons,
  .pp__detail {
    display: none;
  }
  .pp__detail {
    margin: 0;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    text-wrap: pretty;
  }
  .pp__dealt strong {
    font-weight: 400;
    color: var(--gold-100);
  }
  .kind--red {
    color: var(--red-100);
  }
  .kind--blue {
    color: var(--blue-100);
  }
  .kind--gold {
    color: var(--gold-500);
  }
  .pp__list {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    gap: var(--s-16);
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .pp__list p {
    margin: 0;
    text-wrap: pretty;
  }
  .pp__list li {
    display: flex;
    align-items: center;
    gap: var(--s-24);
  }
  /* One pixel of the icon is --art pixels of the screen. */
  .pp__art {
    --px: calc(1px * var(--art));
    flex: none;
  }
  .pp__name {
    margin-bottom: var(--s-4);
  }
  .pp__name strong {
    margin-inline-end: var(--s-8);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
  }
  .pp__classic {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--s-24);
  }
  .pp__classic .pp__detail {
    display: block;
    max-width: 22ch;
  }
  .pp__cards {
    --card-w: calc(72px * var(--art));
    --card-h: calc(100px * var(--art));
    display: flex;
    flex: none;
  }
  .pp__cards .stand + .stand {
    margin-inline-start: calc(-36px * var(--art));
  }
  .pp__go {
    width: min(100%, 22rem);
  }

  /* A small window or tablet: the controls keep their width, the labels and names give. */
  @media (max-width: 1099px) {
    .pp {
      --label: 6.25rem;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: var(--s-32);
    }
    .pp__head {
      --vs-type: var(--fs-h2);
    }
    .pp__set {
      column-gap: var(--s-8);
    }
  }
  @media (max-height: 639px) {
    .pp__dealt,
    .pp__list {
      gap: var(--s-12);
    }
  }
  /* Room under the row for the biggest portraits: the columns start below them. */
  @media (min-height: 700px) {
    .pp__head {
      --vs-art: 96;
    }
    .pp {
      margin-top: 4rem;
    }
  }
  /* A big screen: everything a step bigger, and Empezar comes up to the settings. */
  @media (min-width: 1200px) and (min-height: 860px) {
    .pp {
      --wide: min(100vw - var(--gutter) * 2, 78rem);
      --fs-h2: 1.75rem;
      --fs-body: 1.5rem;
      --fs-small: 1.25rem;
      --h-ctl: 56px;
      --label: 8.75rem;
    }
    .pp__go {
      margin-bottom: clamp(0px, calc((100dvh - 53rem) / 3), 5rem);
    }
  }
  @media (min-width: 1200px) and (min-height: 1000px) {
    .pp {
      --wide: min(100vw - var(--gutter) * 2, 88rem);
      --art: 3;
      --gap: 3.5rem;
      --near: var(--s-8);
      --fs-h2: 2rem;
      --fs-body: 1.75rem;
      --fs-small: 1.375rem;
      --h-ctl: 64px;
      --label: 10rem;
      margin-top: 6rem;
    }
    .pp__head {
      --vs-art: 128;
      --vs-type: var(--fs-display);
    }
    .pp__go {
      --fs-btn-lg: 2.5rem;
      --h-ctl-lg: 72px;
      width: 28rem;
    }
  }

  /* A phone lying down: two columns, the settings and then the power ups with Empezar under them. */
  @media (max-height: 560px) {
    .pp__head {
      --vs-art: 32;
      --vs-gap: var(--s-12);
      --vs-near: var(--s-8);
      --vs-type: var(--fs-body);
      justify-content: center;
    }
    .pp {
      --label: 5.75rem;
      --near: var(--s-4);
      grid-template-columns: minmax(0, 4fr) minmax(0, 3fr);
      grid-template-rows: 1fr auto;
      gap: var(--s-8) var(--s-16);
      width: 100%;
      max-width: 56rem;
      margin: 0 auto;
    }
    .pp__form {
      grid-row: 1 / -1;
      justify-content: center;
      gap: clamp(var(--s-4), calc((100dvh - 20rem) / 4), var(--s-24));
    }
    .pp__set {
      column-gap: var(--s-4);
    }
    /* A name error needs the room the groups were sharing. */
    .pp__form:has(.pp__err) {
      gap: var(--s-4);
    }
    .pp__form :global(.seg__opt) {
      padding-inline: var(--s-4);
    }
    .pp__note {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
    .pp__err {
      grid-column: 1 / -1;
    }
    /* "Con power ups" says it: the label is only heard. */
    .pp__set--mode {
      grid-template-columns: minmax(0, 1fr);
    }
    .pp__set--mode .pp__label,
    .pp__board-title {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
    .pp__dealt {
      justify-content: center;
      gap: var(--s-6);
      padding: 0;
      background: none;
      border: 0;
      box-shadow: none;
      color: var(--c-text);
    }
    .pp__icons {
      display: flex;
      flex: 1;
      justify-content: space-between;
      gap: var(--s-12);
    }
    .pp__pick {
      display: flex;
    }
    .pp__icon {
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: 56px;
      height: 48px;
    }
    .pp__icon[aria-pressed='true'] {
      background-color: var(--wall-900);
      box-shadow: 0 0 0 2px var(--gold-500);
    }
    .pp__detail {
      display: block;
    }
    .pp__list,
    .pp__cards {
      display: none;
    }
    .pp__classic {
      flex: none;
    }
    .pp__classic .pp__detail {
      max-width: none;
    }
    /* Sticky: if a name error ever makes the form taller than the screen, Empezar stays in view. */
    .pp__start {
      position: sticky;
      bottom: 0;
      align-self: end;
    }
  }

  /* A narrow phone: the names need the room that centring on the screen would take. */
  @media (max-height: 560px) and (max-width: 760px) {
    .pp__head {
      padding-inline-end: 0;
    }
  }
  /* The bigger phones: icons at twice their size and the line at body size, spread above Empezar. */
  @media (min-width: 800px) and (min-height: 380px) and (max-height: 560px) {
    .pp {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .pp__dealt {
      justify-content: space-evenly;
    }
    .pp__icon {
      --px: 2px;
      width: 104px;
      height: 104px;
    }
    .pp__detail {
      font-size: var(--fs-body);
      line-height: var(--lh-body);
    }
  }
</style>
