<script lang="ts">
  import { crossfade, fade, scale } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { canStack, isChin, isJoker, neededValues, visibleTops } from '../engine/rules';
  import { TIMING, type Card as CardT } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';
  import PowerIcon from './PowerIcon.svelte';

  let { onquit }: { onquit: () => void } = $props();

  const t = $derived(i18n.t);
  const view = $derived(session.view!);
  const me = $derived(view.players[0]);
  const foe = $derived(view.players[1]);
  const now = $derived(session.now);
  const manual = $derived(view.options.refill === 'manual');

  const [send, receive] = crossfade({
    duration: 190,
    easing: cubicOut,
    fallback: (node) => scale(node, { duration: 160, start: 0.7 }),
  });

  let selected = $state<number | null>(null);
  let drag = $state<{ slot: number; sx: number; sy: number; x: number; y: number; moved: boolean } | null>(null);
  let shake = $state<number | null>(null);
  let confirmQuit = $state(false);
  let toast = $state<typeof session.notice>(null);

  $effect(() => {
    const r = session.rejected;
    if (!r) return;
    shake = r.slot;
    const id = setTimeout(() => (shake = null), 320);
    return () => clearTimeout(id);
  });
  $effect(() => {
    const n = session.notice;
    if (!n) return;
    toast = n;
    const id = setTimeout(() => (toast = null), 2600);
    return () => clearTimeout(id);
  });
  $effect(() => {
    if (selected !== null && !me.hand[selected]) selected = null;
  });

  /** Lo que se dibuja en cada montón: las últimas cartas y, si hay Espejismo, la falsa arriba. */
  const stacks = $derived.by(() => {
    const seen = visibleTops(view, 0);
    return view.piles.map((pile, i) => {
      const cards: CardT[] = pile.slice(-3);
      const top = seen[i];
      if (top && top.id < 0) cards.push(top);
      return cards;
    });
  });
  const needs = $derived(
    view.piles.map((pile) => (pile.length && isJoker(pile[pile.length - 1]) ? neededValues(pile) : undefined)),
  );
  const eyeOn = $derived(now < me.eyeUntil);
  const glow = $derived(eyeOn && view.phase === 'playing' && isChin(view));
  const locked = $derived(now < me.lockedUntil);
  const fogged = $derived(now < me.fogUntil);
  const count = (until: number) => Math.max(1, Math.ceil((until - now) / 1000));
  const left = (until: number, total: number) => `${Math.max(0, Math.min(1, (until - now) / total)) * 100}%`;
  const tilt = (id: number) => `${((Math.abs(id) * 37) % 9) - 4}deg`;

  function play(slot: number, pile: 0 | 1) {
    session.send({ type: 'play', slot, pile });
    selected = null;
  }

  /** Elegir una carta; si ya hay elegida otra del mismo valor, se apilan. */
  function pick(slot: number) {
    if (selected !== null && canStack(me, selected, slot)) {
      session.send({ type: 'stack', from: selected, to: slot });
      selected = null;
    } else selected = selected === slot || !me.hand[slot] ? null : slot;
  }

  function down(e: PointerEvent, slot: number) {
    if (!me.hand[slot] || e.button > 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag = { slot, sx: e.clientX, sy: e.clientY, x: 0, y: 0, moved: false };
  }
  function move(e: PointerEvent) {
    if (!drag) return;
    drag.x = e.clientX - drag.sx;
    drag.y = e.clientY - drag.sy;
    if (Math.hypot(drag.x, drag.y) > 10) drag.moved = true;
  }
  function up(e: PointerEvent) {
    if (!drag) return;
    const { slot, moved } = drag;
    drag = null;
    if (!moved) {
      pick(slot);
      return;
    }
    const under = document.elementsFromPoint(e.clientX, e.clientY) as HTMLElement[];
    const pile = under.find((el) => el.dataset?.pile !== undefined);
    const other = under.find((el) => el.dataset?.slot !== undefined && +el.dataset.slot !== slot);
    if (pile) play(slot, Number(pile.dataset.pile) as 0 | 1);
    else if (other) {
      session.send({ type: 'stack', from: slot, to: +other.dataset.slot! });
      selected = null;
    }
  }

  function tapPile(pile: 0 | 1) {
    if (selected !== null) play(selected, pile);
  }

  function key(e: KeyboardEvent) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (confirmQuit) confirmQuit = false;
      else session.pause(!session.paused);
      return;
    }
    if (session.paused) return;
    if (k >= '1' && k <= '4') pick(+k - 1);
    else if ((k === 'arrowleft' || k === 'a') && selected !== null) play(selected, 0);
    else if ((k === 'arrowright' || k === 'd') && selected !== null) play(selected, 1);
    else if (k === ' ') session.send({ type: 'chin' });
    else if (k === 'r' || k === 'arrowdown') session.send({ type: 'draw' });
    else if ('qwe'.includes(k) && k.length === 1) session.send({ type: 'power', index: 'qwe'.indexOf(k) });
    else return;
    e.preventDefault();
  }

  function autoPause() {
    if (document.hidden && session.running) session.pause(true);
  }
</script>

<svelte:window onkeydown={key} />
<svelte:document onvisibilitychange={autoPause} />

<div class="table" class:manual>
  <div class="plate foe">
    <span class="display name">{session.rival.name}</span>
    <span class="chips">
      {#each foe.powers as pw}<i class:used={pw.used}></i>{/each}
      {#if foe.shield}<b class="mini"><PowerIcon id="escudo" /></b>{/if}
    </span>
  </div>

  <div class="hand foehand" class:fog={now < foe.fogUntil} class:lock={now < foe.lockedUntil}>
    {#each foe.hand as card, slot (slot)}
      <div class="slot">
        {#each card ? [...foe.under[slot], card] : [] as c, k (c.id)}
          <div
            class="mover"
            style:--depth={foe.under[slot].length - k}
            in:receive={{ key: c.id }}
            out:send={{ key: c.id }}
          >
            <Card card={c} back={now < foe.fogUntil} />
          </div>
        {/each}
      </div>
    {/each}
  </div>
  <div class="deck foedeck">
    {#if foe.deck.length}<Card back count={foe.deck.length} />{/if}
  </div>

  <div class="center" class:glow>
    {#each [0, 1] as const as i}
      <button class="pile" data-pile={i} onclick={() => tapPile(i)} aria-label="montón {i + 1}">
        {#each stacks[i] as card (card.id)}
          <div
            class="mover stacked"
            class:fake={card.id < 0}
            style:--tilt={tilt(card.id)}
            in:receive={{ key: card.id }}
            out:fade={{ duration: 120 }}
          >
            <Card {card} />
          </div>
        {/each}
        {#if needs[i]}
          <span class="needs display">{t.needs} {needs[i]!.join(' · ')}</span>
        {/if}
      </button>
      {#if i === 0}
        <div class="mid">
          <button class="chinbtn display" onclick={() => session.send({ type: 'chin' })}>
            <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M100 3L190 50L100 97L10 50Z" fill="none" stroke="#f3d88c" stroke-width="2" vector-effect="non-scaling-stroke" />
              <path d="M30 22H170V78H30Z" fill="#2d2a23" stroke="#f3d88c" stroke-width="3" vector-effect="non-scaling-stroke" />
            </svg>
            <span class="goldtext">Chin</span>
          </button>
          {#if view.phase === 'playing' && view.stallUntil}
            <div class="stall" transition:fade={{ duration: 150 }}>
              <span class="display">{t.stall}</span>
              <small>{t.stallHint} {count(view.stallUntil)}</small>
            </div>
          {/if}
        </div>
      {/if}
    {/each}
  </div>

  <div class="powers">
    {#each me.powers as pw, index}
      <button
        class="power"
        class:used={pw.used}
        disabled={pw.used}
        title={i18n.power(pw.id).name + ': ' + i18n.power(pw.id).short}
        onclick={() => session.send({ type: 'power', index })}
      >
        <PowerIcon id={pw.id} />
        <kbd>{'QWE'[index]}</kbd>
      </button>
    {/each}
    {#if view.options.powerUps}
      <span class="display left">{me.powers.filter((p) => !p.used).length}/{me.powers.length}</span>
    {/if}
  </div>

  <div class="status">
    {#if me.shield}<span class="pill"><b class="mini"><PowerIcon id="escudo" /></b></span>{/if}
    {#if eyeOn}
      <span class="pill"><b class="mini"><PowerIcon id="ojo" /></b><em style:width={left(me.eyeUntil, TIMING.eye)}></em></span>
    {/if}
  </div>

  <div class="hand myhand" class:lock={locked}>
    {#each me.hand as card, slot (slot)}
      <div class="slot" data-slot={slot} class:selected={selected === slot} class:shake={shake === slot}>
        {#each card ? [...me.under[slot], card] : [] as c, k (c.id)}
          {@const top = c === card}
          <div
            class="mover mine"
            class:dragging={top && drag?.slot === slot && drag.moved}
            style:--depth={me.under[slot].length - k}
            style:transform={top && drag?.slot === slot && drag.moved ? `translate(${drag.x}px, ${drag.y}px) scale(1.06)` : ''}
            role="button"
            tabindex="-1"
            onpointerdown={(e) => down(e, slot)}
            onpointermove={move}
            onpointerup={up}
            onpointercancel={() => (drag = null)}
            in:receive={{ key: c.id }}
            out:send={{ key: c.id }}
          >
            <Card card={c} back={fogged} />
          </div>
        {/each}
        {#if me.under[slot].length}<span class="many display">×{me.under[slot].length + 1}</span>{/if}
        <kbd>{slot + 1}</kbd>
      </div>
    {/each}
    {#if locked}
      <div class="lockbar" transition:fade={{ duration: 120 }}>
        <b class="mini"><PowerIcon id="cerrojo" /></b>
        <span class="display">{t.locked}</span>
        <em style:width={left(me.lockedUntil, TIMING.lock)}></em>
      </div>
    {/if}
  </div>
  <button
    class="deck mydeck"
    class:pulse={manual && me.deck.length > 0 && me.hand.includes(null)}
    disabled={!manual}
    onclick={() => session.send({ type: 'draw' })}
    aria-label="mazo"
  >
    {#if me.deck.length}<Card back count={me.deck.length} />{/if}
    {#if manual}<kbd>R</kbd>{/if}
  </button>

  <div class="plate mine">
    <span class="display name">{app.name}</span>
  </div>
  <button class="pausebtn" onclick={() => session.pause(true)} aria-label={t.pause}>
    <svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="#f3d88c" /></svg>
  </button>

  <p class="keys">{t.keys}{manual ? t.keysManual : ''}</p>

  {#if toast}
    {#key toast.n}
      <div class="toast" class:foe={toast.who === 1} in:scale={{ duration: 180, start: 0.8 }} out:fade={{ duration: 200 }}>
        <b class="mini big"><PowerIcon id={toast.power} /></b>
        <div>
          <strong class="display">{t.used(toast.who === 0 ? app.name : session.rival.name, i18n.power(toast.power).name)}</strong>
          <small>{toast.blocked ? t.blocked : i18n.power(toast.power).short}</small>
        </div>
      </div>
    {/key}
  {/if}

  {#if view.phase === 'countdown' && session.running}
    <div class="veil clear">
      {#key count(view.phaseUntil)}
        <span class="big display silver" in:scale={{ duration: 250, start: 1.6 }}>{count(view.phaseUntil)}</span>
      {/key}
    </div>
  {/if}

  {#if view.phase === 'chin' && session.chin}
    {@const c = session.chin}
    {@const caller = c.p === 0 ? app.name : session.rival.name}
    {@const taker = c.taker === 0 ? app.name : session.rival.name}
    <div class="veil" transition:fade={{ duration: 160 }}>
      <span class="shout display creamtext" class:wrong={!c.ok} in:scale={{ duration: 260, start: 0.5 }}>¡Chin!</span>
      <div class="banner display goldtext">{c.ok ? t.chinCalled(caller) : t.chinWrong(caller)}</div>
      <p class="display sub">{c.shielded ? t.shieldSaved(taker) : t.takesPiles(taker)}</p>
    </div>
  {/if}

  {#if session.paused}
    <div class="veil dark" transition:fade={{ duration: 120 }}>
      <div class="panel menu">
        {#if confirmQuit}
          <h2 class="display creamtext">{t.quitConfirm}</h2>
          <div class="row">
            <Btn small onclick={onquit}>{t.yes}</Btn>
            <Btn small onclick={() => (confirmQuit = false)}>{t.no}</Btn>
          </div>
        {:else}
          <h2 class="display silver title">{t.pause}</h2>
          <label class="vol">
            <span class="display">{t.volume}</span>
            <input type="range" min="0" max="1" step="0.05" bind:value={app.settings.volume} onchange={() => app.save()} />
          </label>
          <Btn onclick={() => session.pause(false)}>{t.resume}</Btn>
          <Btn onclick={() => (confirmQuit = true)}>{t.quit}</Btn>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .table {
    --cw: calc(var(--u) * 15.5);
    --ch: calc(var(--cw) * 250 / 180);
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: calc(var(--u) * 26) 1fr calc(var(--u) * 26);
    grid-template-rows: 1fr 1fr 1fr;
    grid-template-areas:
      'foe foehand foedeck'
      'powers center status'
      'me myhand mydeck';
    padding: calc(var(--u) * 3);
    gap: calc(var(--u) * 1);
    place-items: center;
  }

  .plate {
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 0.6);
    align-items: center;
    padding: calc(var(--u) * 1.2) calc(var(--u) * 1.6);
    background: #2d2a23;
    border: calc(var(--u) * 0.25) solid var(--gold);
    box-shadow: inset 0 0 0 calc(var(--u) * 0.5) #2d2a23, inset 0 0 0 calc(var(--u) * 0.65) var(--gold-dim);
    max-width: 100%;
  }
  .plate.foe {
    grid-area: foe;
    align-self: start;
  }
  .plate.mine {
    grid-area: me;
    align-self: end;
    margin-bottom: calc(var(--u) * 8);
  }
  .name {
    font-size: calc(var(--u) * 1.9);
    color: var(--cream);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: calc(var(--u) * 22);
  }
  .chips {
    display: flex;
    gap: calc(var(--u) * 0.7);
    align-items: center;
    min-height: calc(var(--u) * 1.2);
  }
  .chips i {
    width: calc(var(--u) * 1.1);
    height: calc(var(--u) * 1.1);
    background: var(--gold);
    transform: rotate(45deg);
  }
  .chips i.used {
    background: none;
    box-shadow: inset 0 0 0 calc(var(--u) * 0.15) var(--gold-dim);
  }
  .mini {
    display: inline-block;
    width: calc(var(--u) * 3);
    height: calc(var(--u) * 3);
    flex: none;
  }
  .mini.big {
    width: calc(var(--u) * 6);
    height: calc(var(--u) * 6);
  }

  .hand {
    position: relative;
    display: flex;
    gap: calc(var(--u) * 3);
  }
  .foehand {
    grid-area: foehand;
  }
  .myhand {
    grid-area: myhand;
  }
  .slot {
    position: relative;
    width: var(--cw);
    height: var(--ch);
    border-radius: calc(var(--cw) * 0.06);
    box-shadow: inset 0 0 0 calc(var(--u) * 0.2) rgba(243, 216, 140, 0.14);
    transition: transform 0.1s;
  }
  .mover {
    position: absolute;
    inset: 0;
    border-radius: calc(var(--cw) * 0.06);
  }
  .hand .mover {
    transform: translateY(calc(var(--u) * -1.3 * var(--depth, 0)));
  }
  .many {
    position: absolute;
    right: calc(var(--u) * -1);
    bottom: calc(var(--u) * -1);
    padding: calc(var(--u) * 0.3) calc(var(--u) * 0.8);
    font-size: calc(var(--u) * 1.7);
    color: #2d2a23;
    background: var(--gold);
    border-radius: calc(var(--u) * 0.4);
    pointer-events: none;
    z-index: 4;
  }
  .foehand .mover {
    outline: calc(var(--u) * 0.35) solid #8f2a33;
  }
  .myhand .mover {
    outline: calc(var(--u) * 0.35) solid #4d9a63;
    cursor: grab;
    touch-action: none;
  }
  .mover.dragging {
    z-index: 30;
    cursor: grabbing;
    transition: none;
  }
  .slot.selected {
    transform: translateY(calc(var(--u) * -2.4));
  }
  .slot.selected .mover {
    outline-color: var(--cream);
    box-shadow: 0 0 calc(var(--u) * 2.5) rgba(245, 255, 212, 0.55);
  }
  .slot.shake {
    animation: shake 0.3s;
  }
  @keyframes shake {
    20%,
    60% {
      transform: translateX(calc(var(--u) * -1));
    }
    40%,
    80% {
      transform: translateX(calc(var(--u) * 1));
    }
  }
  .hand.lock .slot {
    filter: grayscale(0.7) brightness(0.65);
  }
  .hand.fog .slot {
    filter: blur(calc(var(--u) * 0.15)) brightness(0.8);
  }
  .lockbar {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1);
    padding: calc(var(--u) * 0.8) calc(var(--u) * 2);
    background: rgba(20, 18, 14, 0.92);
    border: calc(var(--u) * 0.2) solid var(--gold);
    color: var(--gold);
    pointer-events: none;
    z-index: 5;
  }
  .lockbar em,
  .pill em {
    position: absolute;
    left: 0;
    bottom: 0;
    height: calc(var(--u) * 0.4);
    background: var(--gold);
  }

  kbd {
    position: absolute;
    left: 50%;
    bottom: calc(var(--u) * -3.2);
    transform: translateX(-50%);
    font: calc(var(--u) * 1.5) / 1 var(--display);
    color: var(--gold-dim);
    border: calc(var(--u) * 0.12) solid var(--gold-dim);
    padding: calc(var(--u) * 0.3) calc(var(--u) * 0.7);
    border-radius: calc(var(--u) * 0.4);
    display: none;
  }
  @media (hover: hover) and (pointer: fine) {
    kbd {
      display: block;
    }
  }

  .deck {
    position: relative;
    width: var(--cw);
    height: var(--ch);
    border-radius: calc(var(--cw) * 0.06);
  }
  .deck::before {
    content: '';
    position: absolute;
    inset: 0;
    transform: translate(calc(var(--u) * 0.6), calc(var(--u) * 0.6));
    background: #25231d;
    border: calc(var(--u) * 0.2) solid #6c5a40;
    border-radius: inherit;
  }
  .deck:empty::before,
  .deck:not(:has(svg))::before {
    opacity: 0.25;
  }
  .foedeck {
    grid-area: foedeck;
    outline: calc(var(--u) * 0.35) solid #8f2a33;
  }
  .mydeck {
    grid-area: mydeck;
    outline: calc(var(--u) * 0.35) solid #4d9a63;
    cursor: default;
  }
  .manual .mydeck {
    cursor: pointer;
  }
  .mydeck.pulse {
    animation: pulse 0.9s infinite;
  }
  @keyframes pulse {
    50% {
      outline-color: var(--cream);
      box-shadow: 0 0 calc(var(--u) * 3) rgba(245, 255, 212, 0.6);
    }
  }
  .deck :global(svg) {
    position: relative;
  }

  .center {
    grid-area: center;
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 4);
  }
  .pile {
    position: relative;
    width: var(--cw);
    height: var(--ch);
    border-radius: calc(var(--cw) * 0.06);
    box-shadow: inset 0 0 0 calc(var(--u) * 0.2) rgba(243, 216, 140, 0.2);
  }
  /* Zona de toque más grande que la carta, para soltar o tocar sin apuntar fino. */
  .pile::after {
    content: '';
    position: absolute;
    inset: calc(var(--u) * -3);
  }
  .stacked {
    transform: rotate(var(--tilt));
    pointer-events: none;
  }
  .stacked.fake {
    animation: shimmer 0.5s;
  }
  @keyframes shimmer {
    from {
      opacity: 0;
      filter: brightness(2.2);
    }
  }
  .center.glow .pile {
    box-shadow: 0 0 calc(var(--u) * 4) calc(var(--u) * 1) rgba(243, 216, 140, 0.9);
  }
  .needs {
    position: absolute;
    left: 50%;
    top: calc(100% + var(--u) * 1.2);
    transform: translateX(-50%);
    white-space: nowrap;
    font-size: calc(var(--u) * 1.7);
    color: var(--cream);
    background: rgba(20, 18, 14, 0.85);
    padding: calc(var(--u) * 0.4) calc(var(--u) * 1.2);
    border: calc(var(--u) * 0.15) solid var(--gold-dim);
    z-index: 4;
  }
  .mid {
    position: relative;
    display: grid;
    place-items: center;
  }
  .chinbtn {
    position: relative;
    width: calc(var(--u) * 26);
    height: calc(var(--u) * 13);
    font-size: calc(var(--u) * 3.4);
    display: grid;
    place-items: center;
    transition: transform 0.08s;
  }
  .chinbtn svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .chinbtn span {
    position: relative;
    letter-spacing: 0.2em;
  }
  .chinbtn:active {
    transform: scale(0.94);
  }
  .stall {
    position: absolute;
    top: calc(100% + var(--u) * 0.5);
    text-align: center;
    white-space: nowrap;
    color: var(--gold);
    font-size: calc(var(--u) * 2);
  }
  .stall small {
    display: block;
    font-size: calc(var(--u) * 1.7);
    color: #efe9d6;
  }

  .powers {
    grid-area: powers;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 1.6);
  }
  .power {
    position: relative;
    width: calc(var(--u) * 8);
    height: calc(var(--u) * 8);
    border-radius: 50%;
    border: calc(var(--u) * 0.25) solid var(--gold);
    transition: transform 0.1s;
  }
  .power kbd {
    left: auto;
    right: calc(var(--u) * -3.4);
    bottom: 50%;
    transform: translateY(50%);
  }
  .power:active:not(:disabled) {
    transform: scale(0.92);
  }
  .power.used {
    opacity: 0.25;
    filter: grayscale(1);
    cursor: default;
  }
  .left {
    font-size: calc(var(--u) * 2.2);
    color: var(--cream);
  }
  .status {
    grid-area: status;
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.2);
  }
  .pill {
    position: relative;
    display: flex;
    padding: calc(var(--u) * 0.8);
    background: rgba(20, 18, 14, 0.8);
    border: calc(var(--u) * 0.2) solid var(--gold);
  }
  .pill .mini {
    width: calc(var(--u) * 5);
    height: calc(var(--u) * 5);
  }

  .pausebtn {
    position: absolute;
    left: calc(var(--u) * 3);
    bottom: calc(var(--u) * 3);
    width: calc(var(--u) * 6);
    height: calc(var(--u) * 6);
    border: calc(var(--u) * 0.25) solid var(--gold);
    background: #2d2a23;
    display: grid;
    place-items: center;
  }
  .pausebtn svg {
    width: 60%;
  }
  .keys {
    position: absolute;
    right: calc(var(--u) * 3);
    bottom: calc(var(--u) * 0.6);
    margin: 0;
    font-size: calc(var(--u) * 1.3);
    color: rgba(239, 233, 214, 0.45);
    display: none;
  }
  @media (hover: hover) and (pointer: fine) {
    .keys {
      display: block;
    }
  }

  .toast {
    position: absolute;
    right: calc(var(--u) * 3);
    top: 50%;
    translate: 0 -50%;
    width: calc(var(--u) * 30);
    display: flex;
    gap: calc(var(--u) * 1.4);
    align-items: center;
    padding: calc(var(--u) * 1.4);
    background: rgba(26, 24, 19, 0.95);
    border: calc(var(--u) * 0.25) solid #4d9a63;
    z-index: 20;
    pointer-events: none;
  }
  .toast.foe {
    border-color: #b23a45;
  }
  .toast strong {
    display: block;
    font-size: calc(var(--u) * 1.6);
    font-weight: 400;
    color: var(--gold);
  }
  .toast small {
    font-size: calc(var(--u) * 1.6);
  }

  .veil {
    position: absolute;
    inset: 0;
    z-index: 40;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(var(--u) * 2);
    background: rgba(9, 24, 22, 0.72);
    backdrop-filter: blur(calc(var(--u) * 0.8));
    text-align: center;
  }
  .veil.clear {
    background: rgba(9, 24, 22, 0.35);
    backdrop-filter: none;
    pointer-events: none;
  }
  .veil.dark {
    background: rgba(6, 16, 15, 0.86);
  }
  .big {
    font-size: calc(var(--u) * 26);
    line-height: 1;
  }
  .shout {
    font-size: calc(var(--u) * 24);
    line-height: 1;
    text-shadow: 0 0 calc(var(--u) * 4) rgba(245, 255, 212, 0.25);
  }
  .shout.wrong {
    background: linear-gradient(180deg, #ffb3a6, #a8324e);
    -webkit-background-clip: text;
    background-clip: text;
  }
  .banner {
    font-size: calc(var(--u) * 3.6);
    padding: calc(var(--u) * 1.6) calc(var(--u) * 5);
    background-color: #1f1d17;
    border: calc(var(--u) * 0.25) solid var(--gold);
    -webkit-background-clip: text, border-box;
    background-clip: text, border-box;
    background-image: linear-gradient(180deg, #f3d88c, #d6be7b 70%, #8d7d51), linear-gradient(#1f1d17, #1f1d17);
    max-width: 92%;
  }
  .sub {
    margin: 0;
    font-size: calc(var(--u) * 2.2);
    color: var(--cream);
    max-width: 92%;
  }

  .menu {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 2.4);
    min-width: calc(var(--u) * 50);
    max-width: 92%;
    padding: calc(var(--u) * 5);
  }
  .menu h2 {
    margin: 0;
    font-size: calc(var(--u) * 3);
    font-weight: 400;
  }
  .menu .title {
    font-size: calc(var(--u) * 6);
  }
  .row {
    display: flex;
    gap: calc(var(--u) * 3);
  }
  .vol {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 2);
    color: var(--gold);
    font-size: calc(var(--u) * 2);
  }
  .vol input {
    width: calc(var(--u) * 26);
    accent-color: #d9a441;
  }

  @media (orientation: portrait) {
    .table {
      --cw: calc(var(--u) * 19);
      grid-template-columns: 1fr auto;
      grid-template-areas:
        'foe foe'
        'foehand foedeck'
        'center center'
        'powers mydeck'
        'myhand myhand'
        'me me';
      grid-template-rows: repeat(6, auto);
      align-content: space-evenly;
      padding: calc(var(--u) * 3) calc(var(--u) * 3) calc(var(--u) * 4);
      gap: calc(var(--u) * 2.5);
    }
    .plate.foe,
    .plate.mine {
      align-self: center;
      margin: 0;
      flex-direction: row;
      gap: calc(var(--u) * 2);
    }
    .name {
      font-size: calc(var(--u) * 2.6);
      max-width: calc(var(--u) * 48);
    }
    .hand {
      gap: calc(var(--u) * 2.2);
    }
    .foehand,
    .foedeck {
      --cw: calc(var(--u) * 13.5);
      --ch: calc(var(--cw) * 250 / 180);
    }
    .foehand {
      justify-self: start;
      gap: calc(var(--u) * 1.6);
    }
    .center {
      --cw: calc(var(--u) * 25);
      --ch: calc(var(--cw) * 250 / 180);
      gap: calc(var(--u) * 2);
    }
    .chinbtn {
      width: calc(var(--u) * 28);
      height: calc(var(--u) * 16);
      font-size: calc(var(--u) * 4);
    }
    .powers {
      flex-direction: row;
      justify-self: start;
      gap: calc(var(--u) * 2.5);
    }
    .power {
      width: calc(var(--u) * 13);
      height: calc(var(--u) * 13);
    }
    .left {
      font-size: calc(var(--u) * 3);
    }
    .mydeck {
      --cw: calc(var(--u) * 13.5);
      --ch: calc(var(--cw) * 250 / 180);
    }
    .status {
      position: absolute;
      right: calc(var(--u) * 3);
      top: calc(var(--u) * 46);
      flex-direction: row;
    }
    .pausebtn {
      width: calc(var(--u) * 9);
      height: calc(var(--u) * 9);
      bottom: auto;
      top: calc(var(--u) * 3);
    }
    .toast {
      left: 50%;
      right: auto;
      top: calc(var(--u) * 40);
      translate: -50% 0;
      width: calc(var(--u) * 80);
    }
    .toast strong,
    .toast small {
      font-size: calc(var(--u) * 2.6);
    }
    .mini.big {
      width: calc(var(--u) * 10);
      height: calc(var(--u) * 10);
    }
    .needs {
      font-size: calc(var(--u) * 2.6);
    }
    .stall {
      font-size: calc(var(--u) * 3);
    }
    .stall small {
      font-size: calc(var(--u) * 2.3);
      white-space: normal;
      width: calc(var(--u) * 30);
    }
    .big,
    .shout {
      font-size: calc(var(--u) * 20);
    }
    .banner {
      font-size: calc(var(--u) * 3.6);
      padding: calc(var(--u) * 2) calc(var(--u) * 3);
    }
    .sub {
      font-size: calc(var(--u) * 3);
    }
    .menu {
      min-width: 0;
      width: calc(var(--u) * 80);
    }
    .row {
      flex-direction: column;
    }
    .vol {
      font-size: calc(var(--u) * 3);
    }
    .vol input {
      width: calc(var(--u) * 40);
    }
  }
</style>
