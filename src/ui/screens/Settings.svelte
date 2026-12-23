<!--
  Settings: volume, language, not relying on colour and clearing the history, as compact rows (label at the start,
  control at the end) on two wood panels, so all of it fits one phone screen (S2, S14). Every change applies and is
  saved at once.

  Props
    onback  go back to Options.

  Not built, on purpose (design/pixel/DESIGN.md section 8, item 3, waits for the owner): "Movimiento", "Silenciar"
  and the dialog that confirms Borrar Historial. The history is cleared on the first press, as it always was.
-->
<script lang="ts">
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { emptyHistory } from '../../lib/storage';
  import Btn from '../Btn.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Panel from '../atoms/Panel.svelte';
  import Range from '../atoms/Range.svelte';
  import Seg from '../atoms/Seg.svelte';
  import Shell from '../scene/Shell.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  const p = $derived(t.prefs);

  const look = $derived(app.settings.look);
  const percent = $derived(`${Math.round(app.settings.volume * 100)} %`);
  let cleared = $state(false);

  const id = $props.id();

  function setLang(lang: 'es' | 'en') {
    app.settings.lang = lang;
    app.save();
  }
  function toggleNoColor() {
    app.settings.look.noColor = !look.noColor;
    app.save();
  }
  function clearHistory() {
    app.history = emptyHistory();
    app.saveHistory();
    cleared = true;
  }
</script>

<Shell label={t.settings} {onback}>
  <div class="prefs">
    <h1 class="sign sign--xl prefs__title">{t.settings}</h1>

    <Panel class="prefs__group">
      <div class="prefs__row">
        <span class="prefs__label" id="{id}-vol">{p.volume}</span>
        <div class="prefs__volume">
          <Range labelledby="{id}-vol" valuetext={percent} bind:value={app.settings.volume} onchange={() => app.save()} />
          <span class="prefs__value" aria-hidden="true">{percent}</span>
        </div>
      </div>
      <div class="prefs__row">
        <span class="prefs__label" id="{id}-lang">{t.language}</span>
        <Seg
          class="prefs__seg"
          labelledby="{id}-lang"
          options={[
            { value: 'es', label: 'Español' },
            { value: 'en', label: 'English' },
          ]}
          value={app.settings.lang}
          onchange={setLang}
        />
      </div>
      <div class="prefs__row">
        <div class="prefs__text">
          <span class="prefs__label" id="{id}-col">{t.noColor}</span>
          <p class="prefs__hint" id="{id}-col-hint">{t.noColorHint}</p>
        </div>
        <button
          class="switch"
          type="button"
          role="switch"
          aria-checked={look.noColor}
          aria-labelledby="{id}-col"
          aria-describedby="{id}-col-hint"
          onclick={toggleNoColor}
        >
          <span class="switch__track" aria-hidden="true"><span class="switch__thumb"></span></span>
          <span class="switch__text" aria-hidden="true">{look.noColor ? t.on : t.off}</span>
        </button>
      </div>
    </Panel>

    <Panel class="prefs__group">
      <div class="prefs__row">
        <span class="prefs__label" id="{id}-his">{p.history}</span>
        <Btn variant="danger" disabled={cleared} onclick={clearHistory}>
          <Icon name="i-warn" />{t.resetHistory}
        </Btn>
      </div>
      <p class="prefs__hint" role="status">{cleared ? t.resetDone : p.resetHint}</p>
    </Panel>

    <p class="prefs__auto">{p.autosave}</p>
  </div>
</Shell>

<style>
  .prefs {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
  }
  .prefs__title {
    margin: 0;
  }
  .prefs :global(.prefs__group) {
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
    margin: 0;
    padding: var(--s-12);
  }
  .prefs__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--s-4) var(--s-12);
    min-height: var(--h-ctl);
  }
  .prefs__label {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--c-text-strong);
  }
  .prefs__text {
    flex: 1 1 10rem;
    min-width: 0;
  }
  .prefs__hint {
    margin: 0;
    font: 400 var(--fs-small) / var(--lh-small) var(--font-text);
    color: var(--c-text);
    text-wrap: pretty;
  }
  .prefs__text .prefs__hint {
    margin-top: var(--s-4);
  }
  .prefs__volume {
    display: flex;
    flex: 1 1 10rem;
    align-items: center;
    gap: var(--s-12);
    min-width: 0;
  }
  /* wide enough for "100 %", so the slider does not move while the number changes */
  .prefs__value {
    flex: none;
    min-width: 3.5rem;
    text-align: end;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    font-variant-numeric: tabular-nums;
    color: var(--gold-500);
  }
  .prefs :global(.prefs__seg .seg__opt) {
    padding-inline: var(--s-8);
  }
  .prefs__row :global(.btn) {
    padding-inline: var(--s-16);
  }
  .prefs__auto {
    margin: 0;
    text-align: center;
    font: 400 var(--fs-small) / var(--lh-small) var(--font-text);
    color: var(--c-text-muted);
  }

  /* Switch: the thumb moves and the word changes (Sí / No), so the state is never the colour alone. */
  .switch {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--s-8);
    min-height: var(--h-ctl);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--bone-100);
  }
  .switch:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 4);
  }
  .switch__track {
    --ol-c: var(--wood-300);
    position: relative;
    flex: none;
    width: calc(var(--px) * 44);
    height: calc(var(--px) * 24);
    background: var(--ink-0);
    box-shadow:
      var(--pix-outline),
      inset 0 calc(var(--px) * 3) 0 0 var(--c-shadow);
  }
  .switch__thumb {
    position: absolute;
    top: calc(var(--px) * 3);
    left: calc(var(--px) * 3);
    width: calc(var(--px) * 16);
    height: calc(var(--px) * 18);
    background: var(--wood-300);
    box-shadow:
      0 0 0 var(--px) var(--ink-0),
      inset 0 var(--px) 0 0 var(--wood-100),
      inset 0 calc(var(--px) * -3) 0 0 var(--wood-500);
  }
  .switch[aria-checked='true'] .switch__track {
    --ol-c: var(--green-500);
    background: var(--green-700);
  }
  .switch[aria-checked='true'] .switch__thumb {
    left: calc(var(--px) * 25);
    background: var(--bone-100);
  }
  .switch__text {
    min-width: 1.5rem;
    text-align: start;
  }

  /* With height to spare the form sits in the middle of the screen. */
  @media (min-width: 768px) and (min-height: 700px) {
    .prefs {
      margin-block: auto;
    }
  }
</style>
