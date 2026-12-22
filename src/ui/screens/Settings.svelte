<!--
  Settings (design/pixel/settings.html): volume, language, text size, not relying on colour (with a before and
  after) and clearing the history, on one wood panel over the counter. Every change applies and is saved at once.
  The form is longer than the canvas, so it scrolls inside the scene's body (LongScene).

  Props
    onback  go back to Options.

  Not built, on purpose (design/pixel/DESIGN.md section 8, item 3, waits for the owner): "Movimiento", "Silenciar"
  and the dialog that confirms Borrar Historial. The history is cleared on the first press, as it always was.
-->
<script lang="ts">
  import cortado from '../../assets/pixel/scenery/props/cortado.svg';
  import mani from '../../assets/pixel/scenery/props/mani.svg';
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { emptyHistory } from '../../lib/storage';
  import Btn from '../Btn.svelte';
  import Card from '../Card.svelte';
  import PowerIcon from '../PowerIcon.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Panel from '../atoms/Panel.svelte';
  import Seg from '../atoms/Seg.svelte';
  import LongScene from '../scene/LongScene.svelte';
  import Group from './options/Group.svelte';
  import Wall, { WALL } from './options/Wall.svelte';
  import { DOWN } from './options/glyphs';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);

  /** Copy this screen needs and the dictionary does not have yet (see the T5 report). */
  const MISSING = {
    es: {
      volume: 'Volumen',
      textSize: 'Tamaño del texto',
      textSizeHint: 'Grande agranda los textos y los botones. Las cartas no cambian de tamaño.',
      demoIntro: 'Así se ve:',
      demoNow: 'Ahora',
      demoOn: 'Con la opción',
      demoCardNow: 'Siete de oro, jugable, con marco dorado',
      demoCardOn: 'Siete de oro, jugable, con flecha y marco doble',
      history: 'Historial',
      resetHistory: 'Borrar Historial',
      resetHint: 'Borra tus Partidas, Chines y power ups. Tu Avatar y tus Ajustes se quedan.',
      autosave: 'Los cambios se guardan solos.',
    },
    en: {
      volume: 'Volume',
      textSize: 'Text size',
      textSizeHint: 'Large makes the text and the buttons bigger. The cards keep their size.',
      demoIntro: 'This is how it looks:',
      demoNow: 'Now',
      demoOn: 'With the option',
      demoCardNow: 'Seven of oros, playable, with a gold frame',
      demoCardOn: 'Seven of oros, playable, with an arrow and a double frame',
      history: 'History',
      resetHistory: 'Clear History',
      resetHint: 'Clears your games, Chins and power ups. Your Avatar and your Settings stay.',
      autosave: 'Changes are saved on their own.',
    },
  };
  const extra = $derived(MISSING[i18n.lang]);

  const look = $derived(app.settings.look);
  /** The saved size has three steps; the screen offers Normal and Grande, and anything above Normal is Grande. */
  const grande = $derived(look.text > 0);
  let cleared = $state(false);

  const id = $props.id();
  /** The card of the before and after. */
  const SEVEN = { id: -1, v: 7, s: 'oro' } as const;

  function setLang(lang: 'es' | 'en') {
    app.settings.lang = lang;
    app.save();
  }
  function setGrande(on: boolean) {
    app.settings.look.text = on ? 1 : 0;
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

<LongScene room={WALL.room} roomWide={WALL.roomWide} label={t.settings}>
  {#snippet wall()}
    <Wall title={t.settings} />
  {/snippet}

  <Panel class="sets">
    <div class="sets__col">
      <Group label={extra.volume} id="{id}-vol" value="{Math.round(app.settings.volume * 100)} %">
        <input
          class="slider"
          type="range"
          min="0"
          max="1"
          step="0.05"
          aria-labelledby="{id}-vol"
          style:--v={app.settings.volume}
          bind:value={app.settings.volume}
          onchange={() => app.save()}
        />
      </Group>
      <Group label={t.language} id="{id}-lang">
        <Seg
          full
          labelledby="{id}-lang"
          options={[
            { value: 'es', label: 'Español' },
            { value: 'en', label: 'English' },
          ]}
          value={app.settings.lang}
          onchange={setLang}
        />
      </Group>
      <Group label={extra.textSize} id="{id}-size" hint={extra.textSizeHint}>
        <Seg
          full
          labelledby="{id}-size"
          options={[
            { value: false, label: t.sizes[0] },
            { value: true, label: t.sizes[1] },
          ]}
          value={grande}
          onchange={setGrande}
        />
      </Group>
    </div>
    <div class="sets__col">
      <Group label={t.noColor} id="{id}-col">
        <button
          class="switch"
          type="button"
          role="switch"
          aria-checked={look.noColor}
          aria-labelledby="{id}-col"
          aria-describedby="{id}-col-hint"
          onclick={toggleNoColor}
        >
          <span class="switch__track"><span class="switch__thumb"></span></span>
          <span class="switch__text">{look.noColor ? t.on : t.off}</span>
        </button>
        <p class="sets__hint" id="{id}-col-hint">{t.noColorHint} {extra.demoIntro}</p>
        <div class="demo ts-keep">
          <figure class="demo__cell">
            <figcaption>{extra.demoNow}</figcaption>
            <div class="demo__row">
              <span class="demo__card" role="img" aria-label={extra.demoCardNow}><Card card={SEVEN} /></span>
              <span class="demo__pu"><PowerIcon id="estocada" size="sm" /></span>
            </div>
          </figure>
          <figure class="demo__cell demo__cell--on">
            <figcaption>{extra.demoOn}</figcaption>
            <div class="demo__row">
              <span class="demo__card" role="img" aria-label={extra.demoCardOn}>
                <Card card={SEVEN} />
                <svg class="demo__mark" viewBox={DOWN.box} shape-rendering="crispEdges" aria-hidden="true">{@html DOWN.body}</svg>
              </span>
              <span class="demo__pu"><PowerIcon id="estocada" size="sm" /><span>{t.kinds.ataque}</span></span>
            </div>
          </figure>
        </div>
      </Group>
      <Group
        label={extra.history}
        id="{id}-his"
        hint={cleared ? t.resetDone : extra.resetHint}
        hintId="{id}-his-hint"
        live
      >
        <div class="sets__danger" role="group" aria-labelledby="{id}-his" aria-describedby="{id}-his-hint">
          <Btn variant="danger" block disabled={cleared} onclick={clearHistory}>
            <Icon name="i-warn" />{extra.resetHistory}
          </Btn>
        </div>
      </Group>
    </div>
  </Panel>

  <p class="sets__auto t-body">{extra.autosave}</p>
  <div class="sets__foot">
    <img class="prop sets__prop sets__prop--l" src={cortado} alt="" />
    <Btn onclick={onback}>{t.back}</Btn>
    <img class="prop sets__prop sets__prop--r" src={mani} alt="" />
  </div>
</LongScene>

<style>
  /* Sizes are art pixels; the panel is as wide as the body in portrait and 640 ap, in two columns, in landscape. */
  :global(.sets) {
    flex: none;
    display: grid;
    gap: 0;
    margin: 0;
    padding: var(--s-16);
  }
  .sets__col {
    display: grid;
    align-content: start;
    min-width: 0;
    padding-block: var(--s-12);
    /* the rule between the two columns when they are stacked, the same one the groups draw between themselves */
    background: linear-gradient(180deg, var(--wood-900) 0 var(--px), var(--wood-500) 0 calc(var(--px) * 2), transparent 0) 0 0 / 100%
      calc(var(--px) * 2) no-repeat;
  }
  .sets__col:first-child {
    background: none;
    padding-top: 0;
  }
  .sets__col:last-child {
    padding-bottom: 0;
  }
  .sets__hint {
    margin: var(--s-6) 0 0;
    max-width: 46ch;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-200);
  }
  .sets__danger :global(.btn) {
    padding-inline: var(--s-16);
  }

  /* Volume: a sunk track that fills with gold in 18 ap blocks, and a wood thumb. `--v` is the value, 0 to 1. */
  .slider {
    -webkit-appearance: none;
    appearance: none;
    display: block;
    box-sizing: border-box;
    width: 100%;
    height: var(--h-ctl);
    margin: 0;
    padding: 0;
    background: transparent;
    cursor: pointer;
  }
  .slider::-webkit-slider-runnable-track {
    height: calc(var(--px) * 16);
    background:
      repeating-linear-gradient(90deg, transparent 0 calc(var(--px) * 17), rgba(26, 16, 12, 0.75) 0 calc(var(--px) * 18)),
      linear-gradient(90deg, var(--gold-500) 0 calc(var(--px) * 5 + (100% - var(--px) * 10) * var(--v)), transparent 0),
      var(--ink-0);
    box-shadow:
      0 calc(var(--px) * -1) 0 0 var(--wood-300),
      0 var(--px) 0 0 var(--wood-300),
      calc(var(--px) * -1) 0 0 0 var(--wood-300),
      var(--px) 0 0 0 var(--wood-300),
      inset 0 calc(var(--px) * 3) 0 0 rgba(0, 0, 0, 0.55);
  }
  .slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: calc(var(--px) * 10);
    height: calc(var(--px) * 32);
    margin-top: calc(var(--px) * -8);
    border: 0;
    border-radius: 0;
    background: var(--wood-300);
    box-shadow:
      0 0 0 var(--px) var(--ink-0),
      inset 0 var(--px) 0 0 var(--wood-100),
      inset var(--px) 0 0 0 var(--wood-100),
      inset 0 calc(var(--px) * -3) 0 0 var(--wood-500),
      inset calc(var(--px) * -1) 0 0 0 var(--wood-500),
      0 calc(var(--px) * 3) 0 0 var(--c-shadow);
  }
  .slider::-moz-range-track {
    height: calc(var(--px) * 16);
    background: var(--ink-0);
    box-shadow: 0 0 0 var(--px) var(--wood-300);
  }
  .slider::-moz-range-progress {
    height: calc(var(--px) * 16);
    background: var(--gold-500);
  }
  .slider::-moz-range-thumb {
    box-sizing: border-box;
    width: calc(var(--px) * 10);
    height: calc(var(--px) * 32);
    border: var(--px) solid var(--ink-0);
    border-radius: 0;
    background: var(--wood-300);
  }
  .slider:focus-visible {
    outline: none;
  }
  .slider:focus-visible::-webkit-slider-thumb {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 3);
  }
  .slider:focus-visible::-moz-range-thumb {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 3);
  }

  /* Switch: the thumb moves and the word changes (Sí / No), so the state is never the colour alone. */
  .switch {
    display: flex;
    align-items: center;
    gap: var(--s-12);
    min-height: var(--h-ctl);
    color: var(--bone-100);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    text-align: start;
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
      inset 0 calc(var(--px) * 3) 0 0 #000;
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
    min-width: calc(var(--px) * 24);
  }

  /* Before and after: a playable card and an attack power up, as they are and with the option on. The cells
     keep the Normal text size: two of them share the width of a phone. */
  .demo {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--s-12);
    margin-top: var(--s-12);
  }
  .demo__cell {
    --ol-c: var(--ink-0);
    margin: 0;
    padding: var(--s-8);
    background: var(--wall-900);
    box-shadow: var(--pix-outline);
  }
  .demo__cell figcaption {
    margin: 0 0 var(--s-6);
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-100);
  }
  .demo__row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--s-8);
  }
  .demo__card {
    position: relative;
    flex: none;
    width: var(--card-w);
    height: var(--card-h);
    margin-top: calc(var(--px) * 12);
  }
  .demo__card::before {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: 0 0 0 calc(var(--px) * 2) var(--gold-500);
    pointer-events: none;
  }
  .demo__cell--on .demo__card::before {
    box-shadow:
      0 0 0 calc(var(--px) * 2) var(--ink-0),
      0 0 0 calc(var(--px) * 6) var(--gold-500),
      0 0 0 calc(var(--px) * 7) var(--ink-0);
  }
  .demo__mark {
    position: absolute;
    left: calc(50% - var(--px) * 5);
    top: calc(var(--px) * -17);
    width: calc(var(--px) * 11);
    height: calc(var(--px) * 6);
    color: var(--gold-500);
  }
  .demo__pu {
    display: grid;
    justify-items: center;
    gap: var(--s-8);
    padding: var(--s-6) var(--s-6) var(--s-4) 0;
    text-align: center;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-100);
  }

  .sets__auto {
    flex: none;
    max-width: none;
    margin: 0;
    text-align: center;
    color: var(--c-text);
  }
  .sets__foot {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--s-32);
    padding-bottom: var(--s-8);
  }
  .sets__foot :global(.btn) {
    width: calc(var(--px) * 160);
    padding-inline: var(--s-16);
  }
  .sets__prop {
    position: relative;
    width: calc(var(--px) * 28);
    height: auto;
  }

  @media (orientation: landscape) {
    :global(.sets) {
      box-sizing: border-box;
      width: calc(var(--px) * 640);
      max-width: 100%;
      margin-inline: auto;
      grid-template-columns: 1fr 1fr;
      column-gap: var(--s-24);
    }
    .sets__col,
    .sets__col:first-child,
    .sets__col:last-child {
      background: none;
      padding-block: 0;
    }
    .sets__foot {
      gap: var(--s-64);
    }
  }
</style>
