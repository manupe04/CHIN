<script lang="ts">
  import { untrack } from 'svelte';
  import { fade, scale } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  import { canStack, isJoker, neededValues, visibleTops } from '../engine/rules';
  import { TIMING } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import Avatar from './Avatar.svelte';
  import Btn from './Btn.svelte';
  import PowerIcon from './PowerIcon.svelte';
  import { DISPLAY_FONT, NUM_FONT } from './table3d/faces';
  import { TableScene, type Hit } from './table3d/scene';

  let { onquit }: { onquit: () => void } = $props();

  const t = $derived(i18n.t);
  const view = $derived(session.view!);
  const me = $derived(view.players[0]);
  const foe = $derived(view.players[1]);
  const now = $derived(session.now);
  const manual = $derived(view.options.refill === 'manual');

  let wrap = $state<HTMLElement>();
  let canvas = $state<HTMLCanvasElement>();
  let scene = $state.raw<TableScene | null>(null);
  let failed = $state(false);
  let selected = $state<number | null>(null);
  let confirmQuit = $state(false);
  let toast = $state<typeof session.notice>(null);

  /** The scene is built once the fonts its textures use are ready (or after a short wait). */
  $effect(() => {
    if (!canvas || !wrap) return;
    const cv = canvas;
    const box = wrap;
    let live = true;
    let built: TableScene | null = null;
    let ro: ResizeObserver | null = null;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fonts = Promise.all([document.fonts.load(`700 100px ${NUM_FONT}`), document.fonts.load(`400 100px ${DISPLAY_FONT}`)]).catch(() => {});
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (!live) return;
      try {
        built = new TableScene(cv, reduced);
      } catch {
        failed = true;
        return;
      }
      ro = new ResizeObserver(() => built!.resize(box.clientWidth, box.clientHeight));
      ro.observe(box);
      built.resize(box.clientWidth, box.clientHeight);
      built.start();
      scene = built;
      if (import.meta.env.DEV) (window as unknown as { __table3d?: TableScene }).__table3d = built;
    });
    return () => {
      live = false;
      ro?.disconnect();
      built?.dispose();
      scene = null;
    };
  });

  /** What each Montón asks for when it ends in a comodín. */
  const needs = $derived(
    view.piles.map((pile) => {
      const v = pile.length && isJoker(pile[pile.length - 1]) ? neededValues(pile) : null;
      return v ? `${t.needs} ${v.join(' · ')}` : '';
    }) as [string, string],
  );

  $effect(() => {
    if (scene && session.view) scene.sync({ view: session.view, now: session.now, selected, needs });
  });
  $effect(() => {
    const r = session.rejected;
    if (r) scene?.shake(r.slot);
  });
  $effect(() => {
    if (session.chin) scene?.pressChin();
  });
  // Power up effects follow the session's events only: a scene built later does not replay an old one.
  $effect(() => {
    const n = session.notice;
    if (n) untrack(() => scene?.activate(n));
  });
  $effect(() => {
    const r = session.regain;
    if (r) untrack(() => scene?.regain(r));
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

  const eyeOn = $derived(now < me.eyeUntil);
  const locked = $derived(now < me.lockedUntil);
  const fogged = $derived(now < me.fogUntil);
  const foeLocked = $derived(now < foe.lockedUntil);
  const foeFogged = $derived(now < foe.fogUntil);
  const count = (until: number) => Math.max(1, Math.ceil((until - now) / 1000));
  const left = (until: number, total: number) => `${Math.max(0, Math.min(1, (until - now) / total)) * 100}%`;

  /** A spoken summary of the Montones, for screen readers (the canvas itself is only an image). */
  const summary = $derived.by(() => {
    const tops = visibleTops(view, 0);
    const name = (c: (typeof tops)[number]) => (!c ? '—' : c.v ? `${c.v} ${c.s}` : t.joker);
    return `${t.table3d}. 1: ${name(tops[0])}. 2: ${name(tops[1])}.`;
  });

  function play(slot: number, pile: 0 | 1) {
    session.send({ type: 'play', slot, pile });
    selected = null;
  }
  /** Choosing a card; if another of the same value is already chosen, they are stacked. */
  function pick(slot: number) {
    if (selected !== null && canStack(me, selected, slot)) {
      session.send({ type: 'stack', from: selected, to: slot });
      selected = null;
    } else selected = selected === slot || !me.hand[slot] ? null : slot;
  }
  function activate(h: Hit | null) {
    if (!h) {
      selected = null;
      return;
    }
    switch (h.kind) {
      case 'card':
        return pick(h.slot);
      case 'pile':
        if (selected !== null) play(selected, h.pile);
        return;
      case 'deck':
        if (manual) session.send({ type: 'draw' });
        return;
      case 'chin':
        scene?.pressChin();
        session.send({ type: 'chin' });
        return;
      case 'power':
        session.send({ type: 'power', index: h.index });
        return;
    }
  }

  let press: { hit: Hit | null; x: number; y: number; moved: boolean } | null = null;
  function down(e: PointerEvent) {
    if (!scene || e.button > 0) return;
    canvas!.setPointerCapture(e.pointerId);
    press = { hit: scene.hit(e.clientX, e.clientY), x: e.clientX, y: e.clientY, moved: false };
  }
  function move(e: PointerEvent) {
    if (!scene) return;
    if (!press) {
      canvas!.style.cursor = scene.hover(e.clientX, e.clientY) ? 'pointer' : 'default';
      return;
    }
    if (!press.moved && press.hit?.kind === 'card' && !session.paused && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) {
      press.moved = scene.beginDrag(press.hit.slot);
    }
    if (press.moved) scene.dragTo(e.clientX, e.clientY);
  }
  function up(e: PointerEvent) {
    const p = press;
    press = null;
    if (!p || !scene) return;
    if (!p.moved) return activate(p.hit);
    const slot = (p.hit as Extract<Hit, { kind: 'card' }>).slot;
    const h = scene.hit(e.clientX, e.clientY, { skipDragged: true });
    scene.endDrag();
    if (h?.kind === 'pile') play(slot, h.pile);
    else if (h?.kind === 'card' && h.slot !== slot) {
      // Dropped on another card of the Mano: they stack if they are worth the same.
      session.send({ type: 'stack', from: slot, to: h.slot });
      selected = null;
    }
  }
  function cancel() {
    press = null;
    scene?.endDrag();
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
    else if (k === ' ') {
      scene?.pressChin();
      session.send({ type: 'chin' });
    } else if (k === 'r' || k === 'arrowdown') session.send({ type: 'draw' });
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

<div class="table3d" bind:this={wrap}>
  <canvas
    bind:this={canvas}
    aria-label={t.table3d}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={cancel}
    onpointerleave={() => !press && scene?.clearHover()}
  ></canvas>
  <p class="sr" aria-live="polite">{summary}</p>
  {#if failed}
    <p class="fail display">WebGL</p>
  {/if}

  <div class="plate foe">
    <span class="mug"><Avatar recipe={session.rival.avatar} /></span>
    <span class="display name">{session.rival.name}</span>
    {#if foe.shield}<b class="mini"><PowerIcon id="escudo" /></b>{/if}
    {#if foeLocked}<b class="mini"><PowerIcon id="cerrojo" still /></b>{/if}
    {#if foeFogged}<b class="mini"><PowerIcon id="niebla" still /></b>{/if}
  </div>
  <div class="plate mine">
    <span class="mug"><Avatar recipe={app.settings.avatar} photo={app.photo} /></span>
    <span class="display name">{app.name}</span>
  </div>

  <div class="status">
    {#if me.shield}<span class="pill" in:scale={{ duration: 260, start: 0.4, easing: backOut }}><b class="mini"><PowerIcon id="escudo" /></b></span>{/if}
    {#if eyeOn}
      <span class="pill" in:scale={{ duration: 260, start: 0.4, easing: backOut }}
        ><b class="mini"><PowerIcon id="ojo" /></b><em style:width={left(me.eyeUntil, TIMING.eye)}></em></span
      >
    {/if}
    {#if locked}
      <div class="lockbar" in:scale={{ duration: 260, start: 1.6, easing: backOut }} out:fade={{ duration: 120 }}>
        <b class="mini"><PowerIcon id="cerrojo" /></b>
        <span class="display">{t.locked}</span>
        <em style:width={left(me.lockedUntil, TIMING.lock)}></em>
      </div>
    {/if}
    {#if fogged}
      <div class="lockbar mist" in:scale={{ duration: 260, start: 1.6, easing: backOut }} out:fade={{ duration: 120 }}>
        <b class="mini"><PowerIcon id="niebla" /></b>
        <span class="display">{i18n.power('niebla').name}</span>
        <em style:width={left(me.fogUntil, TIMING.fog)}></em>
      </div>
    {/if}
  </div>

  {#if view.phase === 'playing' && view.stallUntil}
    <div class="stall" transition:fade={{ duration: 150 }}>
      <span class="display">{t.stall}</span>
      <small>{t.stallHint} {count(view.stallUntil)}</small>
    </div>
  {/if}

  <button class="pausebtn" onclick={() => session.pause(true)} aria-label={t.pause}>
    <svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="#f3d88c" /></svg>
  </button>

  {#if toast}
    {#key toast.n}
      <div class="toast" class:foe={toast.who === 1} in:scale={{ duration: 260, start: 0.7, easing: backOut }} out:fade={{ duration: 200 }}>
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
        <span class="big display silver" in:scale={{ duration: 320, start: 1.8, easing: backOut }}>{count(view.phaseUntil)}</span>
      {/key}
    </div>
  {/if}

  {#if view.phase === 'chin' && session.chin}
    {@const c = session.chin}
    {@const caller = c.p === 0 ? app.name : session.rival.name}
    {@const taker = c.taker === 0 ? app.name : session.rival.name}
    <div class="veil" transition:fade={{ duration: 160 }}>
      <span class="shout display creamtext" class:wrong={!c.ok} in:scale={{ duration: 380, start: 2.6, easing: backOut }}>¡Chin!</span>
      <div class="banner display goldtext">{c.ok ? t.chinCalled(caller) : t.chinWrong(caller)}</div>
      {#if c.shielded}<b class="mini big"><PowerIcon id="escudo" /></b>{/if}
      <p class="display sub">{c.shielded ? t.shieldSaved(taker) : t.takesPiles(taker)}</p>
      {#if session.regain}
        {@const r = session.regain}
        <p class="display sub regain">
          {#if r.who === 0}<b class="mini"><PowerIcon id={r.power} /></b>{/if}
          {r.who === 0 ? t.recovers(caller, i18n.power(r.power).name) : t.recoversOne(caller)}
        </p>
      {/if}
    </div>
  {/if}

  {#if session.paused}
    <div class="veil dark" transition:fade={{ duration: 120 }}>
      <div class="panel menu" in:scale={{ duration: 240, start: 0.9, easing: backOut }}>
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
          <ul class="keys">
            {#each manual ? [...t.keys, t.keysManual] : t.keys as [cap, does]}
              <li><span class="keycap">{cap}</span>{does}</li>
            {/each}
          </ul>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .table3d {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: #0d0907;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    touch-action: none;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .fail {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: var(--gold);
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

  .plate {
    position: absolute;
    display: flex;
    gap: calc(var(--u) * 1);
    align-items: center;
    padding: calc(var(--u) * 0.8) calc(var(--u) * 1.6);
    background: rgba(29, 27, 22, 0.88);
    border: calc(var(--u) * 0.25) solid var(--gold);
    color: #efe9d6;
    pointer-events: none;
  }
  .plate.foe {
    left: calc(var(--edge) + var(--u) * 8);
    top: var(--edge);
  }
  .plate.mine {
    right: var(--edge);
    bottom: var(--edge);
  }
  .mug {
    display: inline-block;
    width: calc(var(--u) * 4.5);
    height: calc(var(--u) * 4.5);
  }
  .name {
    font-size: calc(var(--u) * 2 * var(--ts));
  }

  .status {
    position: absolute;
    left: var(--edge);
    top: 50%;
    translate: 0 -50%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: calc(var(--u) * 1.2);
    pointer-events: none;
  }
  .pill {
    position: relative;
    display: flex;
    padding: calc(var(--u) * 0.8);
    background: rgba(20, 18, 14, 0.8);
    border: calc(var(--u) * 0.2) solid var(--gold);
    animation: aura 1.5s ease-in-out infinite;
  }
  .pill .mini {
    width: calc(var(--u) * 5);
    height: calc(var(--u) * 5);
  }
  @keyframes aura {
    50% {
      box-shadow: 0 0 calc(var(--u) * 2.4) rgba(243, 216, 140, 0.75);
    }
  }
  .lockbar {
    position: relative;
    white-space: nowrap;
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1);
    padding: calc(var(--u) * 0.8) calc(var(--u) * 2);
    background: rgba(20, 18, 14, 0.92);
    border: calc(var(--u) * 0.2) solid var(--gold);
    color: var(--gold);
  }
  .lockbar.mist {
    border-color: #a9c6e0;
    color: #cfdcea;
  }
  .lockbar em,
  .pill em {
    position: absolute;
    left: 0;
    bottom: 0;
    height: calc(var(--u) * 0.4);
    background: var(--gold);
  }
  .lockbar.mist em {
    background: #a9c6e0;
  }
  .stall {
    position: absolute;
    left: 50%;
    top: 58%;
    translate: -50% 0;
    padding: calc(var(--u) * 0.6) calc(var(--u) * 1.6);
    background: rgba(20, 18, 14, 0.9);
    border: calc(var(--u) * 0.15) solid var(--gold-dim);
    text-align: center;
    white-space: nowrap;
    color: var(--gold);
    font-size: calc(var(--u) * 2 * var(--ts));
    pointer-events: none;
  }
  .stall small {
    display: block;
    font-size: calc(var(--u) * 1.7 * var(--ts));
    color: #efe9d6;
  }

  .pausebtn {
    position: absolute;
    left: var(--edge);
    top: var(--edge);
    width: calc(var(--u) * 5.5);
    height: calc(var(--u) * 5.5);
    border: calc(var(--u) * 0.25) solid var(--gold);
    background: #2d2a23;
    display: grid;
    place-items: center;
    transition: scale 0.16s var(--spring);
  }
  .pausebtn:active {
    scale: 0.9;
  }
  .pausebtn svg {
    width: 60%;
  }

  .toast {
    position: absolute;
    right: calc(var(--u) * 3);
    top: 40%;
    translate: 0 -50%;
    width: calc(var(--u) * 30);
    display: flex;
    gap: calc(var(--u) * 1.4);
    align-items: center;
    padding: calc(var(--u) * 1.4);
    --tint: var(--green);
    background: rgba(26, 24, 19, 0.95);
    border: calc(var(--u) * 0.25) solid var(--tint);
    box-shadow: 0 0 calc(var(--u) * 3) color-mix(in srgb, var(--tint) 55%, transparent);
    color: #efe9d6;
    z-index: 20;
    pointer-events: none;
  }
  .toast.foe {
    --tint: var(--red);
  }
  .toast strong {
    display: block;
    font-size: calc(var(--u) * 1.6 * var(--ts));
    font-weight: 400;
    color: var(--gold);
  }
  .toast small {
    font-size: calc(var(--u) * 1.6 * var(--ts));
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
    background: rgba(13, 9, 7, 0.72);
    backdrop-filter: blur(calc(var(--u) * 0.8));
    text-align: center;
  }
  .veil.clear {
    background: rgba(13, 9, 7, 0.3);
    backdrop-filter: none;
    pointer-events: none;
  }
  .veil.dark {
    background: rgba(10, 7, 5, 0.86);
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
    font-size: calc(var(--u) * 2.2 * var(--ts));
    color: var(--cream);
    max-width: 92%;
  }
  .regain {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.2);
    color: var(--gold);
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
    font-size: calc(var(--u) * 3 * var(--ts));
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
    font-size: calc(var(--u) * 2 * var(--ts));
  }
  .vol input {
    width: calc(var(--u) * 26);
    accent-color: #d9a441;
  }
  .keys {
    list-style: none;
    margin: calc(var(--u) * 0.6) 0 0;
    padding: calc(var(--u) * 1.8) 0 0;
    border-top: calc(var(--u) * 0.15) solid color-mix(in srgb, var(--gold-dim) 55%, transparent);
    font-size: calc(var(--u) * 1.6 * var(--ts));
    color: color-mix(in srgb, var(--on-bg) 80%, transparent);
    grid-template-columns: auto auto;
    justify-content: center;
    gap: calc(var(--u) * 1.2) calc(var(--u) * 4);
    display: none;
  }
  .keys li {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 0.9);
    white-space: nowrap;
  }
  @media (hover: hover) and (pointer: fine) {
    .keys {
      display: grid;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pill {
      animation: none;
    }
  }
</style>
