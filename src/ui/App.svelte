<script lang="ts">
  import { fade } from 'svelte/transition';
  import { RIVALS, type RivalProfile } from '../bot/bot';
  import { cardCount } from '../engine/rules';
  import { ALL_POWERS, MAX_DECKS, type Card as CardT, type PowerId } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import { emptyHistory } from '../lib/storage';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';
  import Avatar from './Avatar.svelte';
  import PowerIcon from './PowerIcon.svelte';
  import Sprites from './Sprites.svelte';
  import Table from './Table.svelte';
  import { tilt } from './juice';

  type Screen = 'home' | 'rivals' | 'prep' | 'table' | 'result' | 'powers' | 'options' | 'settings' | 'rules';
  let screen = $state<Screen>('home');
  const DECKS = Array.from({ length: MAX_DECKS }, (_, i) => i + 1);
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
  function setOption<K extends 'powerUps' | 'refill' | 'decks'>(key: K, value: (typeof app.settings.options)[K]) {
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
  /** El abanico de la portada: una mano abierta, con el número bien a la vista. */
  const fan: CardT[] = [c(1, 1, 'oro'), c(2, 7, 'copa'), c(3, 12, 'espada'), c(4, 0, 'comodin'), c(5, 9, 'basto')];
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
        <div class="hero">
          <h1 class="logo display" aria-label="Chin">
            {#each 'CHIN' as letter, i}<span class="silver" style:--i={i} aria-hidden="true">{letter}</span>{/each}
          </h1>
          <p class="tagline display creamtext">Grand Hotel</p>
        </div>
        <div class="fan" aria-hidden="true">
          {#each fan as card, i}
            <div class="fancard" style:--a="{(i - 2) * 12}deg" style:--i={i} use:tilt>
              <div class="fanface"><Card {card} /></div>
            </div>
          {/each}
        </div>
        <nav class="stack">
          <Btn onclick={() => go('rivals')}>{t.play}</Btn>
          <Btn onclick={() => go('powers')}>{t.powerUps}</Btn>
          <Btn onclick={() => go('options')}>{t.options}</Btn>
        </nav>
      {:else if screen === 'rivals'}
        <h1 class="title display silver">{t.rivals}</h1>
        <div class="list" class:many={RIVALS.length > 3}>
          {#each RIVALS as r}
            {@const rec = record(r.id)}
            <article class="panel rival">
              <div class="portrait"><Avatar recipe={r.avatar} /></div>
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
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <div class="rulescroll" tabindex="0">
            {#each t.rulesBody as [head, lines]}
              <h2>{head}</h2>
              <ul>
                {#each lines as line}<li>{line}</li>{/each}
              </ul>
            {/each}
          </div>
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

  /* Inicio: en escritorio, título y menú a la izquierda y el abanico a la derecha. */
  .screen.home {
    display: grid;
    grid-template-columns: auto auto;
    grid-template-areas: 'hero fan' 'menu fan';
    align-content: center;
    justify-content: center;
    column-gap: calc(var(--u) * 9);
    row-gap: calc(var(--u) * 5);
  }
  .hero {
    grid-area: hero;
    align-self: end;
    text-align: center;
  }
  .screen.home .stack {
    grid-area: menu;
    align-self: start;
    align-items: center;
  }
  .logo {
    font-size: calc(var(--u) * 21);
    line-height: 0.95;
    letter-spacing: 0.2em;
    margin-right: -0.2em;
    white-space: nowrap;
  }
  .logo span {
    display: inline-block;
    animation: drop 0.6s var(--spring) calc(var(--i) * 70ms) backwards;
  }
  @keyframes drop {
    from {
      opacity: 0;
      translate: 0 calc(var(--u) * -6);
      scale: 1.3;
    }
  }
  .tagline {
    font-size: calc(var(--u) * 3.3);
    letter-spacing: 0.75em;
    margin: calc(var(--u) * 1.5) -0.75em 0 0;
    animation: rise 0.5s 0.35s backwards;
  }
  .fan {
    --cw: calc(var(--u) * 17);
    --ch: calc(var(--cw) * 250 / 180);
    grid-area: fan;
    align-self: center;
    position: relative;
    width: calc(var(--cw) * 3.9);
    height: calc(var(--ch) * 1.45);
  }
  .fancard {
    position: absolute;
    left: calc(50% - var(--cw) / 2);
    bottom: calc(var(--ch) * 0.12);
    width: var(--cw);
    height: var(--ch);
    transform-origin: 50% 300%;
    rotate: var(--a);
    animation: open 0.8s cubic-bezier(0.2, 1.2, 0.4, 1) calc(0.15s + var(--i) * 50ms) backwards;
    transition: transform 0.22s var(--spring);
  }
  @keyframes open {
    from {
      rotate: 0deg;
      opacity: 0;
      translate: 0 calc(var(--u) * 6);
    }
  }
  .fanface {
    width: 100%;
    height: 100%;
    border-radius: calc(var(--cw) * 0.061);
    box-shadow: calc(var(--u) * -0.6) calc(var(--u) * 0.8) calc(var(--u) * 1.6) rgba(0, 0, 0, 0.5);
    transform: perspective(calc(var(--cw) * 5)) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
    transition: transform 0.16s ease-out;
    animation: sway 5s ease-in-out calc(var(--i) * -0.8s) infinite;
  }
  @keyframes sway {
    0%,
    100% {
      translate: 0 calc(var(--u) * 0.3);
    }
    50% {
      translate: 0 calc(var(--u) * -0.5);
    }
  }
  @media (hover: hover) and (pointer: fine) {
    .fancard:hover {
      transform: translateY(calc(var(--u) * -3)) scale(1.06);
      z-index: 2;
    }
  }

  /* Cada pantalla entra de a poco: sus bloques suben uno detrás del otro. */
  .screen:not(.home, .table) > :global(*) {
    animation: rise 0.42s var(--spring) backwards;
  }
  .screen > :global(:nth-child(2)),
  .stack > :global(:nth-child(2)) {
    animation-delay: 70ms;
  }
  .screen > :global(:nth-child(3)),
  .stack > :global(:nth-child(3)) {
    animation-delay: 140ms;
  }
  .screen > :global(:nth-child(4)) {
    animation-delay: 210ms;
  }
  .stack > :global(*),
  .list > :global(*),
  .grid > :global(*) {
    animation: rise 0.42s var(--spring) backwards;
  }
  .screen.home .stack > :global(*) {
    animation-delay: calc(0.4s + var(--n, 0) * 1ms);
  }
  .screen.home .stack > :global(:nth-child(2)) {
    animation-delay: 0.47s;
  }
  .screen.home .stack > :global(:nth-child(3)) {
    animation-delay: 0.54s;
  }
  .list > :global(:nth-child(2)),
  .grid > :global(:nth-child(2)) {
    animation-delay: 60ms;
  }
  .list > :global(:nth-child(3)),
  .grid > :global(:nth-child(3)) {
    animation-delay: 120ms;
  }
  .grid > :global(:nth-child(n + 4)) {
    animation-delay: 180ms;
  }
  .grid > :global(:nth-child(n + 6)) {
    animation-delay: 240ms;
  }
  @keyframes rise {
    from {
      opacity: 0;
      translate: 0 calc(var(--u) * 3);
    }
  }

  /* Rivales */
  .list {
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 2);
  }
  /* Con más de tres rivales la lista no entra: se parte en dos columnas y, si aun así sobra, se desplaza. */
  .list.many {
    display: grid;
    grid-template-columns: 1fr 1fr;
    max-height: calc(var(--u) * 54);
    overflow-y: auto;
    padding: calc(var(--u) * 1) calc(var(--u) * 2);
    scrollbar-color: var(--gold-dim) transparent;
  }
  .list.many .rival {
    width: calc(var(--u) * 66);
    gap: calc(var(--u) * 2);
    padding: calc(var(--u) * 2) calc(var(--u) * 2.5);
  }
  .list.many .stars {
    flex-wrap: wrap;
  }
  .list.many .rec {
    flex-basis: 100%;
    margin: calc(var(--u) * 0.4) 0 0;
  }
  .rival {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 3);
    width: calc(var(--u) * min(78, var(--sw) - 10));
    padding: calc(var(--u) * 2.4) calc(var(--u) * 3.5);
  }
  .portrait {
    width: calc(var(--u) * 9);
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
    transition:
      translate 0.2s var(--spring),
      scale 0.2s var(--spring);
  }
  @media (hover: hover) {
    .tile:hover {
      translate: 0 calc(var(--u) * -1);
      scale: 1.04;
    }
  }
  .tile:active {
    scale: 0.96;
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

  /* Opciones y reglas */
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
  /* El marco queda quieto y el texto se desliza por dentro, sin pasar por detrás de las líneas doradas. */
  .rulesbox {
    width: calc(var(--u) * min(130, var(--sw) - 10));
    flex: 1;
    min-height: 0;
    display: flex;
    padding: calc(var(--u) * 1.8);
    line-height: 1.45;
    font-size: calc(var(--u) * 2.2);
  }
  .rulescroll {
    --fade: calc(var(--u) * 2.5);
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: var(--fade) calc(var(--u) * 3.2);
    mask-image: linear-gradient(to bottom, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent);
    scrollbar-width: thin;
    scrollbar-color: var(--gold-dim) transparent;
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

  /* Preparación en horizontal: con los power ups a la vista hay que apretar todo para no salirse del marco. */
  @media (orientation: landscape) {
    .screen.prep {
      gap: calc(var(--u) * 2.2);
    }
    .screen.prep .title {
      font-size: calc(var(--u) * 5.5);
      line-height: 1.1;
    }
    .screen.prep .prepbox {
      gap: calc(var(--u) * 1.2);
      padding: calc(var(--u) * 2.6) calc(var(--u) * 5);
    }
    .screen.prep .hint.head {
      margin-top: calc(var(--u) * 0.4);
    }
    .screen.prep .ic {
      width: calc(var(--u) * 6);
      height: calc(var(--u) * 6);
    }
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
    .screen.home {
      grid-template-columns: auto;
      grid-template-areas: 'hero' 'fan' 'menu';
      row-gap: calc(var(--u) * 4);
      justify-items: center;
    }
    .logo {
      font-size: calc(var(--u) * 19);
    }
    .fan {
      --cw: calc(var(--u) * 19);
    }
    .rival {
      flex-wrap: wrap;
      justify-content: center;
      gap: calc(var(--u) * 2.5);
    }
    .portrait {
      width: calc(var(--u) * 14);
    }
    .list.many {
      grid-template-columns: 1fr;
      max-height: calc(var(--u) * 108);
    }
    .list.many .rival {
      width: calc(var(--u) * 80);
    }
    .list.many .rec {
      flex-basis: auto;
      margin: 0 0 0 calc(var(--u) * 2);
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
    }
  }
</style>
