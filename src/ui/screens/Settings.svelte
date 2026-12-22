<!-- Settings (old look, not migrated yet): volume, language and clearing the history. -->
<script lang="ts">
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { emptyHistory } from '../../lib/storage';
  import Btn from '../Btn.svelte';
  import LegacyShell from './LegacyShell.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  let cleared = $state(false);
</script>

<LegacyShell name="settings">
  <h1 class="title display silver">{t.settings}</h1>
  <div class="panel prepbox">
    <label class="field">
      <span class="display">{t.volume}</span>
      <input type="range" min="0" max="1" step="0.05" bind:value={app.settings.volume} onchange={() => app.save()} />
    </label>
    <div class="field">
      <span class="display">{t.language}</span>
      <div class="seg">
        <button class:on={app.settings.lang === 'es'} onclick={() => ((app.settings.lang = 'es'), app.save())}>Español</button>
        <button class:on={app.settings.lang === 'en'} onclick={() => ((app.settings.lang = 'en'), app.save())}>English</button>
      </div>
    </div>
    <div class="field">
      <span class="display">{cleared ? t.resetDone : ''}</span>
      <Btn
        small
        disabled={cleared}
        onclick={() => {
          app.history = emptyHistory();
          app.saveHistory();
          cleared = true;
        }}>{t.resetHistory}</Btn
      >
    </div>
  </div>
  <Btn onclick={onback}>{t.back}</Btn>
</LegacyShell>

<style>
  h1 {
    margin: 0;
    font-weight: 400;
  }
  .title {
    font-size: calc(var(--u) * 7);
    text-transform: none;
    text-align: center;
  }
  .prepbox {
    width: calc(var(--u) * min(96, var(--sw) - 12));
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.8);
    padding: calc(var(--u) * 3.5) calc(var(--u) * 5);
  }
  .field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: calc(var(--u) * 3);
    color: var(--gold);
    font-size: calc(var(--u) * 2.2 * var(--ts));
  }
  input[type='range'] {
    width: calc(var(--u) * 40);
    max-width: 55%;
    accent-color: #d9a441;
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
  @media (orientation: portrait) {
    .title {
      font-size: calc(var(--u) * 9);
    }
    .field {
      font-size: calc(var(--u) * 3.2 * var(--ts));
      flex-wrap: wrap;
    }
    .prepbox {
      padding: calc(var(--u) * 4);
      gap: calc(var(--u) * 2.6);
    }
  }
</style>
