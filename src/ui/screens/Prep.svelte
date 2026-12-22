<!--
  Preparation (design/pixel/prep.html): the versus board on the wall, the settings of the Partida on a wood plank
  (name, power ups, refill, decks) and, on a chalkboard, the power ups dealt for it, then Empezar and Volver.
  A classic Partida has no power ups: the chalkboard says so in one sentence instead of listing them.

  Changing an option deals the Partida again, so the power ups in view are the ones that will be played.

  Portrait: one column that scrolls inside the body of the long scene. Landscape: the form on the left, the
  chalkboard and the two buttons on the right; the body still scrolls as one.

  Props
    rival     the Rival that was challenged.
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
  import LongScene from '../scene/LongScene.svelte';
  import { matchCopy } from './match/copy';

  let { rival, onback, onstart }: { rival: RivalProfile; onback: () => void; onstart: () => void } = $props();

  const t = $derived(i18n.t);
  const copy = $derived(matchCopy());
  const uid = $props.id();

  /** Longest name the game shows. */
  const NAME_MAX = 16;
  const DECKS = Array.from({ length: MAX_DECKS }, (_, i) => ({ value: i + 1, label: String(i + 1) }));
  /** The tag colour of each kind of power up; the word on the tag says the kind. */
  const KIND_TAG: Record<PowerKind, string> = { ataque: 'tag--red', defensa: 'tag--blue', ventaja: 'tag--gold' };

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
</script>

<LongScene label={t.prep} bodyLabel={copy.matchSettings} topWide={206}>
  {#snippet wall()}
    <h1 class="sign pp-sign at at--c">{t.prep}</h1>
    <Versus
      class="pp-versus at"
      you={{ name: app.name, recipe: app.settings.avatar, photo: app.photo }}
      rival={{ name: rival.name, recipe: rival.avatar }}
      word={t.vs}
    />
  {/snippet}

  <div class="pp">
    <form class="pp-form panel" aria-label={copy.matchSettings} onsubmit={(e) => e.preventDefault()}>
      <div class="set">
        <label class="field__label" for="{uid}-name">{t.yourName}</label>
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
        <p class="note" id="{uid}-name-hint">{copy.nameHint(NAME_MAX)}</p>
        {#if nameError}
          <p class="err" id="{uid}-name-error" role="alert"><Icon name="i-error" /><span>{nameError}</span></p>
        {/if}
      </div>
      <fieldset class="set">
        <legend class="field__label" id="{uid}-pu">{t.optPowerUps}</legend>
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
        <p class="note" aria-live="polite">{options.powerUps ? copy.powerUpsOn : copy.powerUpsOff}</p>
      </fieldset>
      <fieldset class="set">
        <legend class="field__label" id="{uid}-rf">{t.refill}</legend>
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
        <p class="note" aria-live="polite">{options.refill === 'auto' ? t.refillAuto : t.refillManual}</p>
      </fieldset>
      <fieldset class="set">
        <legend class="field__label" id="{uid}-dk">{t.decks}</legend>
        <Seg full labelledby="{uid}-dk" options={DECKS} value={decks} onchange={(v) => setOption('decks', v)} />
        <p class="note" aria-live="polite">{copy.decksLead(decks)} {t.decksHint(total)}</p>
      </fieldset>
    </form>

    <div class="pp-side">
      {#if session.view?.options.powerUps}
        <section class="panel panel--chalk pp-dealt" aria-labelledby="{uid}-dealt">
          <h2 class="panel__title" id="{uid}-dealt">{t.yourPowers}</h2>
          <ul class="pp-list">
            {#each session.view.players[0].powers as pw, i (i)}
              {@const kind = POWER_KIND[pw.id]}
              {@const text = i18n.power(pw.id)}
              <li class="pp-row">
                <span class="pp-row__icon"><PowerIcon id={pw.id} size="sm" /></span>
                <div class="pp-row__tx">
                  <p class="pp-row__name"><strong>{text.name}</strong> <span class="tag {KIND_TAG[kind]}">{t.kinds[kind]}</span></p>
                  <p class="pp-row__fx">{text.short}</p>
                </div>
              </li>
            {/each}
          </ul>
        </section>
      {:else}
        <div class="panel panel--chalk pp-dealt pp-dealt--classic">
          <p class="pp-row__fx">{copy.classicDealt}</p>
        </div>
      {/if}
      <div class="pp-actions">
        <Btn variant="primary" size="lg" onclick={onstart}>{t.start}</Btn>
        <Btn onclick={onback}>{copy.backToRivals}</Btn>
      </div>
    </div>
  </div>
</LongScene>

<style>
  /* Wall positions are art pixels in the scene frame: portrait canvas 390 x 844, landscape 720 x 450. */
  .pp-sign {
    --y: 90;
  }
  :global(.pp-versus) {
    --x: 12;
    --y: 140;
    width: calc(var(--px) * 366);
  }

  .pp {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
  }
  .pp-form,
  .pp-side {
    box-sizing: border-box;
    padding: var(--s-16);
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
  }
  .pp-dealt {
    margin-top: var(--s-4);
  }
  .pp-dealt :global(.panel__title) {
    margin: 0 0 var(--s-8);
  }
  .pp-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--s-8);
  }
  .pp-row {
    display: flex;
    align-items: center;
    gap: var(--s-12);
  }
  /* Room for the icon's hard shadow, as the mockup leaves it. */
  .pp-row__icon {
    flex: none;
    margin: 0 var(--s-4) var(--s-4) 0;
  }
  .pp-row__tx {
    min-width: 0;
  }
  .pp-row__tx > * {
    margin: 0;
  }
  .pp-row__name strong {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--chalk);
    margin-right: var(--s-4);
  }
  .pp-row__name .tag {
    min-height: calc(var(--px) * 20);
    font-size: var(--fs-body);
    line-height: calc(var(--px) * 20);
  }
  .pp-row__fx {
    margin: 0;
    color: var(--chalk);
  }
  .pp-dealt--classic p {
    text-align: center;
  }
  .pp-actions {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--s-12);
  }
  .pp-actions :global(.btn) {
    margin: 0 0 var(--s-4);
  }

  @media (orientation: landscape) {
    .pp-sign {
      --y: 44;
    }
    :global(.pp-versus) {
      --x: 160;
      --y: 98;
      width: calc(var(--px) * 400);
    }
    .pp {
      width: calc(var(--px) * 640);
      margin: 0 auto;
      display: grid;
      grid-template-columns: minmax(0, 1fr) calc(var(--px) * 280);
      align-items: start;
    }
    .pp-side {
      padding: 0;
    }
  }
</style>
