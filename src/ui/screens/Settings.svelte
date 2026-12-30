<!--
  Settings: volume, how loud the murmur of the bar is, language and clearing the history, as compact rows (label at the start, control at the end) on
  two panels, under the title on the row of the back button. On a phone lying down the two panels stand side by
  side, so all of it fits without scrolling. Every change applies and is saved at once.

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

  const percent = (v: number) => `${Math.round(v * 100)} %`;
  let cleared = $state(false);

  const id = $props.id();

  function setLang(lang: 'es' | 'en') {
    app.settings.lang = lang;
    app.save();
  }
  function clearHistory() {
    app.history = emptyHistory();
    app.saveHistory();
    cleared = true;
  }
</script>

{#snippet volume(key: 'volume' | 'ambience')}
  <div class="prefs__row">
    <span class="prefs__label" id="{id}-{key}">{p[key]}</span>
    <div class="prefs__volume">
      <Range
        labelledby="{id}-{key}"
        valuetext={percent(app.settings[key])}
        bind:value={app.settings[key]}
        onchange={() => app.save()}
      />
      <span class="prefs__value" aria-hidden="true">{percent(app.settings[key])}</span>
    </div>
  </div>
{/snippet}

<Shell label={t.settings} title={t.settings} width="wide" {onback}>
  <div class="prefs">
    <Panel class="prefs__group">
      {@render volume('volume')}
      {@render volume('ambience')}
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
  /* In the middle of the height that is left. */
  .prefs {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    width: 100%;
    max-width: var(--content-narrow);
    margin: auto;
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
  .prefs__hint {
    margin: 0;
    font: 400 var(--fs-small) / var(--lh-small) var(--font-text);
    color: var(--c-text);
    text-wrap: pretty;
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

  /* A tablet or a computer: wider panels, taller rows and larger type. */
  @media (min-height: 561px) {
    .prefs {
      --h-ctl: 72px;
      --fs-h2: 2rem;
      --fs-small: 1.375rem;
      max-width: 52rem;
      gap: var(--s-24);
    }
    .prefs :global(.prefs__group) {
      gap: var(--s-24);
      padding: var(--s-24) var(--s-32);
    }
    .prefs__row {
      min-height: 80px;
    }
    .prefs__volume {
      --px: 2px;
    }
    .prefs__value {
      min-width: 5rem;
    }
  }

  /* A phone lying down: the panels side by side, as tall as each other and down to the bottom. */
  @media (max-height: 560px) {
    .prefs {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: 1fr auto;
      gap: var(--s-8) var(--s-12);
      max-width: 60rem;
      margin-block: 0;
    }
    .prefs :global(.prefs__group) {
      justify-content: space-evenly;
      gap: var(--s-8);
    }
    .prefs__auto {
      grid-column: 1 / -1;
    }
  }
  /* The bigger phones: taller rows and larger type. */
  @media (min-width: 740px) and (min-height: 350px) and (max-height: 560px) {
    .prefs {
      --h-ctl: 60px;
      --fs-h2: 1.75rem;
      --fs-small: 1.25rem;
    }
    .prefs :global(.prefs__group) {
      padding: var(--s-16) var(--s-24);
    }
  }
</style>
