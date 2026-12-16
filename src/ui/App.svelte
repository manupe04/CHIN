<script lang="ts">
  import { fade } from 'svelte/transition';
  import { RIVALS, type RivalProfile } from '../bot/bot';
  import { cardCount } from '../engine/rules';
  import { MAX_DECKS, POWER_KIND, POWER_KINDS, type PowerKind, type Card as CardT, type PowerId } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import { emptyHistory } from '../lib/storage';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';
  import Avatar from './Avatar.svelte';
  import Customize from './Customize.svelte';
  import PowerIcon from './PowerIcon.svelte';
  import Sprites from './Sprites.svelte';
  import Table from './Table.svelte';
  import Tutor from './Tutor.svelte';
  import { CONSERJE } from './conserje';
  import { BASICS, tutorialText, type LessonId } from '../game/tutorial';
  import { speak } from '../lib/voice';
  import { searchPowers } from '../lib/catalog';
  import { tilt } from './juice';

  type Screen = 'home' | 'rivals' | 'prep' | 'table' | 'result' | 'powers' | 'options' | 'settings' | 'custom' | 'rules' | 'tutorial';
  // La primera vez se ofrece el tutorial antes que la portada.
  let screen = $state<Screen>(app.settings.tutorialSeen ? 'home' : 'tutorial');
  const DECKS = Array.from({ length: MAX_DECKS }, (_, i) => i + 1);
  let rival = $state.raw<RivalProfile>(RIVALS[0]);
  let detail = $state<PowerId | null>(null);
  let query = $state('');
  let kind = $state<PowerKind | null>(null);
  const found = $derived(searchPowers(query, kind, (id) => i18n.power(id)));
  /** El power up a la vista: el elegido si sigue en la lista, y si no el primero que quedó. */
  const shown = $derived(detail && found.includes(detail) ? detail : (found[0] ?? null));
  let cleared = $state(false);
  const t = $derived(i18n.t);

  const go = (s: Screen) => {
    detail = null;
    query = '';
    kind = null;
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
    session.leaveTutorial();
    go('home');
  }

  /** El tutorial: una tanda de lecciones, de a una por vez sobre la mesa. */
  let chapter = $state.raw<LessonId[]>(BASICS);
  let lessonAt = $state(0);
  let tutEnd = $state(false);
  let powersDone = $state(false);
  function seen() {
    if (app.settings.tutorialSeen) return;
    app.settings.tutorialSeen = true;
    app.save();
  }
  function openTutorial() {
    tutEnd = false;
    go('tutorial');
  }
  function learn(ids: LessonId[]) {
    seen();
    chapter = ids;
    lessonAt = 0;
    session.teach(ids[0]);
    go('table');
  }
  function nextLesson() {
    if (lessonAt + 1 < chapter.length) return session.teach(chapter[++lessonAt]);
    if (chapter[0] === 'power') powersDone = true;
    session.leaveTutorial();
    tutEnd = true;
    go('tutorial');
  }
  function skipTutorial() {
    seen();
    go('home');
  }
  $effect(() => {
    if (screen !== 'tutorial') return;
    if (app.settings.voice) return speak(i18n.lang, tutEnd ? 'outro' : 'intro', app.settings.volume);
  });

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
          <p class="tagline display">Grand Hotel</p>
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
          <Btn onclick={() => go('rivals')}>{t.back}</Btn>
          <Btn onclick={start}>{t.start}</Btn>
        </div>
      {:else if screen === 'table'}
        <Table onquit={quit} />
        {#if session.tutor}
          <Tutor index={lessonAt} total={chapter.length} onnext={nextLesson} onexit={quit} />
        {/if}
      {:else if screen === 'tutorial'}
        {@const tx = tutorialText(i18n.lang)}
        <div class="panel menu welcome">
          <span class="concierge"><Avatar recipe={CONSERJE} /></span>
          <h1 class="display creamtext">{tutEnd ? t.tutDone : app.settings.tutorialSeen ? t.tutorial : t.tutOffer}</h1>
          <p class="say">{tutEnd ? tx.outro : tx.intro}</p>
          {#if tutEnd}
            <Btn onclick={() => prepare(RIVALS[0])}>{t.tutPlay}</Btn>
            {#if !powersDone}
              <Btn onclick={() => learn(['power'])}>{t.tutPowers}</Btn>
            {/if}
            <Btn onclick={() => go('home')}>{t.tutHome}</Btn>
          {:else}
            <Btn onclick={() => learn(BASICS)}>{t.tutStart}</Btn>
            <Btn onclick={skipTutorial}>{app.settings.tutorialSeen ? t.back : t.tutLater}</Btn>
          {/if}
          <small class="credit">{t.voiceCredit}</small>
        </div>
      {:else if screen === 'result' && session.result}
        {@const r = session.result}
        <h1 class="title huge display" class:silver={r.won} class:lost={!r.won}>{r.won ? t.victory : t.defeat}</h1>
        <div class="panel stats">
          <p class="versus">
            <span class="vface"><Avatar recipe={app.settings.avatar} photo={app.photo} /></span>
            <span class="display creamtext">{app.name}</span>
            {t.vs}
            <span class="display creamtext">{rival.name}</span>
            <span class="vface"><Avatar recipe={rival.avatar} /></span>
          </p>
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
        <h1 class="title display silver">{t.powerUps}</h1>
        <div class="catalog" class:open={detail !== null}>
          <div class="panel listpane">
            <label class="search">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
              <input type="search" placeholder={t.searchPower} aria-label={t.searchPower} bind:value={query} />
            </label>
            <div class="seg kinds" role="group" aria-label={t.kindLabel}>
              <button class:on={kind === null} aria-pressed={kind === null} onclick={() => (kind = null)}>{t.allKinds}</button>
              {#each POWER_KINDS as k}
                <button class:on={kind === k} aria-pressed={kind === k} onclick={() => (kind = k)}>{t.kinds[k]}</button>
              {/each}
            </div>
            <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
            <ul class="powerlist" tabindex="0">
              {#each found as id (id)}
                <li>
                  <button class="prow" class:on={shown === id} aria-current={shown === id} onclick={() => (detail = id)}>
                    <span class="ic"><PowerIcon {id} /></span>
                    <span class="prowtext">
                      <strong class="display">{i18n.power(id).name}</strong>
                      <small>{i18n.power(id).short}</small>
                    </span>
                    <span class="kind {POWER_KIND[id]}">{t.kinds[POWER_KIND[id]]}</span>
                  </button>
                </li>
              {:else}
                <li class="none">{t.noPowers}</li>
              {/each}
            </ul>
          </div>
          <div class="panel detailpane" aria-live="polite">
            {#if shown}
              {#key shown}
                <div class="sheet" in:fade={{ duration: 140 }}>
                  <div class="ic big"><PowerIcon id={shown} /></div>
                  <h2 class="display creamtext">{i18n.power(shown).name}</h2>
                  <p class="kindline"><span class="kind {POWER_KIND[shown]}">{t.kinds[POWER_KIND[shown]]}</span> {t.kindHelp[POWER_KIND[shown]]}</p>
                  <p class="short">{i18n.power(shown).short}</p>
                  <p>{i18n.power(shown).long}</p>
                </div>
              {/key}
            {:else}
              <p class="none">{t.noPowers}</p>
            {/if}
          </div>
        </div>
        <div class="foot">
          <span class="tolist"><Btn onclick={() => (detail = null)}>{t.toList}</Btn></span>
          <span class="tohome"><Btn onclick={() => go('home')}>{t.back}</Btn></span>
        </div>
      {:else if screen === 'options'}
        <div class="panel menu">
          <h1 class="display creamtext">{t.options}</h1>
          <Btn onclick={() => go('custom')}>{t.customize}</Btn>
          <Btn onclick={() => go('settings')}>{t.settings}</Btn>
          <Btn onclick={openTutorial}>{t.tutorial}</Btn>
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
      {:else if screen === 'custom'}
        <h1 class="title long display silver">{t.customize}</h1>
        <Customize />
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
      repeating-linear-gradient(45deg, var(--weave) 0 2px, transparent 2px calc(var(--u) * 7)),
      repeating-linear-gradient(-45deg, var(--weave) 0 2px, transparent 2px calc(var(--u) * 7)),
      radial-gradient(ellipse at 50% 45%, var(--bg1) 0%, var(--bg2) 45%, var(--bg3) 100%);
  }
  .frame {
    position: absolute;
    inset: calc(var(--u) * 3);
    border: calc(var(--u) * 0.18) solid var(--line);
    outline: calc(var(--u) * 0.12) solid color-mix(in srgb, var(--line) 60%, transparent);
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
    width: calc(var(--u) * min(78, var(--sw) - 12));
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
    font-size: calc(var(--u) * 3 * var(--ts));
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
    font-size: calc(var(--u) * 2 * var(--ts));
    white-space: nowrap;
  }

  /* Preparación y ajustes */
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
  /* El subtítulo va apoyado en el fondo: toma el color del tema para leerse también en los claros. */
  .tagline {
    color: var(--on-bg-dim);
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
  .ic.big {
    width: calc(var(--u) * 22);
    height: calc(var(--u) * 22);
  }

  /* Resultado */
  .stats {
    width: calc(var(--u) * min(70, var(--sw) - 12));
    padding: calc(var(--u) * 4) calc(var(--u) * 6);
  }
  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: calc(var(--u) * 1.4) calc(var(--u) * 4);
    margin: calc(var(--u) * 3) 0 0;
    font-size: calc(var(--u) * 2.6 * var(--ts));
  }
  dd {
    margin: 0;
    color: var(--gold);
    text-align: right;
  }

  /* Power ups */
  .catalog {
    display: flex;
    gap: calc(var(--u) * 2.4);
    height: calc(var(--u) * 52);
  }
  .listpane {
    width: calc(var(--u) * 66);
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.4);
    padding: calc(var(--u) * 2.4);
    min-height: 0;
  }
  .search {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.2);
    background: #1d1b16;
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
    padding: 0 calc(var(--u) * 1.4);
  }
  .search:focus-within {
    border-color: var(--gold);
  }
  .search svg {
    width: calc(var(--u) * 2.4);
    height: calc(var(--u) * 2.4);
    flex: none;
    fill: none;
    stroke: var(--gold-dim);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .search input {
    flex: 1;
    min-width: 0;
    font: inherit;
    font-family: var(--text);
    font-size: calc(var(--u) * 2.1 * var(--ts));
    color: #efe9d6;
    background: none;
    border: 0;
    outline: 0;
    padding: calc(var(--u) * 1) 0;
    user-select: text;
    -webkit-user-select: text;
  }
  .search input::placeholder {
    color: rgba(239, 233, 214, 0.5);
  }
  .kinds button {
    flex: 1;
    padding: calc(var(--u) * 0.8) calc(var(--u) * 0.6);
    font-size: calc(var(--u) * 1.7 * var(--ts));
  }
  .powerlist {
    --fade: calc(var(--u) * 1.4);
    list-style: none;
    margin: 0;
    padding: var(--fade) calc(var(--u) * 0.8) var(--fade) 0;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 0.8);
    mask-image: linear-gradient(to bottom, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent);
    scrollbar-width: thin;
    scrollbar-color: var(--gold-dim) transparent;
  }
  .prow {
    width: 100%;
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.6);
    padding: calc(var(--u) * 1) calc(var(--u) * 1.4);
    text-align: left;
    color: var(--cream);
    border: calc(var(--u) * 0.2) solid transparent;
    transition: background 0.15s;
  }
  .prow .ic {
    width: calc(var(--u) * 6);
    height: calc(var(--u) * 6);
  }
  .prow.on {
    background: rgba(243, 216, 140, 0.1);
    border-color: var(--gold-dim);
  }
  @media (hover: hover) {
    .prow:hover {
      background: rgba(243, 216, 140, 0.07);
    }
  }
  .prowtext {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 0.3);
  }
  .prowtext strong {
    font-size: calc(var(--u) * 2 * var(--ts));
    font-weight: 400;
  }
  .prowtext small {
    font-size: calc(var(--u) * 1.6 * var(--ts));
    color: rgba(239, 233, 214, 0.75);
  }
  /* El tipo se distingue por la forma del borde además del color. */
  .kind {
    flex: none;
    font-family: var(--display);
    font-size: calc(var(--u) * 1.3 * var(--ts));
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: calc(var(--u) * 0.4) calc(var(--u) * 1);
    color: var(--gold);
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
  }
  .kind.ataque {
    color: #f0a3ac;
    border-color: var(--red);
  }
  .kind.defensa {
    color: #a9cfe0;
    border-color: #6f9fb5;
    border-radius: calc(var(--u) * 2);
  }
  .kind.ventaja {
    color: #a8e0b9;
    border-color: var(--green);
    border-style: double;
    border-width: calc(var(--u) * 0.5);
  }
  .none {
    margin: auto;
    padding: calc(var(--u) * 3);
    text-align: center;
    color: rgba(239, 233, 214, 0.8);
  }
  .detailpane {
    width: calc(var(--u) * 54);
    display: flex;
    padding: calc(var(--u) * 3) calc(var(--u) * 4);
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--gold-dim) transparent;
  }
  .sheet {
    margin: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 1.4);
    text-align: center;
    line-height: 1.45;
    font-size: calc(var(--u) * 1.9 * var(--ts));
  }
  /* Con el texto más grande el dibujo cede lugar, para que la ficha siga entrando entera. */
  .sheet .ic.big {
    width: calc(var(--u) * (15 - (var(--ts) - 1) * 30));
    height: calc(var(--u) * (15 - (var(--ts) - 1) * 30));
  }
  .sheet h2 {
    font-size: calc(var(--u) * 3 * var(--ts));
  }
  .kindline {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.2);
    color: rgba(239, 233, 214, 0.8);
  }
  .sheet .short {
    color: var(--gold);
    font-size: calc(var(--u) * 2.1 * var(--ts));
  }
  .foot {
    display: flex;
    gap: calc(var(--u) * 2);
  }
  /* Se oculta sin `display: none`: los botones comparten degradados y uno apagado así los rompe. */
  .tolist {
    position: absolute;
    visibility: hidden;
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
  .welcome {
    width: calc(var(--u) * 64);
    padding: calc(var(--u) * 4) calc(var(--u) * 6);
  }
  .welcome h1 {
    margin-bottom: 0;
    text-align: center;
  }
  .concierge {
    width: calc(var(--u) * 15);
  }
  .credit {
    font-size: calc(var(--u) * 1.4 * var(--ts));
    color: rgba(239, 233, 214, 0.7);
  }
  .say {
    margin: 0 0 calc(var(--u) * 1.5);
    font-size: calc(var(--u) * 2.1 * var(--ts));
    line-height: 1.45;
    text-align: center;
  }
  /* El marco queda quieto y el texto se desliza por dentro, sin pasar por detrás de las líneas doradas. */
  .rulesbox {
    width: calc(var(--u) * min(130, var(--sw) - 12));
    flex: 1;
    min-height: 0;
    display: flex;
    padding: calc(var(--u) * 1.8);
    line-height: 1.45;
    font-size: calc(var(--u) * 2.2 * var(--ts));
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
    .screen.prep,
    .screen.custom {
      gap: calc(var(--u) * 2.2);
    }
    .screen.prep .title,
    .screen.custom .title {
      font-size: calc(var(--u) * 5.5);
      line-height: 1.1;
    }
    .screen.prep {
      padding-block: calc(var(--u) * 6);
      gap: calc(var(--u) * 1.8);
    }
    .screen.prep .title {
      font-size: calc(var(--u) * 4.8);
    }
    /* Si con el texto agrandado aun así no entra, el panel se desliza por dentro en vez de salirse del marco. */
    .screen.prep .prepbox {
      gap: calc(var(--u) * 1);
      padding: calc(var(--u) * 2.2) calc(var(--u) * 5);
      min-height: 0;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: var(--gold-dim) transparent;
    }
    .screen.prep .dealtcard {
      gap: calc(var(--u) * 0.3);
    }
    .screen.prep .hint.head {
      margin-top: calc(var(--u) * 0.4);
    }
    .screen.prep .ic {
      width: calc(var(--u) * 5);
      height: calc(var(--u) * 5);
    }
  }

  @media (orientation: portrait) {
    .title {
      font-size: calc(var(--u) * 9);
    }
    .title.long {
      font-size: calc(var(--u) * 6.2);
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
    dl {
      font-size: calc(var(--u) * 3.8);
    }
    /* En vertical se ve una cosa por vez: la lista, o la ficha del power up elegido. */
    .catalog {
      height: calc(var(--u) * 104);
    }
    .listpane,
    .detailpane {
      width: calc(var(--u) * 82);
    }
    .catalog:not(.open) .detailpane,
    .catalog.open .listpane {
      display: none;
    }
    .catalog.open + .foot .tolist {
      position: static;
      visibility: visible;
    }
    .catalog.open + .foot .tohome {
      position: absolute;
      visibility: hidden;
    }
    .search input {
      font-size: calc(var(--u) * 3.6);
    }
    .search svg {
      width: calc(var(--u) * 4);
      height: calc(var(--u) * 4);
    }
    .kinds button {
      font-size: calc(var(--u) * 2.8 * var(--ts));
      padding: calc(var(--u) * 1.6) calc(var(--u) * 0.4);
    }
    .prow .ic {
      width: calc(var(--u) * 11);
      height: calc(var(--u) * 11);
    }
    .prow.on {
      background: none;
      border-color: transparent;
    }
    .prowtext strong {
      font-size: calc(var(--u) * 3.6);
    }
    .prowtext small {
      font-size: calc(var(--u) * 2.9 * var(--ts));
    }
    .prow .kind {
      display: none;
    }
    .none {
      font-size: calc(var(--u) * 3.4);
    }
    .kind {
      font-size: calc(var(--u) * 2.4 * var(--ts));
    }
    .sheet {
      font-size: calc(var(--u) * 3.5);
      gap: calc(var(--u) * 2.6);
    }
    .sheet .ic.big {
      width: calc(var(--u) * 30);
      height: calc(var(--u) * 30);
    }
    .sheet h2 {
      font-size: calc(var(--u) * 5.4);
    }
    .sheet .short {
      font-size: calc(var(--u) * 3.8);
    }
    .menu {
      padding: calc(var(--u) * 6) calc(var(--u) * 8);
      gap: calc(var(--u) * 3);
    }
    .menu h1 {
      font-size: calc(var(--u) * 6);
    }
    .welcome {
      width: calc(var(--u) * 78);
    }
    .concierge {
      width: calc(var(--u) * 24);
    }
    .say {
      font-size: calc(var(--u) * 3.4 * var(--ts));
    }
    .credit {
      font-size: calc(var(--u) * 2.4 * var(--ts));
    }
    .rulesbox {
      font-size: calc(var(--u) * 3.3);
    }
  }
</style>
