<script lang="ts">
  import { crossfade, fade, fly, scale, type TransitionConfig } from 'svelte/transition';
  import { backOut, cubicIn, cubicOut } from 'svelte/easing';
  import { canStack, isChin, isJoker, neededValues, visibleTops } from '../engine/rules';
  import { TIMING, type Card as CardT, type PowerId } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';
  import Avatar from './Avatar.svelte';
  import PowerIcon from './PowerIcon.svelte';
  import { clamp, tilt } from './juice';

  let { onquit }: { onquit: () => void } = $props();

  const t = $derived(i18n.t);
  const view = $derived(session.view!);
  const me = $derived(view.players[0]);
  const foe = $derived(view.players[1]);
  const now = $derived(session.now);
  const manual = $derived(view.options.refill === 'manual');

  /** Diferencia entre el centro de dos elementos, y cuánto más grande es el primero. */
  function gap(from: Element, to: Element) {
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    return { dx: a.left + a.width / 2 - b.left - b.width / 2, dy: a.top + a.height / 2 - b.top - b.height / 2, s: a.width / b.width };
  }
  const deckOf = (who: 0 | 1) => document.querySelector(who === 0 ? '.mydeck' : '.foedeck');

  /** Una carta que aparece sin venir de otra parte de la mesa sale del mazo de su dueño. */
  function deal(node: Element, params: { delay?: number }, intro: boolean): TransitionConfig {
    // La carta falsa del Espejismo no viaja: se da vuelta en el lugar (ver `mirage` en los estilos).
    if (node.classList.contains('fake')) return { duration: 0 };
    const pile = (node.closest('.pile') as HTMLElement | null)?.dataset.pile;
    const deck = intro ? deckOf(pile ? (Number(pile) as 0 | 1) : node.closest('.myhand') ? 0 : 1) : null;
    if (!deck) return scale(node, { duration: 160, start: 0.7 });
    const { dx, dy, s } = gap(deck, node);
    return {
      delay: params.delay ?? 0,
      duration: 320,
      easing: cubicOut,
      css: (t, u) => `translate: ${u * dx}px ${u * dy}px; scale: ${1 + (s - 1) * u}; opacity: ${Math.min(1, t * 4)}`,
    };
  }
  const [send, receive] = crossfade({
    duration: (d) => Math.min(300, 150 + d * 0.2),
    easing: cubicOut,
    fallback: deal,
  });

  /** Quién se lleva los montones del Chin en curso: las cartas vuelan a su mazo. */
  let taker: 0 | 1 | null = null;
  $effect(() => {
    const c = session.chin;
    if (c) taker = c.shielded ? null : c.taker;
  });
  function leave(node: Element): TransitionConfig {
    // Una Estocada recién clavada: las cartas del montón vuelan al mazo de quien las recibe.
    const n = session.notice;
    if (n && n.n !== seen && n.power === 'estocada' && !n.blocked) taker = n.who === 0 ? 1 : 0;
    const deck = taker === null ? null : deckOf(taker);
    setTimeout(() => (taker = null));
    if (!deck && node.classList.contains('fake')) {
      // El Espejismo se deshace con un destello, para que se note que la carta nunca estuvo.
      return { duration: 260, css: (t, u) => `opacity: ${t}; filter: brightness(${1 + u * 1.8})` };
    }
    if (!deck) return fade(node, { duration: 120 });
    const { dx, dy, s } = gap(deck, node);
    return {
      duration: 380,
      easing: cubicIn,
      css: (t, u) => `translate: ${u * dx}px ${u * dy}px; scale: ${1 + (s - 1) * u}; opacity: ${Math.min(1, t * 3)}`,
    };
  }

  let selected = $state<number | null>(null);
  let drag = $state<{
    id: number;
    slot: number;
    sx: number;
    sy: number;
    x: number;
    y: number;
    rot: number;
    moved: boolean;
    done: boolean;
  } | null>(null);
  let over = $state<number | null>(null);
  let settle = 0;
  let shake = $state<number | null>(null);
  let confirmQuit = $state(false);
  let toast = $state<typeof session.notice>(null);
  let root = $state<HTMLElement>();
  /** El power up recién usado, que cruza la mesa desde quien lo usó hasta donde pega. */
  let fx = $state<{ n: number; power: PowerId; who: 0 | 1; blocked: boolean; x0: number; y0: number; x1: number; y1: number } | null>(
    null,
  );
  /** La mano que se acaba de mezclar con Barajar. */
  let mixed = $state<0 | 1 | null>(null);
  /** Mi power up recién recuperado con un Chin: vuelve a encenderse cuando se despeja la mesa. */
  let fresh = $state<number | null>(null);
  let seen = 0;

  /** Dónde pega cada power up: en quien lo sufre, en quien lo usa o en el centro de la mesa. */
  function aim(n: NonNullable<typeof session.notice>): Element | null {
    const victim = n.who === 0 ? 1 : 0;
    const plate = (who: 0 | 1) => root!.querySelector(who === 0 ? '.plate.mine' : '.plate.foe');
    if (n.blocked) return plate(victim);
    switch (n.power) {
      case 'escudo':
        return plate(n.who);
      case 'servicio':
        return deckOf(n.who);
      case 'cerrojo':
      case 'niebla':
      case 'barajar':
        return root!.querySelector(victim === 0 ? '.myhand' : '.foehand');
      default:
        return root!.querySelector('.center');
    }
  }
  /** La niebla se disipa: se abre y se desvanece. */
  function lift(_: Element): TransitionConfig {
    return { duration: 520, easing: cubicOut, css: (t, u) => `opacity: ${t}; scale: ${1 + u * 0.3}` };
  }
  /**
   * Textura de humo: ruido fractal convertido en transparencia, que se repite sin costura.
   * El navegador la dibuja una sola vez; la niebla se mueve desplazando la imagen, no recalculándola.
   */
  const smoke = (seed: number, freq: string, gain: number, cut: number) =>
    `url("data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.9  0 0 0 0 0.94  0 0 0 0 0.98  ${gain} 0 0 0 ${cut}"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>`,
    )}")`;
  const SMOKE = [smoke(4, '0.005 0.011', 2.3, -0.8), smoke(11, '0.009 0.018', 1.9, -0.72), smoke(23, '0.016 0.028', 1.5, -0.62)];

  $effect(() => {
    const r = session.rejected;
    if (!r) return;
    shake = r.slot;
    const id = setTimeout(() => (shake = null), 320);
    return () => clearTimeout(id);
  });
  $effect(() => {
    const n = session.notice;
    if (!n || !root) return;
    toast = n;
    seen = n.n;
    mixed = n.power === 'barajar' ? (n.who === 0 ? 1 : 0) : null;
    const from = root.querySelector(n.who === 0 ? `.power[data-id="${n.power}"]` : '.plate.foe');
    const to = aim(n);
    if (from && to) {
      const o = root.getBoundingClientRect();
      const [a, b] = [from, to].map((el) => el.getBoundingClientRect());
      fx = {
        ...n,
        x0: a.left + a.width / 2 - o.left,
        y0: a.top + a.height / 2 - o.top,
        x1: b.left + b.width / 2 - o.left,
        y1: b.top + b.height / 2 - o.top,
      };
    }
    const ids = [setTimeout(() => (toast = null), 2600), setTimeout(() => (fx = null), 1300), setTimeout(() => (mixed = null), 700)];
    return () => ids.forEach(clearTimeout);
  });
  $effect(() => {
    const r = session.regain;
    if (r?.who !== 0) return;
    fresh = r.index;
    const id = setTimeout(() => (fresh = null), TIMING.chinPause + 1400);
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
  const foeFogged = $derived(now < foe.fogUntil);
  const foeLocked = $derived(now < foe.lockedUntil);
  /** Mi Espejismo sigue engañando al rival. */
  const haze = $derived(!!foe.mirage && now < foe.mirage.until);
  const count = (until: number) => Math.max(1, Math.ceil((until - now) / 1000));
  const left = (until: number, total: number) => `${Math.max(0, Math.min(1, (until - now) / total)) * 100}%`;
  const lean = (id: number) => `${((Math.abs(id) * 37) % 9) - 4}deg`;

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

  function slotAt(x: number, y: number, except: number): number | null {
    const el = (document.elementsFromPoint(x, y) as HTMLElement[]).find(
      (el) => el.dataset?.slot !== undefined && +el.dataset.slot !== except,
    );
    return el ? +el.dataset.slot! : null;
  }
  function pileAt(x: number, y: number): 0 | 1 | null {
    const el = document.elementsFromPoint(x, y).find((el) => (el as HTMLElement).dataset?.pile !== undefined);
    return el ? (Number((el as HTMLElement).dataset.pile) as 0 | 1) : null;
  }
  function down(e: PointerEvent, slot: number) {
    const card = me.hand[slot];
    if (!card || e.button > 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag = { id: card.id, slot, sx: e.clientX, sy: e.clientY, x: 0, y: 0, rot: 0, moved: false, done: false };
  }
  function move(e: PointerEvent) {
    if (!drag || drag.done) return;
    const x = e.clientX - drag.sx;
    // La carta se ladea según qué tan rápido se la mueve, y se endereza al frenar.
    drag.rot = clamp(drag.rot * 0.6 + (x - drag.x) * 1.1, -18, 18);
    drag.x = x;
    drag.y = e.clientY - drag.sy;
    if (Math.hypot(drag.x, drag.y) > 10) drag.moved = true;
    if (drag.moved) over = pileAt(e.clientX, e.clientY);
    clearTimeout(settle);
    settle = window.setTimeout(() => drag && (drag.rot = 0), 90);
  }
  function up(e: PointerEvent) {
    if (!drag || drag.done) return;
    const d = drag;
    clearTimeout(settle);
    over = null;
    if (!d.moved) {
      drag = null;
      pick(d.slot);
      return;
    }
    const pile = pileAt(e.clientX, e.clientY);
    const other = pile === null ? slotAt(e.clientX, e.clientY, d.slot) : null;
    if (pile !== null) play(d.slot, pile);
    else if (other !== null) {
      // Soltada sobre otra carta de la mano: se apilan si valen lo mismo.
      session.send({ type: 'stack', from: d.slot, to: other });
      selected = null;
    }
    if (other !== null || me.hand[d.slot]?.id === d.id) {
      drag = null;
      return;
    }
    // La jugada entró: la carta queda donde se la soltó mientras vuela al montón.
    d.done = true;
    d.rot = 0;
    setTimeout(() => drag === d && (drag = null), 320);
  }
  function cancel() {
    clearTimeout(settle);
    over = null;
    drag = null;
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

{#snippet fogbank()}
  <div class="fogbank" in:fade|global={{ duration: 200 }} out:lift|global>
    {#each SMOKE as img, k}<i style:background-image={img} style:--k={k}></i>{/each}
  </div>
{/snippet}
{#snippet cage()}
  <div class="cage" out:fly|global={{ y: -50, duration: 220 }}>
    {#each Array(9) as _, k}<i style:--k={k}></i>{/each}
  </div>
{/snippet}

<div class="table" class:manual class:hit={view.phase === 'chin'} bind:this={root}>
  <div class="felt" aria-hidden="true"></div>
  <div class="plate foe">
    <span class="who"><span class="mug"><Avatar recipe={session.rival.avatar} /></span><span class="display name">{session.rival.name}</span></span>
    {#if foe.powers.length || foe.shield}
      <span class="chips">
        {#each foe.powers as pw}<i class:used={pw.used}></i>{/each}
        {#if foe.shield}<b class="mini beat" in:scale={{ duration: 300, start: 0.2, easing: backOut }}><PowerIcon id="escudo" /></b>{/if}
      </span>
    {/if}
  </div>

  <div class="hand foehand" class:fog={foeFogged} class:lock={foeLocked} class:mix={mixed === 1}>
    {#each foe.hand as card, slot (slot)}
      <div class="slot" style:--i={slot}>
        {#each card ? [...foe.under[slot], card] : [] as c, k (c.id)}
          <div
            class="mover"
            style:--depth={foe.under[slot].length - k}
            in:receive={{ key: c.id, delay: view.phase === 'countdown' ? slot * 70 : 0 }}
            out:send={{ key: c.id }}
          >
            <div class="face"><Card card={c} back={foeFogged} /></div>
          </div>
        {/each}
      </div>
    {/each}
    {#if foeLocked}{@render cage()}{/if}
    {#if foeFogged}{@render fogbank()}{/if}
  </div>
  <div class="deck foedeck">
    {#if foe.deck.length}
      {#key foe.deck.length}<div class="bump"><Card back count={foe.deck.length} /></div>{/key}
    {/if}
  </div>

  <div class="center" class:glow class:eye={eyeOn} class:haze class:armed={selected !== null || (drag?.moved && !drag.done)}>
    {#each [0, 1] as const as i}
      <button class="pile" class:over={over === i} data-pile={i} onclick={() => tapPile(i)} aria-label="montón {i + 1}">
        {#key view.piles[i].length}<i class="ring"></i>{/key}
        {#each stacks[i] as card (card.id)}
          <div class="mover stacked" class:fake={card.id < 0} style:--tilt={lean(card.id)} in:receive={{ key: card.id }} out:leave>
            <div class="face"><Card {card} /></div>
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
              <path class="plaque" d="M30 22H170V78H30Z" stroke="#f3d88c" stroke-width="3" vector-effect="non-scaling-stroke" />
            </svg>
            <span class="goldtext">Chin</span>
            <kbd>{t.space}</kbd>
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

  <div class="seat">
    <div class="plate mine">
      <span class="who"><span class="mug"><Avatar recipe={app.settings.avatar} photo={app.photo} /></span><span class="display name">{app.name}</span></span>
    </div>
    <div class="powers">
      {#each me.powers as pw, index}
        <button
          class="power"
          class:used={pw.used}
          class:fresh={fresh === index && !pw.used}
          data-id={pw.id}
          style:--i={index}
          disabled={pw.used}
          title={i18n.power(pw.id).name + ': ' + i18n.power(pw.id).short}
          onclick={() => session.send({ type: 'power', index })}
        >
          <PowerIcon id={pw.id} still={pw.used} />
          <kbd>{'QWE'[index]}</kbd>
        </button>
      {/each}
    </div>
  </div>

  <div class="status">
    {#if me.shield}<span class="pill" in:scale={{ duration: 260, start: 0.4, easing: backOut }}><b class="mini"><PowerIcon id="escudo" /></b></span>{/if}
    {#if eyeOn}
      <span class="pill" in:scale={{ duration: 260, start: 0.4, easing: backOut }}
        ><b class="mini"><PowerIcon id="ojo" /></b><em style:width={left(me.eyeUntil, TIMING.eye)}></em></span
      >
    {/if}
  </div>

  <div class="hand myhand" class:lock={locked} class:fog={fogged} class:mix={mixed === 0}>
    {#each me.hand as card, slot (slot)}
      <div class="slot" data-slot={slot} class:selected={selected === slot} class:shake={shake === slot} style:--i={slot}>
        {#each card ? [...me.under[slot], card] : [] as c, k (c.id)}
          {@const held = drag?.id === c.id && drag.moved}
          <div
            class="mover mine"
            class:dragging={held && !drag!.done}
            class:dropped={held && drag!.done}
            style:--depth={me.under[slot].length - k}
            style:translate={held ? `${drag!.x}px ${drag!.y}px` : null}
            style:rotate={held ? `${drag!.rot}deg` : null}
            role="button"
            tabindex="-1"
            use:tilt
            onpointerdown={(e) => down(e, slot)}
            onpointermove={move}
            onpointerup={up}
            onpointercancel={cancel}
            in:receive={{ key: c.id, delay: view.phase === 'countdown' ? slot * 70 : 0 }}
            out:send={{ key: c.id }}
          >
            <div class="face"><Card card={c} back={fogged} /></div>
          </div>
        {/each}
        {#if me.under[slot].length}
          {#key me.under[slot].length}<span class="many display">×{me.under[slot].length + 1}</span>{/key}
        {/if}
        <kbd>{slot + 1}</kbd>
      </div>
    {/each}
    {#if locked}{@render cage()}{/if}
    {#if fogged}{@render fogbank()}{/if}
    <div class="notices">
      {#if locked}
        <div class="lockbar" in:scale={{ duration: 320, start: 2.4, easing: backOut }} out:fade={{ duration: 120 }}>
          <b class="mini"><PowerIcon id="cerrojo" /></b>
          <span class="display">{t.locked}</span>
          <em style:width={left(me.lockedUntil, TIMING.lock)}></em>
        </div>
      {/if}
      {#if fogged}
        <div class="lockbar mist" in:scale={{ duration: 320, start: 2.4, easing: backOut }} out:fade={{ duration: 120 }}>
          <b class="mini"><PowerIcon id="niebla" /></b>
          <span class="display">{i18n.power('niebla').name}</span>
          <em style:width={left(me.fogUntil, TIMING.fog)}></em>
        </div>
      {/if}
    </div>
  </div>
  <button
    class="deck mydeck"
    class:pulse={manual && me.deck.length > 0 && me.hand.includes(null)}
    disabled={!manual}
    onclick={() => session.send({ type: 'draw' })}
    aria-label="mazo"
  >
    {#if me.deck.length}
      {#key me.deck.length}<div class="bump"><Card back count={me.deck.length} /></div>{/key}
    {/if}
    {#if manual}<kbd>R</kbd>{/if}
  </button>

  <button class="pausebtn" onclick={() => session.pause(true)} aria-label={t.pause}>
    <svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="#f3d88c" /></svg>
  </button>

  {#if toast}
    {#key toast.n}
      <div class="toast" class:foe={toast.who === 1} in:scale={{ duration: 260, start: 0.7, easing: backOut }} out:fade={{ duration: 200 }}>
        <b class="mini big medal"><i class="rays"></i><PowerIcon id={toast.power} /></b>
        <div class="says">
          <strong class="display">{t.used(toast.who === 0 ? app.name : session.rival.name, i18n.power(toast.power).name)}</strong>
          <small>{toast.blocked ? t.blocked : i18n.power(toast.power).short}</small>
        </div>
      </div>
    {/key}
  {/if}

  {#if fx}
    {#key fx.n}
      <div class="fx" class:foe={fx.who === 1} style:--x0="{fx.x0}px" style:--y0="{fx.y0}px" style:--x1="{fx.x1}px" style:--y1="{fx.y1}px">
        <b class="shot"><PowerIcon id={fx.power} still /></b>
        <div class="boom">
          <i class="wave"></i><i class="wave late"></i>
          {#each Array(8) as _, k}<i class="spark" style:--a="{k * 45}deg"></i>{/each}
          {#if fx.blocked}
            <b class="guard"><PowerIcon id="escudo" still /></b>
          {:else if fx.power === 'estocada'}
            <i class="slash"></i>
          {:else if fx.power === 'ojo'}
            <i class="beam"></i>
          {/if}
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
      {#if c.shielded}<b class="mini big saved"><PowerIcon id="escudo" /></b>{/if}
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
  .table {
    --cw: calc(var(--u) * 16);
    --ch: calc(var(--cw) * 250 / 180);
    --r: calc(var(--cw) * 0.061);
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    grid-template-rows: auto 1fr auto;
    grid-template-areas:
      'foe foehand foedeck'
      'status center .'
      'seat myhand mydeck';
    padding: calc(var(--u) * 5) calc(var(--u) * 3) calc(var(--u) * 6.5);
    column-gap: calc(var(--u) * 5);
    row-gap: calc(var(--u) * 1);
    place-items: center;
  }
  .foehand,
  .foedeck {
    --cw: calc(var(--u) * 11.5);
    --ch: calc(var(--cw) * 250 / 180);
    --r: calc(var(--cw) * 0.061);
  }
  .center {
    --cw: calc(var(--u) * 18);
    --ch: calc(var(--cw) * 250 / 180);
    --r: calc(var(--cw) * 0.061);
  }

  /* Quién es quién */
  .plate {
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 0.6);
    align-items: center;
    padding: calc(var(--u) * 1.1) calc(var(--u) * 1.8);
    background: #2d2a23;
    border: calc(var(--u) * 0.25) solid var(--gold);
    box-shadow: inset 0 0 0 calc(var(--u) * 0.5) #2d2a23, inset 0 0 0 calc(var(--u) * 0.65) var(--gold-dim);
    max-width: 100%;
  }
  /*
   * Tapete: la superficie sobre la que se juega. Los tres están dibujados con degradados y ruido,
   * sin imágenes. Sobre un tapete el texto suelto vuelve a ser claro, sea cual sea el tema.
   */
  .felt {
    position: absolute;
    inset: calc(var(--u) * 1.6);
    border-radius: calc(var(--u) * 5);
    border: calc(var(--u) * 0.3) solid var(--gold-dim);
    box-shadow:
      inset 0 0 0 calc(var(--u) * 0.7) rgba(0, 0, 0, 0.35),
      inset 0 0 0 calc(var(--u) * 0.85) rgba(243, 216, 140, 0.35),
      inset 0 0 calc(var(--u) * 14) rgba(0, 0, 0, 0.55),
      0 calc(var(--u) * 1) calc(var(--u) * 4) rgba(0, 0, 0, 0.4);
    pointer-events: none;
    display: none;
    z-index: -1;
  }
  .table {
    isolation: isolate;
  }
  :global(:root:not([data-felt='ninguno'])) .table {
    --on-bg: #efe9d6;
    --on-bg-dim: #aa9762;
    --title-a: #ffffff;
    --title-b: #9c9c9c;
  }
  :global(:root:not([data-felt='ninguno'])) .felt {
    display: block;
  }
  :global(:root[data-felt='pano']) .felt {
    background:
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 -.12'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E"),
      radial-gradient(ellipse at 50% 45%, #2f7d55 0%, #1f5f3f 55%, #123f29 100%);
  }
  :global(:root[data-felt='madera']) .felt {
    background:
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.008 .22' numOctaves='3' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 .08 0 0 0 0 .03 0 0 0 0 0 0 0 0 1.5 -.5'/%3E%3C/filter%3E%3Crect width='600' height='300' filter='url(%23n)'/%3E%3C/svg%3E"),
      repeating-linear-gradient(90deg, transparent 0 calc(var(--u) * 26), rgba(0, 0, 0, 0.28) calc(var(--u) * 26) calc(var(--u) * 26.2)),
      linear-gradient(180deg, #8a5430 0%, #6f4022 50%, #5a321a 100%);
  }
  :global(:root[data-felt='marmol']) .felt {
    background:
      linear-gradient(118deg, transparent 21.6%, rgba(243, 216, 140, 0.34) 22%, transparent 22.5%, transparent 61.2%, rgba(243, 216, 140, 0.22) 61.5%, transparent 62%),
      linear-gradient(74deg, transparent 37.7%, rgba(245, 255, 212, 0.16) 38%, transparent 38.4%, transparent 79.6%, rgba(243, 216, 140, 0.26) 80%, transparent 80.5%),
      linear-gradient(151deg, transparent 47.8%, rgba(243, 216, 140, 0.14) 48%, transparent 48.3%),
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='700' height='500'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.005 .009' numOctaves='4' seed='11' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .75 0 0 0 0 .9 0 0 0 0 .82 0 0 0 .9 -.34'/%3E%3C/filter%3E%3Crect width='700' height='500' filter='url(%23n)'/%3E%3C/svg%3E"),
      radial-gradient(ellipse at 40% 35%, #26403a 0%, #142522 55%, #0a1412 100%);
  }
  /* Sin depender del color: el lado del rival se marca además con línea cortada. */
  :global(.nocolor) .foehand .face,
  :global(.nocolor) .foedeck .bump {
    outline-style: dashed;
  }
  /* Se apoya abajo de su fila: arriba a la izquierda queda libre para el botón de pausa. */
  .plate.foe {
    grid-area: foe;
    justify-self: end;
    align-self: end;
    border-color: var(--red);
  }
  .plate.mine {
    border-color: var(--green);
  }
  .who {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1);
    min-width: 0;
  }
  .who .mug {
    width: calc(var(--u) * 4.4);
    flex: none;
  }
  .name {
    font-size: calc(var(--u) * 1.9 * var(--ts));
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
    transition: background 0.2s;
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

  /* Manos */
  .hand {
    position: relative;
    display: flex;
    gap: calc(var(--u) * 2.4);
  }
  .foehand {
    grid-area: foehand;
    gap: calc(var(--u) * 1.8);
  }
  .myhand {
    grid-area: myhand;
  }
  .slot {
    position: relative;
    width: var(--cw);
    height: var(--ch);
    border-radius: var(--r);
    box-shadow: inset 0 0 0 calc(var(--u) * 0.2) rgba(243, 216, 140, 0.14);
    transition: translate 0.24s var(--spring);
  }
  .mover {
    position: absolute;
    inset: 0;
    border-radius: var(--r);
  }
  /* Cartas apiladas en la mano: las de abajo asoman por arriba de la visible. */
  .hand .mover {
    transform: translateY(calc(var(--u) * -1.3 * var(--depth, 0)));
  }
  .many {
    position: absolute;
    right: calc(var(--u) * -1);
    bottom: calc(var(--u) * -1);
    padding: calc(var(--u) * 0.5) calc(var(--u) * 0.8) calc(var(--u) * 0.2);
    font: 700 calc(var(--u) * 1.8) / 1 var(--num);
    color: #2d2a23;
    background: var(--gold);
    border-radius: calc(var(--u) * 0.4);
    pointer-events: none;
    z-index: 4;
    animation: bump 0.3s var(--spring);
  }
  /* La cara es lo que se inclina, flota y brilla; el `mover` es lo que viaja por la mesa. */
  .face {
    position: absolute;
    inset: 0;
    border-radius: var(--r);
    box-shadow: 0 calc(var(--u) * 0.5) calc(var(--u) * 1) rgba(0, 0, 0, 0.45);
    transform: perspective(calc(var(--cw) * 5)) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
    transition:
      transform 0.16s ease-out,
      box-shadow 0.2s;
  }
  .face::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(circle at var(--mx, 50%) var(--my, 0%), rgba(255, 246, 214, 0.3), transparent 60%);
    mix-blend-mode: screen;
    opacity: 0;
    transition: opacity 0.2s;
    pointer-events: none;
  }
  .foehand .face {
    outline: calc(var(--u) * 0.3) solid var(--red);
    animation: turn 0.34s backwards;
  }
  .myhand .face {
    outline: calc(var(--u) * 0.3) solid var(--green);
    animation:
      turn 0.34s backwards,
      float 4.2s ease-in-out calc(var(--i) * -1.1s) infinite;
  }
  @keyframes turn {
    from {
      transform: perspective(calc(var(--cw) * 5)) rotateY(-80deg);
    }
  }
  @keyframes float {
    0%,
    100% {
      translate: 0 calc(var(--u) * 0.25);
      rotate: -0.7deg;
    }
    50% {
      translate: 0 calc(var(--u) * -0.35);
      rotate: 0.7deg;
    }
  }
  /* Con Niebla las cartas se dan vuelta; al disiparse vuelven a girar solas (cambia la animación). */
  .foehand.fog .face {
    animation: veil 0.34s backwards;
  }
  .myhand.fog .face {
    animation:
      veil 0.34s backwards,
      float 4.2s ease-in-out calc(var(--i) * -1.1s) infinite;
  }
  @keyframes veil {
    from {
      transform: perspective(calc(var(--cw) * 5)) rotateY(80deg);
    }
  }
  .mover.mine {
    cursor: grab;
    touch-action: none;
    transition:
      translate 0.3s var(--spring),
      rotate 0.22s ease-out,
      scale 0.2s var(--spring);
  }
  @media (hover: hover) and (pointer: fine) {
    .mover.mine:hover:not(.dragging) {
      translate: 0 calc(var(--u) * -1.2);
      scale: 1.05;
      z-index: 2;
    }
    .mover.mine:hover .face::after {
      opacity: 1;
    }
    .mover.mine:hover .face {
      box-shadow: 0 calc(var(--u) * 1.6) calc(var(--u) * 2.4) rgba(0, 0, 0, 0.5);
    }
  }
  .mover.mine:active {
    scale: 0.97;
  }
  .mover.dragging {
    z-index: 30;
    cursor: grabbing;
    scale: 1.12;
    transition:
      rotate 0.22s ease-out,
      scale 0.2s var(--spring);
  }
  .mover.dropped {
    z-index: 30;
    transition: none;
  }
  .mover.dragging .face {
    box-shadow: 0 calc(var(--u) * 3) calc(var(--u) * 4) rgba(0, 0, 0, 0.55);
    animation: none;
  }
  .mover.dragging .face::after {
    opacity: 1;
  }
  .slot.selected {
    translate: 0 calc(var(--u) * -2.6);
  }
  .slot.selected .face {
    outline-color: var(--cream);
    box-shadow:
      0 0 calc(var(--u) * 2.5) rgba(245, 255, 212, 0.55),
      0 calc(var(--u) * 1.6) calc(var(--u) * 2.4) rgba(0, 0, 0, 0.5);
  }
  .slot.shake {
    animation: shake 0.3s;
  }
  @keyframes shake {
    20%,
    60% {
      transform: translateX(calc(var(--u) * -1)) rotate(-2deg);
    }
    40%,
    80% {
      transform: translateX(calc(var(--u) * 1)) rotate(2deg);
    }
  }
  .hand.lock .slot {
    filter: grayscale(0.7) brightness(0.65);
  }
  .hand.fog .slot {
    filter: brightness(0.8);
  }
  /* Barajar: las cartas saltan mientras cambian de lugar. */
  .hand.mix .slot {
    animation: hop 0.5s calc(var(--i) * 45ms) var(--spring);
  }
  @keyframes hop {
    30% {
      transform: translateY(calc(var(--u) * -3)) rotate(calc((var(--i) - 1.5) * 7deg));
    }
    65% {
      transform: translateY(calc(var(--u) * 0.6));
    }
  }
  /* Niebla del Lobby: un banco de bruma que entra por los costados y queda flotando sobre la mano. */
  .fogbank {
    position: absolute;
    inset: calc(var(--cw) * -0.55) calc(var(--cw) * -0.9);
    z-index: 6;
    overflow: hidden;
    pointer-events: none;
    -webkit-mask: radial-gradient(closest-side, #000 45%, transparent);
    mask: radial-gradient(closest-side, #000 45%, transparent);
    animation: roll 0.7s cubic-bezier(0.2, 0.8, 0.3, 1) backwards;
  }
  /* Tres capas de humo a distinta velocidad y sentido: la del fondo es lenta y densa, la de arriba fina y rápida. */
  .fogbank i {
    position: absolute;
    top: 0;
    left: 0;
    width: 200%;
    height: 100%;
    background-size: 50% 100%;
    animation: drift calc(16s - var(--k) * 4s) linear infinite;
  }
  .fogbank i:nth-child(2) {
    animation-direction: reverse;
  }
  @keyframes roll {
    from {
      opacity: 0;
      scale: 1.6 0.6;
    }
  }
  @keyframes drift {
    to {
      transform: translateX(-50%);
    }
  }
  /* Cerrojo: una reja que cae de golpe sobre la mano. */
  .cage {
    position: absolute;
    inset: calc(var(--cw) * -0.1) calc(var(--cw) * -0.12);
    z-index: 5;
    display: flex;
    justify-content: space-between;
    pointer-events: none;
  }
  .cage::before,
  .cage::after {
    content: '';
    position: absolute;
    left: calc(var(--cw) * -0.05);
    right: calc(var(--cw) * -0.05);
    height: calc(var(--cw) * 0.05);
    background: linear-gradient(180deg, #f3d88c, #6c5a40);
    box-shadow: 0 calc(var(--u) * 0.2) calc(var(--u) * 0.5) rgba(0, 0, 0, 0.6);
    animation: rail 0.25s 0.2s backwards;
  }
  .cage::before {
    top: 0;
  }
  .cage::after {
    bottom: 0;
  }
  .cage i {
    width: calc(var(--cw) * 0.045);
    background: linear-gradient(90deg, #6c5a40, #f3d88c 45%, #8d7d51);
    box-shadow: 0 0 calc(var(--u) * 0.5) rgba(0, 0, 0, 0.6);
    animation: drop 0.34s calc(var(--k) * 22ms) var(--spring) backwards;
  }
  @keyframes drop {
    from {
      translate: 0 -130%;
      opacity: 0;
    }
  }
  @keyframes rail {
    from {
      opacity: 0;
      scale: 0 1;
    }
  }
  .notices {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 0.8);
    pointer-events: none;
    z-index: 7;
  }
  .lockbar.mist {
    border-color: #a9c6e0;
    color: #cfdcea;
  }
  .lockbar.mist em {
    background: #a9c6e0;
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
    bottom: calc(var(--u) * -3.4);
    transform: translateX(-50%);
    display: none;
  }
  @media (hover: hover) and (pointer: fine) {
    kbd {
      display: block;
    }
  }

  /* Mazos */
  .deck {
    position: relative;
    width: var(--cw);
    height: var(--ch);
    border-radius: var(--r);
  }
  .deck::before,
  .deck::after {
    content: '';
    position: absolute;
    inset: 0;
    /* Cantos de las cartas apiladas: hueso con contorno de tinta, como la cara en pixel art. */
    background: #f3e9d0;
    border: calc(var(--u) * 0.2) solid #2a1c16;
    border-radius: inherit;
  }
  .deck::before {
    transform: translate(calc(var(--u) * 0.9), calc(var(--u) * 0.9));
  }
  .deck::after {
    transform: translate(calc(var(--u) * 0.45), calc(var(--u) * 0.45));
  }
  .deck:not(:has(svg))::before,
  .deck:not(:has(svg))::after {
    opacity: 0.25;
  }
  .foedeck {
    grid-area: foedeck;
    justify-self: start;
  }
  .mydeck {
    grid-area: mydeck;
    justify-self: start;
    cursor: default;
  }
  .bump {
    position: absolute;
    inset: 0;
    z-index: 1;
    border-radius: inherit;
    animation: bump 0.28s var(--spring);
  }
  .foedeck .bump {
    outline: calc(var(--u) * 0.3) solid var(--red);
  }
  .mydeck .bump {
    outline: calc(var(--u) * 0.3) solid var(--green);
  }
  @keyframes bump {
    from {
      scale: 1.07;
    }
  }
  .manual .mydeck {
    cursor: pointer;
  }
  .mydeck.pulse .bump {
    animation: pulse 0.9s infinite;
  }
  @keyframes pulse {
    50% {
      outline-color: var(--cream);
      box-shadow: 0 0 calc(var(--u) * 3) rgba(245, 255, 212, 0.6);
      scale: 1.04;
    }
  }

  /* Centro de la mesa */
  .center {
    grid-area: center;
    position: relative;
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 4);
    padding: calc(var(--u) * 2.5) calc(var(--u) * 6);
  }
  .center::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: calc(var(--u) * 3);
    background: rgba(8, 24, 22, 0.35);
    box-shadow:
      inset 0 0 0 calc(var(--u) * 0.15) rgba(243, 216, 140, 0.22),
      inset 0 0 calc(var(--u) * 6) rgba(0, 0, 0, 0.35);
  }
  .table.hit .center {
    animation: hit 0.5s;
  }
  @keyframes hit {
    10% {
      transform: translate(calc(var(--u) * -1.2), calc(var(--u) * 0.6)) rotate(-0.6deg);
    }
    30% {
      transform: translate(calc(var(--u) * 1), calc(var(--u) * -0.5)) rotate(0.5deg);
    }
    50% {
      transform: translate(calc(var(--u) * -0.6), calc(var(--u) * 0.3));
    }
    70% {
      transform: translate(calc(var(--u) * 0.3), 0);
    }
  }
  .pile {
    position: relative;
    width: var(--cw);
    height: var(--ch);
    border-radius: var(--r);
    box-shadow: inset 0 0 0 calc(var(--u) * 0.2) rgba(243, 216, 140, 0.2);
    transition: scale 0.2s var(--spring);
  }
  /* Zona de toque más grande que la carta, para soltar o tocar sin apuntar fino. */
  .pile::after {
    content: '';
    position: absolute;
    inset: calc(var(--u) * -3);
  }
  .center.armed .pile {
    box-shadow: 0 0 0 calc(var(--u) * 0.3) rgba(245, 255, 212, 0.55), 0 0 calc(var(--u) * 3) rgba(245, 255, 212, 0.3);
  }
  .pile.over {
    scale: 1.07;
  }
  @media (hover: hover) and (pointer: fine) {
    .center.armed .pile:hover {
      scale: 1.05;
    }
  }
  /* Onda que sale del montón cada vez que le cae una carta. */
  .ring {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: calc(var(--u) * 0.3) solid var(--gold);
    opacity: 0;
    pointer-events: none;
    animation: ring 0.5s 0.12s ease-out;
  }
  @keyframes ring {
    from {
      opacity: 0.8;
      scale: 1;
    }
    to {
      opacity: 0;
      scale: 1.28;
    }
  }
  .stacked {
    transform: rotate(var(--tilt));
    pointer-events: none;
  }
  .stacked .face {
    animation: land 0.36s var(--spring) backwards;
  }
  @keyframes land {
    from {
      scale: 1.2;
      box-shadow: 0 calc(var(--u) * 3) calc(var(--u) * 4) rgba(0, 0, 0, 0.5);
    }
  }
  /*
   * Espejismo que me tiraron: nadie lo anuncia. La carta falsa cae dándose vuelta, como una jugada
   * más, y un destello la recorre: es rápido, pero alcanza para reconocer el power up.
   */
  .stacked.fake .face {
    animation: mirage 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2) backwards;
  }
  .stacked.fake .face::after {
    background: linear-gradient(105deg, transparent 36%, rgba(255, 255, 255, 0.95) 50%, transparent 64%) no-repeat;
    background-size: 300% 100%;
    animation: glint 0.75s 0.18s ease-out backwards;
  }
  @keyframes mirage {
    from {
      transform: perspective(calc(var(--cw) * 5)) rotateY(-90deg) scale(1.14);
      filter: brightness(2.4) saturate(0.3);
    }
    55% {
      filter: brightness(1.5);
    }
  }
  @keyframes glint {
    from {
      opacity: 1;
      background-position: 100% 0;
    }
    70% {
      opacity: 1;
    }
    to {
      opacity: 0;
      background-position: 0% 0;
    }
  }
  .center.glow .pile {
    box-shadow: 0 0 calc(var(--u) * 4) calc(var(--u) * 1) rgba(243, 216, 140, 0.9);
    animation: alarm 0.42s ease-in-out infinite alternate;
  }
  @keyframes alarm {
    to {
      box-shadow: 0 0 calc(var(--u) * 7) calc(var(--u) * 2) rgba(255, 244, 200, 1);
    }
  }
  /* Ojo del Croupier activo: una luz recorre la mesa buscando coincidencias. */
  .center.eye::after,
  .center.haze::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: calc(var(--u) * 3);
    pointer-events: none;
  }
  .center.eye::after {
    background: linear-gradient(90deg, transparent, rgba(243, 216, 140, 0.2), transparent) no-repeat;
    background-size: 18% 100%;
    animation: scan 2.4s ease-in-out infinite alternate;
  }
  @keyframes scan {
    from {
      background-position: 0% 0;
    }
    to {
      background-position: 100% 0;
    }
  }
  /* Mi Espejismo sigue en pie: la mesa tiembla como aire caliente. */
  .center.haze::after {
    background: repeating-linear-gradient(0deg, transparent 0 calc(var(--u) * 1.2), rgba(199, 80, 92, 0.09) calc(var(--u) * 1.2) calc(var(--u) * 2.4));
    animation: heat 0.7s linear infinite;
  }
  .center.haze .pile {
    animation: wobble 0.5s ease-in-out infinite alternate;
  }
  @keyframes heat {
    to {
      background-position: 0 calc(var(--u) * 2.4);
    }
  }
  @keyframes wobble {
    from {
      transform: skewX(-1.6deg);
    }
    to {
      transform: skewX(1.6deg);
    }
  }
  .needs {
    position: absolute;
    left: 50%;
    top: calc(100% + var(--u) * 1.2);
    transform: translateX(-50%);
    white-space: nowrap;
    font-size: calc(var(--u) * 1.7 * var(--ts));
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
    font-size: calc(var(--u) * 3.6);
    display: grid;
    place-items: center;
    transition:
      scale 0.16s var(--spring),
      filter 0.16s;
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
    margin-right: -0.2em;
  }
  .chinbtn kbd {
    bottom: calc(var(--u) * -1.6);
  }
  .plaque {
    fill: var(--ink);
    transition: fill 0.16s;
  }
  /* Al apuntarlo o apretarlo la placa se enciende: dorada, con la palabra en oscuro. */
  @media (hover: hover) and (pointer: fine) {
    .chinbtn:hover {
      scale: 1.06;
    }
    .chinbtn:hover .plaque {
      fill: var(--gold);
    }
    .chinbtn:hover span {
      background: none;
      color: var(--ink);
    }
  }
  .chinbtn:active {
    scale: 0.9;
  }
  .chinbtn:active .plaque {
    fill: var(--gold);
  }
  .chinbtn:active span {
    background: none;
    color: var(--ink);
  }
  .stall {
    position: absolute;
    top: calc(100% + var(--u) * 2.6);
    left: 50%;
    translate: -50% 0;
    padding: calc(var(--u) * 0.6) calc(var(--u) * 1.6);
    background: rgba(20, 18, 14, 0.9);
    border: calc(var(--u) * 0.15) solid var(--gold-dim);
    text-align: center;
    white-space: nowrap;
    color: var(--gold);
    font-size: calc(var(--u) * 2 * var(--ts));
    z-index: 4;
  }
  .stall small {
    display: block;
    font-size: calc(var(--u) * 1.7 * var(--ts));
    color: #efe9d6;
  }

  /* Mi lado: nombre y power ups */
  .seat {
    grid-area: seat;
    justify-self: end;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 2.2);
  }
  .powers {
    display: flex;
    gap: calc(var(--u) * 1.6);
  }
  .power {
    position: relative;
    width: calc(var(--u) * 7.6);
    height: calc(var(--u) * 7.6);
    border-radius: 50%;
    border: calc(var(--u) * 0.25) solid var(--gold);
    transition:
      scale 0.18s var(--spring),
      translate 0.18s var(--spring),
      opacity 0.3s,
      filter 0.3s;
    animation:
      arrive 0.5s calc(0.25s + var(--i) * 0.1s) var(--spring) backwards,
      bob 2.8s ease-in-out calc(var(--i) * -0.9s) infinite;
  }
  /* Aro de luz que gira alrededor de cada power up disponible. */
  .power::before {
    content: '';
    position: absolute;
    inset: calc(var(--u) * -0.9);
    border-radius: 50%;
    background: conic-gradient(transparent 0 55%, var(--gold) 85%, #fff 94%, transparent);
    -webkit-mask: radial-gradient(closest-side, transparent calc(100% - var(--u) * 0.5), #000 calc(100% - var(--u) * 0.45));
    mask: radial-gradient(closest-side, transparent calc(100% - var(--u) * 0.5), #000 calc(100% - var(--u) * 0.45));
    animation: spin 2.2s linear calc(var(--i) * -0.7s) infinite;
    pointer-events: none;
  }
  .power.used::before {
    display: none;
  }
  /* Recuperado con un Chin: reaparece con un fogonazo cuando se va el cartel del Chin. */
  .power.fresh {
    animation:
      regain 0.9s 2.3s var(--spring) backwards,
      bob 2.8s ease-in-out calc(var(--i) * -0.9s) infinite;
  }
  @keyframes regain {
    from {
      scale: 0;
      rotate: -200deg;
      filter: brightness(3);
      box-shadow: 0 0 calc(var(--u) * 6) calc(var(--u) * 2) rgba(255, 244, 200, 1);
    }
    55% {
      scale: 1.35;
      filter: brightness(1.9);
      box-shadow: 0 0 calc(var(--u) * 5) calc(var(--u) * 1.5) rgba(243, 216, 140, 0.9);
    }
  }
  .power.used::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: calc(var(--u) * 0.5) solid var(--gold);
    opacity: 0;
    animation: wave 0.5s ease-out;
  }
  @keyframes arrive {
    from {
      scale: 0;
      rotate: -140deg;
    }
  }
  @keyframes bob {
    50% {
      transform: translateY(calc(var(--u) * -0.7));
    }
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  @media (hover: hover) and (pointer: fine) {
    .power:hover:not(:disabled) {
      scale: 1.1;
      translate: 0 calc(var(--u) * -0.6);
      box-shadow: 0 0 calc(var(--u) * 2) rgba(243, 216, 140, 0.5);
    }
  }
  .power:active:not(:disabled) {
    scale: 0.88;
  }
  .power.used {
    opacity: 0.25;
    filter: grayscale(1);
    cursor: default;
    animation: spend 0.4s;
  }
  @keyframes spend {
    from {
      scale: 1.35;
      opacity: 1;
      filter: brightness(1.8);
    }
  }
  .status {
    grid-area: status;
    justify-self: end;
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
  .pill {
    animation: aura 1.5s ease-in-out infinite;
  }
  @keyframes aura {
    50% {
      box-shadow: 0 0 calc(var(--u) * 2.4) rgba(243, 216, 140, 0.75);
    }
  }
  .beat {
    animation: beat 1.2s ease-in-out infinite;
  }
  @keyframes beat {
    50% {
      scale: 1.25;
    }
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
    --tint: var(--green);
    background:
      linear-gradient(110deg, transparent 40%, rgba(243, 216, 140, 0.3) 50%, transparent 60%) 0 0 / 250% 100% no-repeat,
      rgba(26, 24, 19, 0.95);
    border: calc(var(--u) * 0.25) solid var(--tint);
    box-shadow: 0 0 calc(var(--u) * 3) color-mix(in srgb, var(--tint) 55%, transparent);
    z-index: 20;
    pointer-events: none;
    animation: sheen 0.9s 0.2s backwards;
  }
  .toast.foe {
    --tint: var(--red);
  }
  @keyframes sheen {
    from {
      background-position:
        100% 0,
        0 0;
    }
  }
  .medal {
    position: relative;
    isolation: isolate;
    animation: medal 0.55s var(--spring) backwards;
  }
  @keyframes medal {
    from {
      scale: 0;
      rotate: -200deg;
    }
  }
  .rays {
    position: absolute;
    inset: -45%;
    z-index: -1;
    border-radius: 50%;
    background: repeating-conic-gradient(color-mix(in srgb, var(--tint) 45%, var(--gold)) 0 9deg, transparent 9deg 30deg);
    -webkit-mask: radial-gradient(closest-side, #000 50%, transparent);
    mask: radial-gradient(closest-side, #000 50%, transparent);
    animation: spin 5s linear infinite;
  }
  .says {
    animation: rise 0.35s 0.12s var(--spring) backwards;
  }

  /* El power up viaja como un proyectil desde quien lo usa y estalla donde pega. */
  .fx {
    --tint: var(--green);
    position: absolute;
    left: 0;
    top: 0;
    z-index: 25;
    pointer-events: none;
  }
  .fx.foe {
    --tint: var(--red);
  }
  .shot {
    position: absolute;
    width: calc(var(--u) * 7);
    height: calc(var(--u) * 7);
    margin: calc(var(--u) * -3.5);
    border-radius: 50%;
    box-shadow:
      0 0 0 calc(var(--u) * 0.3) var(--gold),
      0 0 calc(var(--u) * 3) calc(var(--u) * 0.8) var(--tint);
    animation: shot 0.34s cubic-bezier(0.5, 0, 0.9, 0.7) both;
  }
  @keyframes shot {
    from {
      translate: var(--x0) var(--y0);
      scale: 0.7;
      rotate: -240deg;
    }
    80% {
      opacity: 1;
    }
    to {
      translate: var(--x1) var(--y1);
      scale: 1.7;
      opacity: 0;
    }
  }
  .boom {
    position: absolute;
    left: var(--x1);
    top: var(--y1);
  }
  .wave {
    position: absolute;
    width: calc(var(--u) * 10);
    height: calc(var(--u) * 10);
    margin: calc(var(--u) * -5);
    border-radius: 50%;
    border: calc(var(--u) * 0.5) solid var(--gold);
    opacity: 0;
    animation: wave 0.55s 0.28s ease-out;
  }
  .wave.late {
    border-color: var(--tint);
    animation-delay: 0.4s;
  }
  @keyframes wave {
    from {
      opacity: 0.9;
      scale: 0.3;
    }
    to {
      opacity: 0;
      scale: 2.6;
    }
  }
  .spark {
    position: absolute;
    width: calc(var(--u) * 1.2);
    height: calc(var(--u) * 1.2);
    margin: calc(var(--u) * -0.6);
    background: var(--gold);
    rotate: var(--a);
    opacity: 0;
    animation: spark 0.5s 0.3s ease-out;
  }
  @keyframes spark {
    from {
      opacity: 1;
      transform: translateY(calc(var(--u) * -2)) rotate(45deg);
    }
    to {
      opacity: 0;
      transform: translateY(calc(var(--u) * -14)) rotate(45deg) scale(0.2);
    }
  }
  /* Estocada: un tajo que cruza el centro. */
  .slash {
    position: absolute;
    width: calc(var(--u) * 60);
    height: calc(var(--u) * 1.2);
    margin: calc(var(--u) * -0.6) calc(var(--u) * -30);
    border-radius: 50%;
    background: linear-gradient(90deg, transparent, #fff 30%, #a9cfe0 70%, transparent);
    filter: drop-shadow(0 0 calc(var(--u) * 1) #a9cfe0);
    rotate: -18deg;
    opacity: 0;
    animation: slash 0.42s 0.26s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  @keyframes slash {
    0% {
      opacity: 1;
      clip-path: inset(0 100% 0 0);
    }
    45% {
      opacity: 1;
      clip-path: inset(0 0 0 0);
    }
    100% {
      opacity: 0;
      clip-path: inset(0 0 0 100%);
    }
  }
  /* Ojo del Croupier: un barrido de luz al activarse. */
  .beam {
    position: absolute;
    width: calc(var(--u) * 1);
    height: calc(var(--u) * 30);
    margin: calc(var(--u) * -15) calc(var(--u) * -0.5);
    background: linear-gradient(180deg, transparent, var(--gold), transparent);
    box-shadow: 0 0 calc(var(--u) * 3) var(--gold);
    opacity: 0;
    animation: beam 0.7s 0.28s ease-in-out;
  }
  @keyframes beam {
    from {
      opacity: 1;
      translate: calc(var(--u) * -34) 0;
    }
    80% {
      opacity: 1;
    }
    to {
      opacity: 0;
      translate: calc(var(--u) * 34) 0;
    }
  }
  /* El Escudo frena el golpe. */
  .guard,
  .saved {
    animation: guard 0.8s 0.26s var(--spring) backwards;
  }
  .guard {
    position: absolute;
    width: calc(var(--u) * 12);
    height: calc(var(--u) * 12);
    margin: calc(var(--u) * -6);
    animation-fill-mode: both;
  }
  @keyframes guard {
    0% {
      opacity: 0;
      scale: 0.3;
    }
    25% {
      opacity: 1;
      scale: 1.3;
    }
    70% {
      opacity: 1;
      scale: 1;
    }
    100% {
      opacity: 0;
      scale: 1.6;
    }
  }
  .saved {
    animation-name: medal;
    animation-duration: 0.55s;
  }
  @media (prefers-reduced-motion: reduce) {
    .power,
    .power::before,
    .pill,
    .beat,
    .rays,
    .fogbank i,
    .fogbank,
    .center.eye::after,
    .center.haze::after,
    .center.haze .pile,
    .center.glow .pile,
    .stacked.fake .face {
      animation: none;
    }
    .fx {
      display: none;
    }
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
    animation: rise 0.4s 0.12s var(--spring) backwards;
  }
  .sub {
    margin: 0;
    font-size: calc(var(--u) * 2.2 * var(--ts));
    color: var(--cream);
    max-width: 92%;
    animation: rise 0.4s 0.22s var(--spring) backwards;
  }
  .regain {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.2);
    color: var(--gold);
    animation-delay: 0.34s;
  }
  @keyframes rise {
    from {
      opacity: 0;
      translate: 0 calc(var(--u) * 3);
    }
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

  /* Celular: todo en una columna, con lo que se toca (Chin, power ups, mano) en la mitad de abajo. */
  @media (orientation: portrait) {
    .table {
      --cw: calc(var(--u) * 19);
      grid-template-columns: 1fr auto;
      grid-template-areas:
        'foe foe'
        'foehand foedeck'
        'center center'
        'seat mydeck'
        'myhand myhand';
      grid-template-rows: repeat(5, auto);
      align-content: space-evenly;
      padding: calc(var(--u) * 3) calc(var(--u) * 4) calc(var(--u) * 5);
      gap: calc(var(--u) * 2.5);
    }
    .plate {
      flex-direction: row;
      gap: calc(var(--u) * 2);
      padding: calc(var(--u) * 1) calc(var(--u) * 2.4);
    }
    .plate.foe {
      justify-self: center;
      align-self: center;
    }
    .name {
      font-size: calc(var(--u) * 2.6 * var(--ts));
      max-width: calc(var(--u) * 48);
    }
    .hand {
      gap: calc(var(--u) * 2);
    }
    .foehand,
    .foedeck,
    .mydeck {
      --cw: calc(var(--u) * 13);
      --ch: calc(var(--cw) * 250 / 180);
      --r: calc(var(--cw) * 0.061);
    }
    .foehand {
      justify-self: start;
      gap: calc(var(--u) * 1.6);
    }
    .foedeck,
    .mydeck {
      justify-self: end;
      margin-right: calc(var(--u) * 1);
    }
    .center {
      --cw: calc(var(--u) * 25);
      --ch: calc(var(--cw) * 250 / 180);
      --r: calc(var(--cw) * 0.061);
      display: grid;
      grid-template-columns: auto auto;
      grid-template-areas: 'a b' 'chin chin';
      justify-content: center;
      gap: calc(var(--u) * 3) calc(var(--u) * 7);
      padding: calc(var(--u) * 3) calc(var(--u) * 5);
      justify-self: stretch;
    }
    .pile:first-child {
      grid-area: a;
    }
    .pile:last-child {
      grid-area: b;
    }
    .mid {
      grid-area: chin;
    }
    .chinbtn {
      width: calc(var(--u) * 62);
      height: calc(var(--u) * 13);
      font-size: calc(var(--u) * 5);
    }
    .seat {
      justify-self: start;
      align-items: flex-start;
      gap: calc(var(--u) * 1.6);
    }
    .powers {
      gap: calc(var(--u) * 2.5);
    }
    .power {
      width: calc(var(--u) * 12);
      height: calc(var(--u) * 12);
    }
    .status {
      position: absolute;
      right: calc(var(--u) * 4);
      top: calc(var(--u) * 3);
      flex-direction: row;
    }
    .pill .mini {
      width: calc(var(--u) * 6);
      height: calc(var(--u) * 6);
    }
    .pausebtn {
      width: calc(var(--u) * 8);
      height: calc(var(--u) * 8);
    }
    .toast {
      left: 50%;
      right: auto;
      top: calc(var(--u) * 14);
      translate: -50% 0;
      width: calc(var(--u) * 80);
    }
    .toast strong,
    .toast small {
      font-size: calc(var(--u) * 2.6 * var(--ts));
    }
    .mini.big {
      width: calc(var(--u) * 10);
      height: calc(var(--u) * 10);
    }
    .needs {
      font-size: calc(var(--u) * 2.4 * var(--ts));
      top: auto;
      bottom: calc(100% + var(--u) * 0.6);
    }
    .stall {
      top: auto;
      bottom: calc(100% + var(--u) * 4);
      font-size: calc(var(--u) * 3 * var(--ts));
      background: rgba(20, 18, 14, 0.92);
      border: calc(var(--u) * 0.2) solid var(--gold-dim);
      padding: calc(var(--u) * 1) calc(var(--u) * 2.5);
    }
    .stall small {
      font-size: calc(var(--u) * 2.3 * var(--ts));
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
      font-size: calc(var(--u) * 3 * var(--ts));
    }
    .menu {
      min-width: 0;
      width: calc(var(--u) * 80);
    }
    .row {
      flex-direction: column;
    }
    .vol {
      font-size: calc(var(--u) * 3 * var(--ts));
    }
    .vol input {
      width: calc(var(--u) * 40);
    }
  }
</style>
