<!--
  Preparation: who plays against whom and the settings of the Partida (name, power ups, refill, decks), with the
  power ups dealt for it. Empezar stays at the bottom.

  Changing an option deals the Partida again, so the power ups in view are the ones that will be played.

  One phone screen: the dealt power ups are three icons and the line of the chosen one. With width and height to
  spare they are a list beside the form.

  Props
    rival     the Rival that was chosen.
    onback    back to the Rivals.
    onstart   start the Partida.
-->
<script lang="ts">
  import type { RivalProfile } from '../../bot/bot';
  import { cardCount, deckCount } from '../../engine/rules';
  import { MAX_DECKS, POWER_KIND, type PowerKind } from '../../engine/types';
  import { app, session } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import PowerIcon from '../PowerIcon.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Seg from '../atoms/Seg.svelte';
  import Versus from '../atoms/Versus.svelte';
  import Shell from '../scene/Shell.svelte';

  let { rival, onback, onstart }: { rival: RivalProfile; onback: () => void; onstart: () => void } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(i18n.t.match);
  const uid = $props.id();

  /** Longest name the game shows. */
  const NAME_MAX = 16;
  const DECKS = Array.from({ length: MAX_DECKS }, (_, i) => ({ value: i + 1, label: String(i + 1) }));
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

<Shell label={t.prep} width="wide" {onback}>
  <div class="pp">
    <header class="pp__head">
      <h1 class="sign pp__title">{t.prep}</h1>
      <Versus
        bare
        size="sm"
        you={{ name: app.name, recipe: app.settings.avatar, photo: app.photo }}
        rival={{ name: rival.name, recipe: rival.avatar }}
        word={t.vs}
      />
    </header>

    <form class="pp__form" aria-label={copy.settings} onsubmit={(e) => e.preventDefault()}>
      <div class="set">
        <div class="pp__row">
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
        </div>
        <p class="pp__note pp__note--extra" id="{uid}-name-hint">{copy.nameHint(NAME_MAX)}</p>
        {#if nameError}
          <p class="err" id="{uid}-name-error" role="alert"><Icon name="i-error" /><span>{nameError}</span></p>
        {/if}
      </div>
      <div class="set">
        <Seg
          full
          label={t.optPowerUps}
          options={[
            { value: true, label: copy.withPowerUps },
            { value: false, label: copy.classicMatch },
          ]}
          value={options.powerUps}
          onchange={(v) => setOption('powerUps', v)}
        />
        <p class="pp__note pp__note--extra" aria-live="polite">{options.powerUps ? copy.powerUpsOn : copy.powerUpsOff}</p>
      </div>
      <div class="set">
        <div class="pp__row">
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
        </div>
        <p class="pp__note" aria-live="polite">{options.refill === 'auto' ? t.refillAuto : copy.refillManual}</p>
      </div>
      <div class="set">
        <div class="pp__row">
          <span class="pp__label" id="{uid}-dk">{t.decks}</span>
          <Seg full labelledby="{uid}-dk" options={DECKS} value={decks} onchange={(v) => setOption('decks', v)} />
        </div>
        <p class="pp__note" aria-live="polite">{t.decksHint(total)}</p>
      </div>
    </form>

    <section class="pp__dealt" aria-labelledby="{uid}-dealt">
      {#if current}
        <div class="pp__pick">
          <h2 class="pp__label" id="{uid}-dealt">{copy.yourPowers}</h2>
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
              <PowerIcon id={pw.id} size="sm" />
              <div>
                <p><strong>{i18n.power(pw.id).name}</strong> <span class={KIND_TEXT[kind]}>{t.kinds[kind]}</span></p>
                <p>{i18n.power(pw.id).short}</p>
              </div>
            </li>
          {/each}
        </ul>
      {:else}
        <h2 class="sr-only" id="{uid}-dealt">{copy.yourPowers}</h2>
        <p class="pp__detail pp__detail--classic">{copy.powerUpsOff}</p>
      {/if}
    </section>
  </div>

  {#snippet foot()}
    <div class="pp__go">
      <Btn variant="primary" size="lg" block onclick={onstart}>{t.start}</Btn>
    </div>
  {/snippet}
</Shell>

<style>
  .pp {
    display: flex;
    flex-direction: column;
    gap: var(--s-8);
    width: 100%;
    max-width: var(--content-narrow);
    margin-inline: auto;
  }
  /* On a short phone the two players are the title: the heading is only heard. */
  .pp__title {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
  .pp__form {
    display: flex;
    flex-direction: column;
    gap: var(--s-8);
    margin: 0;
  }
  .pp__row {
    display: flex;
    align-items: center;
    gap: var(--s-12);
  }
  .pp__row > :global(.input),
  .pp__row > :global(.seg) {
    flex: 1 1 0;
    min-width: 0;
  }
  /* A clear gap between the check mark of the chosen option and its word. */
  .pp__form :global(.seg__opt[aria-checked='true']::before) {
    margin-inline-end: 12px;
  }
  .pp__label {
    flex: none;
    margin: 0;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--c-text);
  }
  .pp__note {
    margin: var(--s-4) 0 0;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
  }
  /* Read by screen readers everywhere; shown when there is height for it. */
  .pp__note--extra {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }

  .pp__pick {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-12);
  }
  .pp__icons {
    display: flex;
    gap: var(--s-8);
  }
  .pp__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: 56px;
    height: 56px;
  }
  .pp__icon[aria-pressed='true'] {
    background-color: var(--wall-900);
    box-shadow: 0 0 0 2px var(--gold-500);
  }
  .pp__detail {
    margin: var(--s-4) 0 0;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    text-wrap: pretty;
  }
  .pp__detail strong,
  .pp__list strong {
    font-weight: 400;
    color: var(--gold-100);
  }
  .pp__detail--classic {
    text-align: center;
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
    display: none;
    list-style: none;
    margin: 0;
    padding: 0;
    flex-direction: column;
    gap: var(--s-16);
  }
  .pp__list li {
    display: flex;
    align-items: center;
    gap: var(--s-16);
  }
  .pp__list p {
    margin: 0;
    text-wrap: pretty;
  }
  .pp__go {
    width: min(100%, 22rem);
  }

  @media (max-height: 700px) {
    .pp,
    .pp__form {
      gap: var(--s-6);
    }
    .pp__icon {
      height: 48px;
    }
    .pp__detail {
      margin: 0;
    }
  }

  /* The shortest phones: every gap gives a little so that Empezar stays on screen. */
  @media (max-height: 660px) and (orientation: portrait) {
    .pp,
    .pp__form {
      gap: var(--s-4);
    }
    .pp__icon {
      height: 44px;
    }
    .pp__note {
      margin: 0;
    }
  }

  @media (min-height: 760px) {
    .pp,
    .pp__form {
      gap: var(--s-16);
    }
    .pp__title {
      position: static;
      width: auto;
      height: auto;
      margin: 0 0 var(--s-16);
      overflow: visible;
      clip: auto;
    }
    .pp__note--extra {
      position: static;
      width: auto;
      height: auto;
      margin: var(--s-4) 0 0;
      overflow: visible;
      clip: auto;
    }
  }

  /* Two columns: the settings on the left, the dealt power ups on the right. */
  @media (min-width: 768px), (orientation: landscape) and (max-height: 560px) {
    .pp {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: center;
      column-gap: var(--s-48);
      max-width: 60rem;
      margin-block: auto;
    }
    .pp__head {
      grid-column: 1 / -1;
      justify-self: center;
      width: min(100%, var(--content-narrow));
      text-align: center;
    }
  }
  /* A phone on its side: the form on the left, the players over the power ups on the right. */
  @media (orientation: landscape) and (max-height: 560px) {
    .pp {
      row-gap: var(--s-12);
    }
    .pp__form {
      grid-column: 1;
      grid-row: 1 / 3;
      gap: var(--s-4);
      --h-ctl: 44px;
    }
    .pp__head {
      grid-column: 2;
      grid-row: 1;
    }
    .pp__dealt {
      grid-column: 2;
      grid-row: 2;
    }
    .pp__note {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
  }
  @media (min-width: 768px) and (min-height: 700px) {
    .pp__pick,
    .pp__detail:not(.pp__detail--classic) {
      display: none;
    }
    .pp__list {
      display: flex;
    }
  }
</style>
