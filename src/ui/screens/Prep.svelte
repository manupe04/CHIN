<!-- Preparation (old look, not migrated yet): the options of the Partida and the power ups dealt. -->
<script lang="ts">
  import type { RivalProfile } from '../../bot/bot';
  import { cardCount } from '../../engine/rules';
  import { MAX_DECKS } from '../../engine/types';
  import { app, session } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Avatar from '../Avatar.svelte';
  import Btn from '../Btn.svelte';
  import PowerIcon from '../PowerIcon.svelte';
  import LegacyShell from './LegacyShell.svelte';

  let { rival, onback, onstart }: { rival: RivalProfile; onback: () => void; onstart: () => void } = $props();

  const t = $derived(i18n.t);
  const DECKS = Array.from({ length: MAX_DECKS }, (_, i) => i + 1);

  /** Changing an option deals the Partida again, so the power ups in view are the ones that will be played. */
  function setOption<K extends 'powerUps' | 'refill' | 'decks'>(key: K, value: (typeof app.settings.options)[K]) {
    app.settings.options[key] = value;
    app.save();
    session.prepare(rival, $state.snapshot(app.settings.options));
  }
</script>

<LegacyShell name="prep">
  <h1 class="title display silver">{t.prep}</h1>
  <div class="panel prepbox">
    <p class="versus">
      <span class="vface"><Avatar recipe={app.settings.avatar} photo={app.photo} /></span>
      <span class="display creamtext">{app.name}</span>
      {t.vs}
      <span class="display creamtext">{rival.name}</span>
      <span class="vface"><Avatar recipe={rival.avatar} /></span>
    </p>
    <label class="field">
      <span class="display">{t.yourName}</span>
      <input type="text" maxlength="16" placeholder={t.guest} bind:value={app.settings.name} onchange={() => app.save()} />
    </label>
    <div class="field">
      <span class="display">{t.optPowerUps}</span>
      <div class="seg">
        <button class:on={app.settings.options.powerUps} onclick={() => setOption('powerUps', true)}>{t.on}</button>
        <button class:on={!app.settings.options.powerUps} onclick={() => setOption('powerUps', false)}>{t.off}</button>
      </div>
    </div>
    <div class="field">
      <span class="display">{t.refill}</span>
      <div class="seg">
        <button class:on={app.settings.options.refill === 'auto'} onclick={() => setOption('refill', 'auto')}>{t.auto}</button>
        <button class:on={app.settings.options.refill === 'manual'} onclick={() => setOption('refill', 'manual')}>{t.manual}</button>
      </div>
    </div>
    <p class="hint">{app.settings.options.refill === 'auto' ? t.refillAuto : t.refillManual}</p>
    <div class="field">
      <span class="display">{t.decks}</span>
      <div class="seg">
        {#each DECKS as n}
          <button class:on={app.settings.options.decks === n} onclick={() => setOption('decks', n)}>{n}</button>
        {/each}
      </div>
    </div>
    <p class="hint">{t.decksHint(session.view ? cardCount(session.view.players[0]) + cardCount(session.view.players[1]) : 0)}</p>
    {#if session.view?.options.powerUps}
      <p class="hint head display">{t.yourPowers}</p>
      <div class="dealt">
        {#each session.view.players[0].powers as pw}
          <div class="dealtcard">
            <div class="ic"><PowerIcon id={pw.id} /></div>
            <strong class="display">{i18n.power(pw.id).name}</strong>
            <small>{i18n.power(pw.id).short}</small>
          </div>
        {/each}
      </div>
    {:else}
      <p class="hint head display">{t.classic}</p>
    {/if}
  </div>
  <div class="row">
    <Btn onclick={onback}>{t.back}</Btn>
    <Btn onclick={onstart}>{t.start}</Btn>
  </div>
</LegacyShell>

<style>
  h1,
  p {
    margin: 0;
    font-weight: 400;
  }
  .title {
    font-size: calc(var(--u) * 7);
    text-transform: none;
    text-align: center;
  }
  .row {
    display: flex;
    gap: calc(var(--u) * 4);
  }

  .prepbox {
    width: calc(var(--u) * min(96, var(--sw) - 12));
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.8);
    padding: calc(var(--u) * 3.5) calc(var(--u) * 5);
  }
  .versus {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(var(--u) * 1.4);
    margin: 0;
    text-align: center;
    font-size: calc(var(--u) * 2.4 * var(--ts));
  }
  .vface {
    width: calc(var(--u) * 5.5);
    flex: none;
  }
  .versus .display {
    font-size: calc(var(--u) * 2.8 * var(--ts));
  }
  .field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: calc(var(--u) * 3);
    color: var(--gold);
    font-size: calc(var(--u) * 2.2 * var(--ts));
  }
  input[type='text'] {
    font: inherit;
    font-family: var(--text);
    color: #efe9d6;
    background: #1d1b16;
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
    padding: calc(var(--u) * 0.8) calc(var(--u) * 1.4);
    width: calc(var(--u) * 40);
    max-width: 55%;
    user-select: text;
    -webkit-user-select: text;
  }
  .seg {
    display: flex;
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
  }
  .seg button {
    padding: calc(var(--u) * 0.9) calc(var(--u) * 2.6);
    font-family: var(--display);
    letter-spacing: 0.06em;
    color: var(--gold-dim);
  }
  .seg button.on {
    background: linear-gradient(180deg, #916b32, #5a4320);
    color: var(--gold);
  }
  .hint {
    font-size: calc(var(--u) * 1.9 * var(--ts));
    color: rgba(239, 233, 214, 0.8);
    text-align: right;
  }
  .hint.head {
    text-align: center;
    color: var(--cream);
    margin-top: calc(var(--u) * 1);
  }
  .dealt {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: calc(var(--u) * 2);
  }
  .dealtcard {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: calc(var(--u) * 0.6);
    font-size: calc(var(--u) * 1.6 * var(--ts));
  }
  .dealtcard strong {
    font-weight: 400;
    color: var(--gold);
    font-size: calc(var(--u) * 1.7 * var(--ts));
  }
  .ic {
    width: calc(var(--u) * 8);
    height: calc(var(--u) * 8);
    flex: none;
  }

  /* Preparation in landscape: with the power ups in view everything is tightened to stay inside the frame. */
  @media (orientation: landscape) {
    .title {
      font-size: calc(var(--u) * 4.8);
      line-height: 1.1;
    }
    /* If it still does not fit with the larger text, the panel scrolls inside instead of leaving the frame. */
    .prepbox {
      gap: calc(var(--u) * 1);
      padding: calc(var(--u) * 2.2) calc(var(--u) * 5);
      min-height: 0;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: var(--gold-dim) transparent;
    }
    .dealtcard {
      gap: calc(var(--u) * 0.3);
    }
    .hint.head {
      margin-top: calc(var(--u) * 0.4);
    }
    .ic {
      width: calc(var(--u) * 5);
      height: calc(var(--u) * 5);
    }
  }

  @media (orientation: portrait) {
    .title {
      font-size: calc(var(--u) * 9);
    }
    .row {
      flex-direction: column-reverse;
      gap: calc(var(--u) * 2.5);
    }
    .field,
    .hint {
      font-size: calc(var(--u) * 3.2 * var(--ts));
    }
    .versus,
    .versus .display {
      font-size: calc(var(--u) * 3.6);
    }
    .prepbox {
      padding: calc(var(--u) * 4);
      gap: calc(var(--u) * 2.6);
    }
    .field {
      flex-wrap: wrap;
    }
    .dealtcard,
    .dealtcard strong {
      font-size: calc(var(--u) * 2.5 * var(--ts));
    }
    .ic {
      width: calc(var(--u) * 13);
      height: calc(var(--u) * 13);
    }
  }
</style>
