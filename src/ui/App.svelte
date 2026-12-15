<script lang="ts">
  import { fade } from 'svelte/transition';
  import { RIVALS, type RivalProfile } from '../bot/bot';
  import { ALL_POWERS, type Card as CardT, type PowerId } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import { emptyHistory } from '../lib/storage';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';
  import PowerIcon from './PowerIcon.svelte';
  import Sprites from './Sprites.svelte';
  import Table from './Table.svelte';

  type Screen = 'home' | 'rivals' | 'prep' | 'table' | 'result' | 'powers' | 'options' | 'settings' | 'rules' | 'credits';
  let screen = $state<Screen>('home');
  let rival = $state.raw<RivalProfile>(RIVALS[0]);
  let detail = $state<PowerId | null>(null);
  let cleared = $state(false);
  const t = $derived(i18n.t);

  const go = (s: Screen) => {
    detail = null;
    cleared = false;
    screen = s;
  };

  function prepare(r: RivalProfile = rival) {
    rival = r;
    session.prepare(r, $state.snapshot(app.settings.options));
    go('prep');
  }
  function setOption<K extends 'powerUps' | 'refill'>(key: K, value: (typeof app.settings.options)[K]) {
    app.settings.options[key] = value;
    app.save();
    session.prepare(rival, $state.snapshot(app.settings.options));
  }
  function start() {
    go('table');
    session.begin();
  }
  function quit() {
    session.stop();
    go('home');
  }

  $effect(() => {
    if (session.result && screen === 'table') {
      const id = setTimeout(() => go('result'), 900);
      return () => clearTimeout(id);
    }
  });
  $effect(() => {
    document.documentElement.lang = i18n.lang;
  });

  const clock = (ms: number) => {
    const s = Math.round(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const stars = (n: number) => [0, 1, 2, 3, 4].map((i) => Math.max(0, Math.min(1, n - i)));
  const record = (id: string) => app.history.rivals[id] ?? { w: 0, l: 0 };

  const c = (id: number, v: number, s: CardT['s']): CardT => ({ id, v, s });
  const deco: { card: CardT; x: number; y: number; r: number }[] = [
    { card: c(1, 1, 'oro'), x: 14, y: 30, r: 28 },
    { card: c(2, 7, 'copa'), x: 12, y: 58, r: -8 },
    { card: c(3, 1, 'espada'), x: 25, y: 50, r: 44 },
    { card: c(4, 0, 'comodin'), x: 23, y: 78, r: 32 },
    { card: c(5, 9, 'basto'), x: 86, y: 30, r: -32 },
    { card: c(6, 3, 'espada'), x: 75, y: 54, r: 30 },
    { card: c(7, 12, 'copa'), x: 88, y: 56, r: -16 },
    { card: c(8, 6, 'oro'), x: 79, y: 78, r: 26 },
  ];
  const team = ['Pereiro Manuel', 'Oubiña Julian', 'Cabanillas Franco', 'Alvarez Lucas'];
</script>

<Sprites />

<main>
  <div class="bg"></div>
  {#if screen !== 'table'}
    <div class="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  {/if}

  {#key screen}
    <section class="screen {screen}" in:fade={{ duration: 160 }}>
      {#if screen === 'home'}
        <div class="deco" aria-hidden="true">
          {#each deco as d}
            <div class="decocard" style:left="{d.x}%" style:top="{d.y}%" style:rotate="{d.r}deg"><Card card={d.card} /></div>
          {/each}
        </div>
        <h1 class="logo display silver">Chin</h1>
        <p class="tagline display creamtext">Grand Hotel</p>
        <nav class="stack">
          <Btn onclick={() => go('rivals')}>{t.play}</Btn>
          <Btn onclick={() => go('powers')}>{t.powerUps}</Btn>
          <Btn onclick={() => go('options')}>{t.options}</Btn>
        </nav>
      {:else if screen === 'rivals'}
        <h1 class="title display silver">{t.rivals}</h1>
        <div class="list">
          {#each RIVALS as r}
            {@const rec = record(r.id)}
            <article class="panel rival">
              <div class="avatar display">{r.name[0]}</div>
              <div class="who">
                <h2 class="display creamtext">{r.name}</h2>
                <div class="stars" aria-label="{r.stars} / 5">
                  {#each stars(r.stars) as fill}
                    <svg viewBox="0 0 24 24"
                      ><defs><clipPath id="half"><rect width="12" height="24" /></clipPath></defs><path
                        d="M12 2l3 7 7.5.6-5.7 4.9 1.8 7.3L12 17.8 5.4 21.8l1.8-7.3L1.5 9.6 9 9z"
                        fill={fill === 1 ? '#f3d88c' : 'none'}
                        stroke="#f3d88c"
                        stroke-width="1.4"
                      />{#if fill > 0 && fill < 1}<path
                          d="M12 2l3 7 7.5.6-5.7 4.9 1.8 7.3L12 17.8 5.4 21.8l1.8-7.3L1.5 9.6 9 9z"
                          fill="#f3d88c"
                          clip-path="url(#half)"
                        />{/if}</svg
                    >
                  {/each}
                  <span class="rec">{t.record(rec.w, rec.l)}</span>
                </div>
              </div>
              <Btn small onclick={() => prepare(r)}>{t.challenge}</Btn>
            </article>
          {/each}
        </div>
        <Btn onclick={() => go('home')}>{t.back}</Btn>
      {:else if screen === 'prep'}
        <h1 class="title display silver">{t.prep}</h1>
        <div class="panel prepbox">
          <p class="versus"><span class="display creamtext">{app.name}</span> {t.vs} <span class="display creamtext">{rival.name}</span></p>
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
          <Btn onclick={() => go('rivals')}>{t.back}</Btn>
          <Btn onclick={start}>{t.start}</Btn>
        </div>
      {:else if screen === 'table'}
        <Table onquit={quit} />
      {:else if screen === 'result' && session.result}
        {@const r = session.result}
        <h1 class="title huge display" class:silver={r.won} class:lost={!r.won}>{r.won ? t.victory : t.defeat}</h1>
        <div class="panel stats">
          <p class="versus"><span class="display creamtext">{app.name}</span> {t.vs} <span class="display creamtext">{rival.name}</span></p>
          <dl>
            <dt>{t.time}</dt>
            <dd class="display">{clock(r.ms)}</dd>
            <dt>{t.cardsPlayed}</dt>
            <dd class="display">{r.cards}</dd>
            <dt>{t.chins}</dt>
            <dd class="display">{r.chinOk}</dd>
            {#if session.view?.options.powerUps}
              <dt>{t.powersUsed}</dt>
              <dd class="display">{r.powers}</dd>
            {/if}
          </dl>
        </div>
        <div class="row">
          <Btn onclick={() => go('home')}>{t.home}</Btn>
          <Btn onclick={() => prepare()}>{t.rematch}</Btn>
        </div>
      {:else if screen === 'powers'}
        <h1 class="title display silver">{detail ? i18n.power(detail).name : t.powerUps}</h1>
        {#if detail}
          <div class="panel detail">
            <div class="ic big"><PowerIcon id={detail} /></div>
            <div>
              <h2 class="display creamtext">{i18n.power(detail).short}</h2>
              <p>{i18n.power(detail).long}</p>
            </div>
          </div>
          <Btn onclick={() => (detail = null)}>{t.back}</Btn>
        {:else}
          <div class="grid">
            {#each ALL_POWERS as id}
              <button class="panel tile" onclick={() => (detail = id)}>
                <div class="ic"><PowerIcon {id} /></div>
                <span class="display">{i18n.power(id).name}</span>
              </button>
            {/each}
          </div>
          <Btn onclick={() => go('home')}>{t.back}</Btn>
        {/if}
      {:else if screen === 'options'}
        <div class="panel menu">
          <h1 class="display creamtext">{t.options}</h1>
          <Btn onclick={() => go('settings')}>{t.settings}</Btn>
          <Btn onclick={() => go('rules')}>{t.rules}</Btn>
          <Btn onclick={() => go('credits')}>{t.credits}</Btn>
          <span class="gap"></span>
          <Btn onclick={() => go('home')}>{t.back}</Btn>
        </div>
      {:else if screen === 'settings'}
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
          <label class="field">
            <span class="display">{t.yourName}</span>
            <input type="text" maxlength="16" placeholder={t.guest} bind:value={app.settings.name} onchange={() => app.save()} />
          </label>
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
        <Btn onclick={() => go('options')}>{t.back}</Btn>
      {:else if screen === 'rules'}
        <h1 class="title display silver">{t.rules}</h1>
        <div class="panel rulesbox">
          {#each t.rulesBody as [head, lines]}
            <h2>{head}</h2>
            <ul>
              {#each lines as line}<li>{line}</li>{/each}
            </ul>
          {/each}
        </div>
        <Btn onclick={() => go('options')}>{t.back}</Btn>
      {:else if screen === 'credits'}
        <h1 class="title display silver">{t.credits}</h1>
        <div class="panel creditsbox">
          <h2 class="display creamtext">{t.devDesign}</h2>
          {#each team as person}<p>{person}</p>{/each}
        </div>
        <Btn onclick={() => go('options')}>{t.back}</Btn>
      {/if}
    </section>
  {/key}
</main>

<style>
  main {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
  }
  .bg {
    position: absolute;
    inset: 0;
    background:
      repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.018) 0 2px, transparent 2px calc(var(--u) * 7)),
      repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.018) 0 2px, transparent 2px calc(var(--u) * 7)),
      radial-gradient(ellipse at 50% 45%, #1e4b47 0%, #143330 45%, #0c211f 100%);
  }
  .frame {
    position: absolute;
    inset: calc(var(--u) * 3);
    border: calc(var(--u) * 0.18) solid var(--gold-dim);
    outline: calc(var(--u) * 0.12) solid rgba(243, 216, 140, 0.5);
    outline-offset: calc(var(--u) * -1.6);
    pointer-events: none;
  }
  .frame i {
    position: absolute;
    width: calc(var(--u) * 1.8);
    height: calc(var(--u) * 1.8);
    background: var(--gold);
    border: calc(var(--u) * 0.3) solid #3a321f;
  }
  .frame i:nth-child(1) {
    left: calc(var(--u) * -0.9);
    top: calc(var(--u) * -0.9);
  }
  .frame i:nth-child(2) {
    right: calc(var(--u) * -0.9);
    top: calc(var(--u) * -0.9);
  }
  .frame i:nth-child(3) {
    left: calc(var(--u) * -0.9);
    bottom: calc(var(--u) * -0.9);
  }
  .frame i:nth-child(4) {
    right: calc(var(--u) * -0.9);
    bottom: calc(var(--u) * -0.9);
  }

  .screen {
    position: relative;
    width: 100vw;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(var(--u) * 3);
    padding: calc(var(--u) * 7);
  }
  .screen.table {
    padding: 0;
  }
  h1,
  h2,
  p {
    margin: 0;
    font-weight: 400;
  }
  .title {
    font-size: calc(var(--u) * 7);
    text-transform: none;
    text-align: center;
  }
  .title.huge {
    font-size: calc(var(--u) * 11);
  }
  .title.lost {
    color: #c9667a;
  }
  .row {
    display: flex;
    gap: calc(var(--u) * 4);
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 2.2);
    z-index: 1;
  }

  /* Inicio */
  .logo {
    font-size: calc(var(--u) * 24);
    line-height: 0.95;
    letter-spacing: 0.22em;
    margin-right: -0.22em;
    z-index: 1;
  }
  .tagline {
    font-size: calc(var(--u) * 3.6);
    letter-spacing: 0.75em;
    margin: 0 -0.75em calc(var(--u) * 3) 0;
    z-index: 1;
  }
  .deco {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .decocard {
    position: absolute;
    width: calc(var(--u) * 17);
    height: calc(var(--u) * 23.6);
    translate: -50% -50%;
  }

  /* Rivales */
  .list {
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 2);
  }
  .rival {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 3);
    width: calc(var(--u) * min(78, var(--sw) - 10));
    padding: calc(var(--u) * 2.4) calc(var(--u) * 3.5);
  }
  .avatar {
    width: calc(var(--u) * 7);
    height: calc(var(--u) * 7);
    border-radius: 50%;
    background: linear-gradient(160deg, #f3d88c, #a98f4e);
    color: #2d2a23;
    display: grid;
    place-items: center;
    font-size: calc(var(--u) * 4);
    flex: none;
  }
  .who {
    flex: 1;
    min-width: 0;
  }
  .who h2 {
    font-size: calc(var(--u) * 3);
  }
  .stars {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 0.4);
    margin-top: calc(var(--u) * 0.6);
  }
  .stars svg {
    width: calc(var(--u) * 3);
    height: calc(var(--u) * 3);
    flex: none;
  }
  .rec {
    margin-left: calc(var(--u) * 2);
    color: var(--gold);
    font-size: calc(var(--u) * 2);
    white-space: nowrap;
  }

  /* Preparación y ajustes */
  .prepbox {
    width: calc(var(--u) * min(96, var(--sw) - 10));
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.8);
    padding: calc(var(--u) * 3.5) calc(var(--u) * 5);
  }
  .versus {
    text-align: center;
    font-size: calc(var(--u) * 2.4);
  }
  .versus .display {
    font-size: calc(var(--u) * 2.8);
  }
  .field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: calc(var(--u) * 3);
    color: var(--gold);
    font-size: calc(var(--u) * 2.2);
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
  .hint {
    font-size: calc(var(--u) * 1.9);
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
    font-size: calc(var(--u) * 1.6);
  }
  .dealtcard strong {
    font-weight: 400;
    color: var(--gold);
    font-size: calc(var(--u) * 1.7);
  }
  .ic {
    width: calc(var(--u) * 8);
    height: calc(var(--u) * 8);
    flex: none;
  }
  .ic.big {
    width: calc(var(--u) * 22);
    height: calc(var(--u) * 22);
  }

  /* Resultado */
  .stats {
    width: calc(var(--u) * min(70, var(--sw) - 10));
    padding: calc(var(--u) * 4) calc(var(--u) * 6);
  }
  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: calc(var(--u) * 1.4) calc(var(--u) * 4);
    margin: calc(var(--u) * 3) 0 0;
    font-size: calc(var(--u) * 2.6);
  }
  dd {
    margin: 0;
    color: var(--gold);
    text-align: right;
  }

  /* Power ups */
  .grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: calc(var(--u) * 2.4);
  }
  .tile {
    width: calc(var(--u) * 24);
    height: calc(var(--u) * 21);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(var(--u) * 1.4);
    padding: calc(var(--u) * 2);
    font-size: calc(var(--u) * 1.7);
    color: var(--cream);
    transition: transform 0.12s;
  }
  @media (hover: hover) {
    .tile:hover {
      transform: translateY(calc(var(--u) * -0.8));
    }
  }
  .detail {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 5);
    width: calc(var(--u) * min(110, var(--sw) - 10));
    padding: calc(var(--u) * 5);
  }
  .detail h2 {
    font-size: calc(var(--u) * 2.6);
    margin-bottom: calc(var(--u) * 2);
  }
  .detail p {
    line-height: 1.5;
  }

  /* Opciones, reglas, créditos */
  .menu {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 2);
    padding: calc(var(--u) * 5) calc(var(--u) * 9);
  }
  .menu h1 {
    font-size: calc(var(--u) * 4);
    margin-bottom: calc(var(--u) * 2);
  }
  .gap {
    height: calc(var(--u) * 2);
  }
  .rulesbox {
    width: calc(var(--u) * min(130, var(--sw) - 10));
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: calc(var(--u) * 3.5) calc(var(--u) * 5);
    line-height: 1.45;
    font-size: calc(var(--u) * 2.2);
  }
  .rulesbox h2 {
    color: #e9e3a8;
    font-size: 1.1em;
    margin-top: 0.7em;
  }
  .rulesbox h2:first-child {
    margin-top: 0;
  }
  .rulesbox ul {
    margin: 0.2em 0 0;
    padding-left: 1.3em;
  }
  .creditsbox {
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.4);
    padding: calc(var(--u) * 5) calc(var(--u) * 12);
  }
  .creditsbox h2 {
    font-size: calc(var(--u) * 2.6);
    margin-bottom: calc(var(--u) * 1.5);
  }

  @media (orientation: portrait) {
    .title {
      font-size: calc(var(--u) * 9);
    }
    .title.huge {
      font-size: calc(var(--u) * 12);
    }
    .row {
      flex-direction: column-reverse;
      gap: calc(var(--u) * 2.5);
    }
    .logo {
      font-size: calc(var(--u) * 20);
    }
    .tagline {
      font-size: calc(var(--u) * 3.4);
      margin-bottom: calc(var(--u) * 8);
    }
    .decocard {
      width: calc(var(--u) * 20);
      height: calc(var(--u) * 27.8);
    }
    .decocard:nth-child(-n + 4) {
      top: 14% !important;
    }
    .decocard:nth-child(n + 5) {
      top: 88% !important;
    }
    .decocard:nth-child(4n + 1) {
      left: 14% !important;
    }
    .decocard:nth-child(4n + 2) {
      left: 38% !important;
    }
    .decocard:nth-child(4n + 3) {
      left: 62% !important;
    }
    .decocard:nth-child(4n + 4) {
      left: 86% !important;
    }
    .rival {
      flex-wrap: wrap;
      justify-content: center;
      gap: calc(var(--u) * 2.5);
    }
    .avatar {
      width: calc(var(--u) * 11);
      height: calc(var(--u) * 11);
      font-size: calc(var(--u) * 6);
    }
    .who {
      flex: 1 1 60%;
    }
    .who h2 {
      font-size: calc(var(--u) * 3.8);
    }
    .stars svg {
      width: calc(var(--u) * 4.4);
      height: calc(var(--u) * 4.4);
    }
    .rec,
    .field,
    .hint {
      font-size: calc(var(--u) * 3.2);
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
      font-size: calc(var(--u) * 2.5);
    }
    .ic {
      width: calc(var(--u) * 13);
      height: calc(var(--u) * 13);
    }
    dl {
      font-size: calc(var(--u) * 3.8);
    }
    .grid {
      grid-template-columns: repeat(2, 1fr);
    }
    .tile {
      width: calc(var(--u) * 36);
      height: calc(var(--u) * 25);
      font-size: calc(var(--u) * 2.6);
    }
    .detail {
      flex-direction: column;
      text-align: center;
    }
    .detail h2 {
      font-size: calc(var(--u) * 4);
    }
    .menu {
      padding: calc(var(--u) * 6) calc(var(--u) * 8);
      gap: calc(var(--u) * 3);
    }
    .menu h1 {
      font-size: calc(var(--u) * 6);
    }
    .rulesbox {
      font-size: calc(var(--u) * 3.3);
      padding: calc(var(--u) * 4);
    }
    .creditsbox {
      padding: calc(var(--u) * 6) calc(var(--u) * 8);
    }
    .creditsbox h2 {
      font-size: calc(var(--u) * 4);
    }
  }
</style>
