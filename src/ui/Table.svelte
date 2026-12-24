<!--
  Table: the Partida on a wooden table seen in perspective (S17). It fills whatever room it is given: the table
  surface is drawn by table/Surface.svelte, and table/layout.ts says where each card lies on it for that size. The
  person's Mano is nearest and largest, the Rival's far away and face up, and every card's sides run to the same
  vanishing point. It goes inside a fluid Shell (see screens/Play.svelte).

  The engine drives everything through the session (src/game/session.svelte.ts): this file only draws the view,
  turns pointer and keyboard input into orders, and animates what changed.

  Selector contract. The lesson guide (Tutor.svelte) and the flights look pieces up by class, so these names stay:
    .mydeck .foedeck          the two Mazos
    .myhand .foehand          the two hands; `.myhand .slot[data-slot]` is each position of yours (a drop target)
    .center                   the box around the two Montones; `.pile[data-pile]` is each one (a drop target)
    .plate.mine .plate.foe    who is who (name and portrait)
    .chinbtn                  the Chin button
    .power[data-id]           each of your power ups

  Every one of those is a flat box on screen, so it measures where it looks. Only the drawing inside (`.face`) is
  bent onto the table, and it takes the pointer on its real outline.

  Props
    onquit    leave the Partida (from the pause menu).
    reserve   CSS px to keep free at the top, for the lesson guide.
-->
<script lang="ts">
  import type { TransitionConfig } from 'svelte/transition';
  import { canStack, isJoker, neededValues, visibleTops } from '../engine/rules';
  import { POWER_KIND, TIMING, type Card as CardT, type PowerId } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';
  import PowerIcon from './PowerIcon.svelte';
  import Icon from './atoms/Icon.svelte';
  import Portrait from './atoms/Portrait.svelte';
  import chopp from '../assets/pixel/scenery/props/chopp.svg';
  import ashtray from '../assets/pixel/scenery/props/cenicero.svg';
  import PauseMenu from './table/PauseMenu.svelte';
  import { PAUSE_ICON } from './table/art';
  import { CHIN_BEATS, chinLit, chinScene } from './table/chin';
  import ChinButton from './table/ChinButton.svelte';
  import ChinToast from './table/ChinToast.svelte';
  import { carry, fly, offset, place, snap } from './table/flight';
  import { actionFor, HAND_KEYS, keyLabel, noticeSide, POWER_KEYS } from './table/keys';
  import { faceMatrix, pileFan, stackLift, stackRise, tableLayout, type Lying, type Place } from './table/layout';
  import Surface from './table/Surface.svelte';
  import cloud from './table/humo-cloud.svg';

  let { onquit, reserve = 0 }: { onquit: () => void; reserve?: number } = $props();

  const t = $derived(i18n.t);
  const view = $derived(session.view!);
  const me = $derived(view.players[0]);
  const foe = $derived(view.players[1]);
  const now = $derived(session.now);
  const manual = $derived(view.options.refill === 'manual');

  const extra = $derived(t.table);

  /** With "reduce motion" nothing travels: cards and banners are simply there. */
  const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NONE: TransitionConfig = { duration: 0 };

  const deckOf = (who: 0 | 1) => document.querySelector(who === 0 ? '.mydeck' : '.foedeck');

  /** A card that shows up without coming from another part of the table comes out of its owner's Mazo. */
  function deal(node: Element, params: { delay?: number }, intro: boolean): TransitionConfig {
    // The fake card of the Espejismo does not travel: it turns up in place (see `.fake` in the styles).
    if (!intro || still() || node.classList.contains('fake')) return NONE;
    const pile = (node.closest('.pile') as HTMLElement | null)?.dataset.pile;
    const deck = deckOf(pile ? (Number(pile) as 0 | 1) : node.closest('.myhand') ? 0 : 1);
    if (!deck) return NONE;
    const { dx, dy, scale } = offset(deck, node);
    return fly(dx, dy, { scale, delay: params.delay });
  }
  const [carryOut, carryIn] = carry(deal);
  /** Hand to Montón, hand to hand (Apilar): the card flies from where it was. */
  const send = (node: Element, params: { key: number }) => (still() ? NONE : carryOut(node, params));
  const receive = (node: Element, params: { key: number; delay?: number }) => (still() ? NONE : carryIn(node, params));

  /** Who takes the cards of a Montón that leave it for a Mazo. */
  let taker: 0 | 1 | null = null;
  /** The Montones of a Chin have already gone, with the cinematic: their cards just leave. */
  let swept = false;
  $effect(() => {
    if (session.chin) swept = true;
  });
  function leave(node: Element): TransitionConfig {
    // An Estocada that just landed: the cards of the Montón fly to the Mazo of whoever gets them.
    const n = session.notice;
    if (n && n.n !== seen && n.power === 'estocada' && !n.blocked) taker = n.who === 0 ? 1 : 0;
    const deck = taker === null ? null : deckOf(taker);
    const gone = swept;
    setTimeout(() => {
      taker = null;
      swept = false;
    });
    if (gone || still()) return NONE;
    if (!deck && node.classList.contains('fake')) {
      // The Espejismo goes out with a blink, so it shows that the card was never there.
      return { duration: 240, css: (t) => `opacity: ${Math.floor(t * 4) % 2 ? 0 : 1}` };
    }
    if (!deck) return NONE;
    const { dx, dy, scale } = offset(deck, node);
    return fly(dx, dy, { scale, duration: 280, arc: false });
  }
  /** A power up pop-up comes in from its side of the table and leaves the same way, in held frames. */
  function popup(node: Element, { side }: { side: 'left' | 'right' }): TransitionConfig {
    if (still()) return NONE;
    const way = side === 'left' ? -1 : 1;
    return {
      duration: 220,
      css: (t) => `translate: ${snap(way * (1 - Math.floor(t * 5 + 0.001) / 5) * node.getBoundingClientRect().width)}px -50%`,
    };
  }

  let selected = $state<number | null>(null);
  /** The card being dragged: where the pointer went down and how far the card has moved since. */
  let drag = $state<{ id: number; slot: number; sx: number; sy: number; x: number; y: number; moved: boolean; done: boolean } | null>(null);
  let over = $state<number | null>(null);
  let shake = $state<number | null>(null);
  let confirmQuit = $state(false);
  let toast = $state<typeof session.notice>(null);
  let root = $state<HTMLElement>();
  /** The power up just used, crossing the table from who used it to where it lands. Pixels from the root. */
  let fx = $state<{ n: number; power: PowerId; who: 0 | 1; blocked: boolean; x0: number; y0: number; dx: number; dy: number } | null>(null);
  /** The hand that Barajar just shuffled. */
  let mixed = $state<0 | 1 | null>(null);
  /** My power up just recovered with a Chin: it shows its mark until the table is cleared. */
  let fresh = $state<number | null>(null);
  let seen = 0;

  /** Where each power up lands: on who suffers it, on who uses it or on a Montón. */
  function aim(n: NonNullable<typeof session.notice>): Element | null {
    const victim = n.who === 0 ? 1 : 0;
    // On the portrait of the chip, so the name beside it stays readable.
    const plate = (who: 0 | 1) => root!.querySelector(`${who === 0 ? '.plate.mine' : '.plate.foe'} .avatar-frame`);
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
        // A Montón, on the user's side: the middle of the table is the Chin button.
        return root!.querySelector(`.pile[data-pile="${n.who === 0 ? 1 : 0}"]`);
    }
  }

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
      const [a, b] = [from, to].map((el) => place(el, root!));
      // The shot takes five held frames, so the way is rounded to five whole pixels per frame.
      const whole = (v: number) => Math.round(v / 5) * 5;
      fx = { ...n, x0: snap(a.x), y0: snap(a.y), dx: whole(b.x - a.x), dy: whole(b.y - a.y) };
    }
    const ids = [setTimeout(() => (toast = null), 3000), setTimeout(() => (fx = null), 1300), setTimeout(() => (mixed = null), 700)];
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

  /** What is drawn on each Montón: the last cards and, under an Espejismo, the fake one on top. */
  const stacks = $derived.by(() => {
    const tops = visibleTops(view, 0);
    return view.piles.map((pile, i) => {
      const cards: CardT[] = pile.slice(-4);
      const top = tops[i];
      if (top && top.id < 0) cards.push(top);
      return cards;
    });
  });
  const needs = $derived(
    view.piles.map((pile) => (pile.length && isJoker(pile[pile.length - 1]) ? neededValues(pile) : undefined)),
  );
  const eyeOn = $derived(now < me.eyeUntil);
  /** The button turns gold on a match; the Montones themselves only light up under the Ojo del Timbero. */
  const lit = $derived(chinLit(view, now));
  const glow = $derived(eyeOn && lit);

  /* --- the Chin in course: what the cinematic says and where the Montones go --- */
  const call = $derived(view.phase === 'chin' ? session.chin : null);
  const scene = $derived(call && chinScene(call));
  const nameOf = (who: 0 | 1) => (who === 0 ? app.name : session.rival.name);
  const lines = $derived(
    call && {
      call: call.ok ? t.chinCalled(nameOf(call.p)) : t.chinWrong(nameOf(call.p)),
      take: call.shielded ? t.shieldSaved(nameOf(call.taker)) : t.takesPiles(nameOf(call.taker)),
    },
  );
  const recovered = $derived.by(() => {
    const r = session.regain;
    if (!call || !r) return null;
    return r.who === 0
      ? { text: t.recovers(nameOf(0), powerName(r.power)), power: r.power }
      : { text: t.recoversOne(nameOf(1)), power: null };
  });
  const locked = $derived(now < me.lockedUntil);
  const fogged = $derived(now < me.fogUntil);
  const foeFogged = $derived(now < foe.fogUntil);
  const foeLocked = $derived(now < foe.lockedUntil);
  /** My Espejismo is still fooling the Rival. */
  const haze = $derived(!!foe.mirage && now < foe.mirage.until);
  const count = (until: number) => Math.max(1, Math.ceil((until - now) / 1000));
  const powerName = (id: PowerId) => i18n.power(id).name;

  function play(slot: number, pile: 0 | 1) {
    session.send({ type: 'play', slot, pile });
    selected = null;
  }

  /** Choose a card; if another one of the same value is already chosen, they stack. */
  function pick(slot: number) {
    if (selected !== null && canStack(me, selected, slot)) {
      session.send({ type: 'stack', from: selected, to: slot });
      selected = null;
    } else selected = selected === slot || !me.hand[slot] ? null : slot;
  }

  function boxAt(x: number, y: number, attr: 'slot' | 'pile', except?: number): number | null {
    for (const el of document.elementsFromPoint(x, y)) {
      const found = el.closest<HTMLElement>(`[data-${attr}]`)?.dataset[attr];
      if (found !== undefined && Number(found) !== except) return Number(found);
    }
    return null;
  }
  const slotAt = (x: number, y: number, except: number) => boxAt(x, y, 'slot', except);
  const pileAt = (x: number, y: number) => boxAt(x, y, 'pile') as 0 | 1 | null;
  function down(e: PointerEvent, slot: number) {
    const card = me.hand[slot];
    if (!card || e.button > 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag = { id: card.id, slot, sx: e.clientX, sy: e.clientY, x: 0, y: 0, moved: false, done: false };
  }
  function move(e: PointerEvent) {
    if (!drag || drag.done) return;
    drag.x = snap(e.clientX - drag.sx);
    drag.y = snap(e.clientY - drag.sy);
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 10) drag.moved = true;
    if (drag.moved) over = pileAt(e.clientX, e.clientY);
  }
  function up(e: PointerEvent) {
    if (!drag || drag.done) return;
    const d = drag;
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
      // Dropped on another card of the hand: they stack if they are worth the same.
      session.send({ type: 'stack', from: d.slot, to: other });
      selected = null;
    }
    if (other !== null || me.hand[d.slot]?.id === d.id) {
      drag = null;
      return;
    }
    // The play went in: the card stays where it was dropped while it flies to the Montón.
    d.done = true;
    setTimeout(() => drag === d && (drag = null), 320);
  }
  function cancel() {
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
    const action = actionFor(k);
    if (!action) return;
    if (action.type === 'pick') pick(action.slot);
    else if (action.type === 'play') {
      if (selected === null) return;
      play(selected, action.pile);
    } else session.send(action);
    e.preventDefault();
  }

  function autoPause() {
    if (document.hidden && session.running) session.pause(true);
  }
  $effect(() => {
    if (!session.paused) confirmQuit = false;
  });

  /* --- where things go: measured, then laid out by table/layout.ts --- */
  /** The whole table (bleeds to the edges of the screen) and the part of it inside the safe areas. */
  let fullW = $state(0);
  let fullH = $state(0);
  let safeW = $state(0);
  let safeH = $state(0);
  let safe = $state<HTMLElement>();
  const art = $derived.by(() => {
    void fullW;
    void fullH;
    return (root && Number(getComputedStyle(root).getPropertyValue('--art'))) || 1;
  });
  const lay = $derived(
    tableLayout({ w: safeW || 390, h: safeH || 844, art, reserve, powers: me.powers.length, big: !!session.tutor }),
  );
  /* Plates beyond the hands on a phone; over them on a wide screen or under the lesson guide, which has that room. */
  const plateBeside = $derived(!lay.wide && !reserve);
  const inset = $derived.by(() => {
    void safeW;
    void safeH;
    return { x: safe?.offsetLeft ?? 0, y: safe?.offsetTop ?? 0 };
  });

  const around = (boxes: Place[]): Place => {
    const x = Math.min(...boxes.map((b) => b.x));
    const y = Math.min(...boxes.map((b) => b.y));
    return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
  };
  const myArea = $derived(around(lay.hand));
  const foeArea = $derived(around(lay.foeHand));
  const centre = $derived(around(lay.piles));

  const box = (p: Place, origin: { x: number; y: number } = { x: 0, y: 0 }) =>
    `left:${p.x - origin.x}px;top:${p.y - origin.y}px;width:${p.w}px;height:${p.h}px`;

  /** The count under a Mazo: a narrow one only has room for the number, its accessible name says the rest. */
  const deckTag = (count: number, p: Place) => (p.w < 64 ? count : extra.deck(count));

  /** The Rival's hand, and how many cards lie on each of its stacks: its picture hides them from a screen reader. */
  const foeHandLabel = $derived(
    [extra.rivalHand, ...foe.under.filter((u) => u.length).map((u) => extra.stacked(u.length + 1))].join('. '),
  );
  /** A card `k` of a position with `under` cards beneath its top one (which is `k === under`). */
  const lifted = (k: number, under: number, p: Place) => (k < under ? -snap(stackLift(k, under, p.h)) : 0);

  /** The card art, drawn at a whole multiple of its own size and then laid on the table. */
  function face(p: Lying) {
    const k = Math.max(1, Math.ceil(p.w / 72 - 0.2));
    const [w, h] = [72 * k, 100 * k];
    return `width:${w}px;height:${h}px;transform:matrix3d(${faceMatrix(p, w, h).join(',')})`;
  }
</script>

<!-- From three cards on a position, the edges are too thin to count: the number is written on the stack. -->
{#snippet stackCount(under: number, p: Lying)}
  {#if under > 1}
    <span
      class="tag tb-tag tb-stackn"
      role="img"
      aria-label={extra.stacked(under + 1)}
      style="top:{-snap(stackRise(under, p.h))}px;right:{p.w - p.tr + 2}px">x{under + 1}</span
    >
  {/if}
{/snippet}

<svelte:window onkeydown={key} />
<svelte:document onvisibilitychange={autoPause} />

<div
  class="tb"
  class:tb--tutor={!!session.tutor}
  class:tb--wide={lay.wide}
  class:is-chin={!!scene}
  class:is-paused={session.paused}
  bind:this={root}
  bind:clientWidth={fullW}
  bind:clientHeight={fullH}
>
  <Surface
    w={fullW}
    h={fullH}
    vp={{ x: lay.vp.x + inset.x, y: lay.vp.y + inset.y }}
    edge={lay.edge + inset.y}
    near={lay.hand[0].y + lay.hand[0].h + inset.y}
    {art}
  />
  <!-- Two things left on the table, far from anything to tap: only where a wide screen has bare wood to spare. -->
  {#if lay.wide && fullW >= 1100}
    <img class="tb-prop tb-prop--left" src={chopp} alt="" />
    <img class="tb-prop tb-prop--right" src={ashtray} alt="" />
  {/if}

  <div class="tb-safe" bind:this={safe} bind:clientWidth={safeW} bind:clientHeight={safeH}>
    <h1 class="sr-only">{extra.matchVs(session.rival.name)}</h1>

    <section aria-label={extra.rivalSeat(session.rival.name)}>
      <!-- Top strip: who the Rival is on the left, pause on the right. Their power ups are theirs to know. -->
      <div class="tb-rival tb-hud" style:max-width={lay.wide ? `${foeArea.x - 16}px` : null}>
        <div class="tb-chip plate foe">
          <Portrait recipe={session.rival.avatar} size="sm" />
          <span class="tb-name">{session.rival.name}</span>
        </div>
      </div>

      <div class="tb-zone hand foehand" class:mix={mixed === 1} style={box(foeArea)} role="img" aria-label={foeHandLabel}>
        {#each foe.hand as card, slot (slot)}
          {@const p = lay.foeHand[slot]}
          <div class="slot" style="{box(p, foeArea)};--i:{slot}">
            {#each card ? [...foe.under[slot], card] : [] as c, k (c.id)}
              <div
                class="mover"
                style:top="{lifted(k, foe.under[slot].length, p)}px"
                in:receive={{ key: c.id, delay: view.phase === 'countdown' ? slot * 70 : 0 }}
                out:send={{ key: c.id }}
              >
                <div class="face" style={face(p)}><Card card={c} back={foeFogged} /></div>
              </div>
            {/each}
            {@render stackCount(foe.under[slot].length, p)}
          </div>
        {/each}
      </div>
      <div class="deck foedeck" style={box(lay.foeDeck)} role="img" aria-label={extra.rivalDeck(foe.deck.length)}>
        {#if foe.deck.length}<div class="mover"><div class="face face--pack" style={face(lay.foeDeck)}><Card back /></div></div>{/if}
        <span class="tag tb-tag tb-count-tag">{deckTag(foe.deck.length, lay.foeDeck)}</span>
      </div>
      {#if foe.shield || foeLocked || foeFogged}
        <div class="tb-status tb-status--foe" style="top:{foeArea.y}px;left:{foeArea.x + foeArea.w / 2}px">
          {#if foe.shield}<span class="tag tag--blue tb-tag">{powerName('escudo')}</span>{/if}
          {#if foeLocked}<span class="tag tag--red tb-tag">{extra.timed(powerName('cerrojo'), count(foe.lockedUntil))}</span>{/if}
          {#if foeFogged}<span class="tag tag--red tb-tag">{extra.timed(powerName('niebla'), count(foe.fogUntil))}</span>{/if}
        </div>
      {/if}
    </section>

    <div class="tb-pause tb-hud">
      <Btn onclick={() => session.pause(true)} label={t.pause}>
        <svg class="px-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d={PAUSE_ICON} /></svg>
        <span class="tb-pause__word">{t.pause}</span>
      </Btn>
    </div>

    <section aria-label={extra.centre}>
      <div class="tb-zone center" class:glow class:haze style={box(centre)}>
        {#each [0, 1] as const as i (i)}
          {@const p = lay.piles[i]}
          {@const to = scene?.to === 'near' ? lay.myDeck : scene?.to === 'far' ? lay.foeDeck : null}
          <button
            class="pile tb-pile"
            class:sweep={!!scene && !still()}
            class:sweep--out={!!scene && !to}
            class:over={over === i}
            class:armed={selected !== null || (drag?.moved && !drag.done)}
            data-pile={i}
            style="{box(p, centre)};--sweep:{CHIN_BEATS.sweep}ms;--sweep-ms:{CHIN_BEATS.sweepMs}ms{to
              ? `;--tx:${to.x + to.w / 2 - p.x - p.w / 2}px;--ty:${to.y + to.h / 2 - p.y - p.h / 2}px;--ts:${to.w / p.w}`
              : ''}"
            onclick={() => tapPile(i)}
            aria-label={extra.pile(i + 1)}
          >
            {#each stacks[i] as card, k (card.id)}
              {@const depth = stacks[i].length - 1 - k}
              {@const fan = pileFan(i ? 1 : -1, depth, p.w)}
              <div
                class="mover stacked"
                class:top={depth === 0}
                class:fake={card.id < 0}
                style:left="{fan.x}px"
                style:top="{fan.y}px"
                in:receive={{ key: card.id }}
                out:leave
              >
                <div class="face" style={face(p)}><Card {card} /></div>
              </div>
            {/each}
            {#if needs[i]}
              <span class="tag tag--gold tb-tag tb-needs">{t.needs} {needs[i]!.join(' · ')}</span>
            {/if}
          </button>
        {/each}
      </div>
      <div class="tb-chin chinbtn" class:glow={lit} style={box(lay.chin)}>
        <ChinButton {lit} onclick={() => session.send({ type: 'chin' })} />
        <!-- Said as well as shown: the Montones match. -->
        <span class="sr-only" role="status">{lit ? extra.chinMatch : ''}</span>
      </div>
    </section>

    <section aria-label={extra.mySeat}>
      <button
        class="deck mydeck"
        class:is-hint={manual && me.deck.length > 0 && me.hand.includes(null)}
        style={box(lay.myDeck)}
        disabled={!manual}
        onclick={() => session.send({ type: 'draw' })}
        aria-label="{extra.myDeck(me.deck.length)}{manual ? `. ${extra.myDeckTap}` : ''}"
      >
        {#if me.deck.length}
          <span class="face face--pack" style={face(lay.myDeck)}><Card back /></span>
        {:else}
          <span class="tb-gap"></span>
        {/if}
        <span class="tag tb-tag tb-count-tag">{deckTag(me.deck.length, lay.myDeck)}</span>
      </button>
      <div
        class="tb-seat"
        style:top={lay.wide ? null : `${lay.seat}px`}
        style:left={lay.rail ? `${lay.rail.x}px` : null}
        style:max-width={lay.wide ? `${myArea.x - 24}px` : null}
      >
        <div class="tb-chip plate mine">
          <Portrait recipe={app.settings.avatar} photo={app.photo} size="sm" />
          <span class="tb-name">{app.name}</span>
        </div>
        {#if me.powers.length}
          <div
            class="tb-mypu powers"
            role="group"
            aria-label={extra.myPowers}
            style="--px:{art * lay.power.zoom}px;grid-template-columns:repeat({lay.wide
              ? lay.power.cols
              : me.powers.length},auto)"
          >
            {#each me.powers as pw, index (index)}
              <div class="tb-pw">
                <button
                  class="power"
                  class:used={pw.used}
                  class:fresh={fresh === index && !pw.used}
                  data-id={pw.id}
                  disabled={pw.used}
                  title={powerName(pw.id) + ': ' + i18n.power(pw.id).short}
                  aria-label="{powerName(pw.id)}, {t.kinds[POWER_KIND[pw.id]]}: {pw.used ? extra.spent : extra.ready}"
                  aria-keyshortcuts={keyLabel(POWER_KEYS[index])}
                  onclick={() => session.send({ type: 'power', index })}
                >
                  <PowerIcon id={pw.id} size="sm" status={pw.used ? 'spent' : fresh === index ? 'recovered' : 'ready'} />
                </button>
                <kbd class="tb-cap tb-cap--pw" aria-hidden="true">{keyLabel(POWER_KEYS[index])}</kbd>
                <span class="tb-st" aria-hidden="true">{pw.used ? extra.spent : extra.ready}</span>
              </div>
            {/each}
          </div>
        {/if}
      </div>
      {#if me.shield || eyeOn || haze}
        <div class="tb-status" style="top:{myArea.y}px;left:{myArea.x + myArea.w / 2}px">
          {#if me.shield}<span class="tag tag--blue tb-tag">{powerName('escudo')}</span>{/if}
          {#if eyeOn}<span class="tag tag--gold tb-tag">{extra.timed(powerName('ojo'), count(me.eyeUntil))}</span>{/if}
          {#if haze}<span class="tag tag--red tb-tag">{extra.timed(powerName('espejismo'), count(foe.mirage!.until))}</span>{/if}
        </div>
      {/if}
      <div class="tb-zone hand myhand" class:lock={locked} class:fog={fogged} class:mix={mixed === 0} style={box(myArea)} role="group" aria-label={extra.myHand}>
        {#each me.hand as card, slot (slot)}
          {@const p = lay.hand[slot]}
          <div
            class="slot"
            data-slot={slot}
            class:selected={selected === slot}
            class:shake={shake === slot}
            style="{box(p, myArea)};--i:{slot};--rise:{stackRise(me.under[slot].length, p.h)}px"
          >
            {#if !card}
              <span class="tb-gap" role="img" aria-label={extra.emptySlot}>{manual && me.deck.length ? extra.tapDeck : ''}</span>
            {/if}
            {#each card ? [...me.under[slot], card] : [] as c, k (c.id)}
              {@const held = drag?.id === c.id && drag.moved}
              <div
                class="mover mine"
                class:dragging={held && !drag!.done}
                class:dropped={held && drag!.done}
                style:top="{lifted(k, me.under[slot].length, p)}px"
                style:translate={held ? `${drag!.x}px ${drag!.y}px` : null}
                role="button"
                tabindex="-1"
                onpointerdown={(e) => down(e, slot)}
                onpointermove={move}
                onpointerup={up}
                onpointercancel={cancel}
                in:receive={{ key: c.id, delay: view.phase === 'countdown' ? slot * 70 : 0 }}
                out:send={{ key: c.id }}
              >
                <div class="face" style={face(p)}><Card card={c} back={fogged} /></div>
              </div>
            {/each}
            {@render stackCount(me.under[slot].length, p)}
            <kbd class="tb-cap tb-cap--slot" aria-hidden="true">{keyLabel(HAND_KEYS[slot])}</kbd>
          </div>
        {/each}
      </div>
    </section>

    <!-- Cerrojo on me: a word over the hand; the pop-up says who did it. -->
    {#if locked}
      <span class="tag tag--red tb-tag tb-locktag tb-over" role="status" style="top:{myArea.y + 8}px">
        <Icon name="i-warn" />{extra.noPlay(count(me.lockedUntil))}
      </span>
    {/if}
    <!-- Humo del Salón on me: a cloud over the hand, which is face down, and the seconds left. -->
    {#if fogged}
      <img class="tb-cloud" src={cloud} alt="" width="390" height="170" style="top:{myArea.y - 24 * art}px" />
      <div class="panel panel--chalk tb-seconds tb-over" role="status" aria-label={extra.secondsLeft(count(me.fogUntil))} style="top:{myArea.y + myArea.h / 2}px">
        {count(me.fogUntil)}
      </div>
    {/if}

    {#if view.phase === 'playing' && view.stallUntil}
      <div class="panel panel--chalk tb-plaque tb-over" role="status" style="top:{centre.y}px">
        <b>{t.stall}</b><span>{extra.newCardIn(count(view.stallUntil))}</span>
      </div>
    {/if}

    <!-- The pop-up is drawn for the eyes; this line, always in place, is what a screen reader hears. -->
    <p class="sr-only" role="status">
      {#if toast}{t.used(toast.who === 0 ? app.name : session.rival.name, powerName(toast.power))}. {toast.blocked ? t.blocked : i18n.power(toast.power).short}{/if}
    </p>
    {#if toast}
      {#key toast.n}
        {@const side = noticeSide(toast.who)}
        <div
          class="tb-pop tb-pop--{side}"
          class:tb-pop--band={lay.notice.band}
          style="top:{toast.who === 0 ? lay.notice.near : lay.notice.far}px;{lay.notice.band ? 'max-width' : 'width'}:{lay
            .notice.w}px{side === 'left' && lay.notice.inset ? `;left:${lay.notice.inset}px` : ''}"
          aria-hidden="true"
          in:popup={{ side }}
          out:popup={{ side }}
        >
          <PowerIcon id={toast.power} size="sm" />
          <div class="tb-pop__text">
            <span class="tb-pop__who">{toast.who === 0 ? app.name : session.rival.name}</span>
            <b>{powerName(toast.power)}</b>
            {#if toast.blocked}<span class="tb-pop__blocked">{t.blocked}</span>{/if}
          </div>
        </div>
      {/key}
    {/if}

    {#if view.phase === 'countdown' && session.running}
      {@const left = count(view.phaseUntil)}
      <div class="tb-veil"></div>
      <div class="panel panel--chalk tb-count tb-over" role="status" aria-label="{extra.startsIn} {left}" style="top:{centre.y + centre.h / 2}px">
        <p class="t-body t-chalk">{extra.startsIn}</p>
        <p class="tb-bignum">{left}</p>
        <div class="tb-pips" aria-hidden="true">
          {#each [1, 2, 3] as pip (pip)}<i class:off={pip > left}></i>{/each}
        </div>
      </div>
    {/if}

    <!-- Always in place, so a screen reader hears the call. -->
    <p class="sr-only" role="status">{#if lines}{lines.call}. {lines.take}. {recovered?.text}{/if}</p>
    {#if scene && lines}
      <ChinToast
        {scene}
        {lines}
        {recovered}
        still={still()}
        k={lay.wide && fullH < 560 ? 2 : art + 2}
        x={centre.x + centre.w / 2}
        y={centre.y + centre.h / 2}
        farY={plateBeside ? Math.max(foeArea.y - 10, 92) : foeArea.y + foeArea.h / 2}
        nearY={plateBeside ? Math.min(myArea.y + myArea.h + 12, safeH - 84) : myArea.y + myArea.h / 2}
        outside={plateBeside}
        title={extra.chinBad}
        who={{ near: { recipe: app.settings.avatar, photo: app.photo }, far: { recipe: session.rival.avatar } }}
      />
    {/if}
  </div>

  {#if fx}
    {#key fx.n}
      <div class="tb-fx" aria-hidden="true" style:--x0="{fx.x0}px" style:--y0="{fx.y0}px" style:--dx="{fx.dx}px" style:--dy="{fx.dy}px">
        <span class="tb-fx__shot"><PowerIcon id={fx.power} size="sm" /></span>
        {#if fx.blocked}<span class="tb-fx__guard"><PowerIcon id="escudo" size="sm" /></span>{/if}
      </div>
    {/key}
  {/if}

  {#if session.paused}
    <!-- The deep veil hides the table, so nobody studies it while paused. -->
    <div class="tb-veil tb-veil--deep"></div>
    <PauseMenu {manual} bind:confirm={confirmQuit} onresume={() => session.pause(false)} {onquit} />
  {/if}
</div>

<style>
  /* The table fills the room it is given; the surface bleeds to the edges, the pieces stay inside the safe areas. */
  .tb {
    position: relative;
    flex: 1 1 0;
    min-height: 0;
    overflow: hidden;
  }
  /* A laptop has the height for twice the art; the shell only goes there on a taller screen. */
  @media (min-width: 900px) and (min-height: 640px) {
    .tb {
      --art: 2;
    }
    .tb-chip {
      --px: calc(1px * var(--art));
    }
    .tb-name {
      padding-right: var(--s-6);
      font-size: var(--fs-h2);
    }
    .tb-cap {
      min-width: 32px;
      height: 32px;
    }
    .tb-st,
    .tb-cap {
      font-size: var(--fs-lead);
    }
  }
  .tb-safe {
    position: absolute;
    top: env(safe-area-inset-top, 0px);
    right: env(safe-area-inset-right, 0px);
    bottom: env(safe-area-inset-bottom, 0px);
    left: env(safe-area-inset-left, 0px);
  }
  .tb-safe *,
  .tb-safe *::before {
    box-sizing: border-box;
  }
  .tb-over {
    z-index: 7;
  }
  /* During a Chin the hands go behind the veil of the cinematic and the Montones stay in front of it. */
  .tb.is-chin .center {
    z-index: 6;
  }
  .tb.is-chin .myhand {
    z-index: auto;
  }
  .tb.is-chin .tb-needs {
    visibility: hidden;
  }
  /* The button has done its job: it would peek from behind ¡CHIN!. Not hidden, so it keeps the keyboard focus. */
  .tb.is-chin .tb-chin {
    opacity: 0;
  }
  .tb-prop {
    position: absolute;
    pointer-events: none;
    image-rendering: pixelated;
    filter: brightness(0.8) drop-shadow(6px 8px 0 var(--c-shadow));
  }
  .tb-prop--left {
    /* Clear of the column of power ups. */
    left: max(12%, 128px);
    top: 40%;
    width: calc(20px * 6);
    height: calc(20px * 6);
  }
  /* A lesson draws the power up twice as big, over the left one's place. */
  .tb--tutor .tb-prop--left {
    display: none;
  }
  .tb-prop--right {
    right: 2%;
    top: 16%;
    width: calc(28px * 5);
    height: calc(24px * 5);
  }

  /* --- tag over the table: always a solid plate, so the text keeps its contrast on wood --- */
  .tb-tag {
    margin: 0;
    white-space: nowrap;
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 rgba(255, 255, 255, 0.14),
      var(--s-3) var(--s-3) 0 0 var(--c-shadow);
  }

  .tb:not(.tb--wide) .tb-tag {
    min-height: 20px;
    padding: 0 var(--s-4);
    font-size: 1rem;
  }

  /* --- who is who: a small chip, out of the play area --- */
  .tb-chip {
    display: flex;
    align-items: center;
    gap: var(--s-6);
    min-width: 0;
    padding-right: var(--s-6);
    background: var(--wall-900);
    box-shadow: var(--pix-outline);
  }
  .tb-chip :global(.avatar-frame) {
    box-shadow: none;
  }
  /* A long name takes two short lines before it is cut. */
  .tb-name {
    min-width: 0;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    line-height: 1;
    overflow-wrap: break-word;
  }

  /* --- top strip --- */
  .tb-rival {
    position: absolute;
    top: var(--s-6);
    left: var(--s-8);
    max-width: calc(100% - 76px);
    display: flex;
  }
  .tb-pause {
    position: absolute;
    top: var(--s-4);
    right: var(--s-8);
    z-index: 2;
  }
  .tb-pause :global(.btn) {
    margin: 0;
    min-width: 48px;
    padding: 0 var(--s-12);
    gap: var(--s-6);
  }
  .tb-pause__word {
    display: none;
  }
  @media (min-width: 768px) {
    .tb-pause__word {
      display: inline;
    }
  }
  /* The lesson guide covers the top strip with its own box, which has the way out. */
  .tb--tutor .tb-hud {
    display: none;
  }
  /* Room at the edge for the badge and the frame of the lesson. */
  .tb--tutor:not(.tb--wide) .tb-mypu {
    margin-right: 12px;
  }

  /* --- cards --- */
  .tb-zone,
  .slot,
  .deck,
  .tb-chin {
    position: absolute;
  }
  .tb-zone {
    pointer-events: none;
  }
  .tb .myhand {
    z-index: 3;
  }
  /* The mover is the box that travels over the table; the face inside is what lies on it. The pointer is taken by
     the face, on its real outline. */
  .mover {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .face {
    position: absolute;
    left: 0;
    top: 0;
    display: block;
    transform-origin: 0 0;
    pointer-events: auto;
  }
  .face > :global(svg) {
    filter: drop-shadow(-3px 5px 0 var(--c-shadow));
  }
  .mover.mine .face {
    cursor: grab;
    touch-action: none;
  }
  .mover.dragging {
    z-index: 30;
  }
  .mover.dragging .face {
    cursor: grabbing;
  }
  .mover.dropped {
    z-index: 30;
  }
  /* Chosen: lifted off the table, a gold outline that follows the notched art and an arrow above. Never colour
     alone. */
  .slot.selected .mover {
    margin-top: -10px;
  }
  .slot.selected .face > :global(svg),
  .mover.dragging .face > :global(svg),
  .pile.over .mover.top .face > :global(svg),
  .center.glow .mover.top .face > :global(svg),
  .mydeck.is-hint .face > :global(svg) {
    filter: drop-shadow(3px 0 0 var(--gold-500)) drop-shadow(-3px 0 0 var(--gold-500)) drop-shadow(0 3px 0 var(--gold-500))
      drop-shadow(0 -3px 0 var(--gold-500));
  }
  .slot.selected::after,
  .mydeck.is-hint::after {
    content: '';
    position: absolute;
    z-index: 3;
    left: calc(50% - 8px);
    top: -28px;
    width: 16px;
    height: 16px;
    pointer-events: none;
    background: var(--c-focus);
    clip-path: polygon(0 0, 100% 0, 100% 25%, 87.5% 25%, 87.5% 50%, 75% 50%, 75% 75%, 62.5% 75%, 62.5% 100%, 37.5% 100%, 37.5% 75%, 25% 75%, 25% 50%, 12.5% 50%, 12.5% 25%, 0 25%);
  }
  .slot.selected::after {
    top: calc(-28px - var(--rise, 0px));
  }
  /* Empty position: a dashed frame, and a word while there is something to refill it with. */
  .tb-gap {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: var(--s-4);
    font: 400 var(--fs-body) / 1.1 var(--font-text);
    color: var(--bone-100);
    background-color: rgba(26, 16, 12, 0.45);
    background-image:
      linear-gradient(90deg, var(--wood-300) 50%, transparent 0), linear-gradient(90deg, var(--wood-300) 50%, transparent 0),
      linear-gradient(0deg, var(--wood-300) 50%, transparent 0), linear-gradient(0deg, var(--wood-300) 50%, transparent 0);
    background-size:
      calc(var(--px) * 8) var(--s-2),
      calc(var(--px) * 8) var(--s-2),
      var(--s-2) calc(var(--px) * 8),
      var(--s-2) calc(var(--px) * 8);
    background-position:
      left top,
      left bottom,
      left top,
      right top;
    background-repeat: repeat-x, repeat-x, repeat-y, repeat-y;
  }

  /* --- Montones: the top card and up to three underneath, dimmed with a checker --- */
  .tb-pile {
    position: absolute;
    display: block;
    pointer-events: auto;
  }
  /* A touch area larger than the card, to drop or tap without aiming. */
  .tb-pile::after {
    content: '';
    position: absolute;
    inset: -8px;
  }
  .tb-pile.armed {
    cursor: pointer;
  }
  .mover.stacked:not(.top) .face::after {
    content: '';
    position: absolute;
    inset: 0;
    background: conic-gradient(rgba(26, 16, 12, 0.55) 25%, transparent 0 50%, rgba(26, 16, 12, 0.55) 0 75%, transparent 0) 0 0 /
      4px 4px;
  }
  .tb-needs {
    position: absolute;
    z-index: 2;
    left: 50%;
    top: calc(100% + 6px);
    translate: -50% 0;
  }

  /* --- Mazo: the card back with the edge of the pack under it --- */
  .deck {
    display: block;
  }
  .mydeck:disabled {
    cursor: default;
  }
  .face--pack > :global(svg) {
    box-shadow:
      -2px 2px 0 0 var(--bone-300),
      -3px 3px 0 0 var(--ink-0),
      -4px 4px 0 0 var(--bone-300),
      -6px 6px 0 0 var(--ink-0);
  }
  .tb-count-tag {
    position: absolute;
    z-index: 1;
    left: 50%;
    bottom: -8px;
    translate: -50% 0;
  }

  /* --- Chin button (table/ChinButton.svelte sizes its word from this box) --- */
  .tb-chin {
    container-type: size;
  }

  /* The number on a tall stack, on its top right corner; it moves up with the chosen cards. */
  .tb-stackn {
    position: absolute;
    pointer-events: none;
  }
  .slot.selected .tb-stackn {
    margin-top: -10px;
  }

  /* --- my side: name and power ups under the hand, or a column over the name at the left of a wide screen --- */
  .tb-seat {
    position: absolute;
    left: var(--s-8);
    right: var(--s-8);
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--s-8);
    pointer-events: none;
  }
  /* The figures are table/layout.ts's: it keeps the column clear of the Mano and the Montones. */
  .tb--wide .tb-seat {
    right: auto;
    bottom: 8px;
    flex-direction: column-reverse;
    gap: 8px;
  }
  .tb-seat > * {
    pointer-events: auto;
  }
  /* `--px` comes with the element: the art's factor, twice it in the lesson of the power ups. */
  .tb-mypu {
    flex: none;
    display: grid;
    gap: 8px;
    justify-items: center;
  }
  .tb-pw {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: calc(var(--px) * 44);
  }
  .power {
    display: block;
  }
  .power:disabled {
    cursor: default;
  }
  /* Keyboard focus is always the gold ring, on every piece that can be focused. */
  .power:focus-visible,
  .tb-pile:focus-visible,
  .mydeck:focus-visible {
    outline: 3px solid var(--c-focus);
    outline-offset: 4px;
  }
  @media (hover: hover) {
    .power:hover:not(:disabled) {
      transform: translateY(-2px);
    }
  }
  .tb-st {
    margin-top: var(--s-4);
    font: 400 var(--fs-small) / 1.1 var(--font-text);
    color: var(--bone-100);
    white-space: nowrap;
    text-shadow:
      1px 0 0 var(--ink-0),
      -1px 0 0 var(--ink-0),
      0 1px 0 var(--ink-0),
      0 -1px 0 var(--ink-0);
  }

  /* Keycaps: only where there is a keyboard to press them on. */
  .tb-cap {
    display: none;
    position: absolute;
    z-index: 6;
    min-width: 24px;
    height: 24px;
    align-items: center;
    justify-content: center;
    font: 400 var(--fs-body) / 1 var(--font-text);
    color: var(--ink);
    background: var(--bone-200);
    box-shadow:
      var(--pix-outline),
      inset 0 -3px 0 0 var(--bone-400);
    padding-bottom: 2px;
    pointer-events: none;
  }
  .tb-cap--slot {
    left: 50%;
    bottom: -6px;
    translate: -50% 0;
  }
  .tb-cap--pw {
    top: -8px;
    left: -8px;
  }
  @media (hover: hover) and (pointer: fine) {
    .tb-cap {
      display: flex;
    }
  }

  /* --- what is acting on each side, over its hand --- */
  .tb-status {
    position: absolute;
    z-index: 4;
    display: flex;
    gap: var(--s-6);
    translate: -50% -100%;
    pointer-events: none;
  }
  .tb-status--foe {
    translate: -50% -50%;
  }
  .tb-locktag,
  .tb-seconds,
  .tb-plaque,
  .tb-count {
    position: absolute;
    left: 50%;
    translate: -50% 0;
  }
  .tb-seconds {
    translate: -50% -50%;
  }
  .tb-plaque {
    translate: -50% calc(-100% - 6px);
  }
  .tb-cloud {
    position: absolute;
    left: 50%;
    z-index: 5;
    translate: -50% 0;
  }

  /* --- power up pop-ups: small, from the side of whoever used it, clear of the Montones --- */
  .tb-pop {
    position: absolute;
    z-index: 7;
    translate: 0 -50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-4);
    padding: var(--s-8) var(--s-4);
    text-align: center;
    background: var(--wall-900);
    pointer-events: none;
  }
  .tb-pop--right {
    right: 0;
    box-shadow:
      var(--pix-outline),
      inset 3px 0 0 0 var(--c-info),
      inset 0 3px 0 0 var(--c-info),
      inset 0 -3px 0 0 var(--c-info);
  }
  .tb-pop--left {
    left: 0;
    box-shadow:
      var(--pix-outline),
      inset -3px 0 0 0 var(--c-warn),
      inset 0 3px 0 0 var(--c-warn),
      inset 0 -3px 0 0 var(--c-warn);
  }
  /* On a phone there is no room beside the Montones: a low strip in the band between two rows. */
  .tb-pop--band {
    flex-direction: row;
    gap: var(--s-8);
    padding: var(--s-4) var(--s-12);
    text-align: start;
  }
  .tb-pop--band b {
    font-size: var(--fs-body);
    text-wrap: nowrap;
  }
  .tb-pop--band .tb-pop__blocked {
    display: block;
  }
  .tb-pop__text {
    display: flex;
    flex-direction: column;
    max-width: 100%;
    min-width: 0;
  }
  .tb-pop__who {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font: 400 var(--fs-small) / 1.1 var(--font-text);
    color: var(--bone-200);
  }
  .tb-pop b {
    font: 400 var(--fs-h2) / 1 var(--font-display);
    text-wrap: balance;
  }
  .tb-pop--right b {
    color: var(--c-info);
  }
  .tb-pop--left b {
    color: var(--c-warn);
  }
  .tb-pop__blocked {
    font: 400 var(--fs-small) / 1.1 var(--font-text);
  }

  /* --- overlays --- */
  .tb-veil {
    position: absolute;
    inset: 0;
    z-index: 6;
    background-color: rgba(26, 16, 12, 0.4);
    background-image: conic-gradient(rgba(26, 16, 12, 0.5) 25%, transparent 0 50%, rgba(26, 16, 12, 0.5) 0 75%, transparent 0);
    background-size: var(--s-2) var(--s-2);
  }
  /* Pause: over everything else on the table, toast included. */
  .tb-veil--deep {
    z-index: 9;
    background-color: rgba(26, 16, 12, 0.8);
  }
  .tb-count {
    width: 224px;
    translate: -50% -50%;
    text-align: center;
    padding: var(--s-8) var(--s-16) var(--s-12);
  }
  .tb-count p {
    margin: 0;
    max-width: none;
  }
  .tb-bignum {
    font: 400 var(--fs-title) / var(--lh-title) var(--font-display);
    color: var(--gold-500);
    text-shadow: var(--s-4) var(--s-4) 0 var(--red-700);
  }
  .tb-pips {
    display: flex;
    justify-content: center;
    gap: var(--s-8);
    margin-top: var(--s-8);
  }
  .tb-pips i {
    display: block;
    width: var(--s-12);
    height: var(--s-12);
    background: var(--gold-500);
    box-shadow: var(--pix-outline);
  }
  .tb-pips i.off {
    background: var(--slate-900);
  }
  .tb-plaque {
    width: max-content;
    max-width: calc(100% - 16px);
    padding: var(--s-6) var(--s-12);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--s-8);
    text-align: center;
  }
  .tb-plaque b {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .tb-plaque span {
    color: var(--chalk);
  }
  .tb-cloud {
    display: block;
    width: calc(390px * var(--art));
    height: calc(170px * var(--art));
    max-width: none;
    image-rendering: pixelated;
    pointer-events: none;
  }
  .tb-seconds {
    width: 52px;
    height: 52px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--gold-500);
  }

  /* The power up just used crosses the table as its own icon, in five held frames, and stays a moment where it lands. */
  .tb-fx {
    position: absolute;
    z-index: 8;
    left: var(--x0);
    top: var(--y0);
    width: 0;
    height: 0;
    pointer-events: none;
    translate: var(--dx) var(--dy);
  }
  .tb-fx > span {
    position: absolute;
    left: calc(var(--px) * -22);
    top: calc(var(--px) * -22);
  }
  /* Stopped by an Escudo del Mozo: the shield shows up next to it. */
  .tb-fx__guard {
    margin-left: calc(var(--px) * 30);
  }

  @media (prefers-reduced-motion: no-preference) {
    .tb-fx {
      animation: tb-shot 400ms steps(5, end) both;
    }
    @keyframes tb-shot {
      from {
        translate: 0 0;
      }
    }
    .tb-fx__guard {
      animation: tb-late 400ms steps(1, end) both;
    }
    @keyframes tb-late {
      from {
        visibility: hidden;
      }
    }
    /* Rejected: the card shakes 2 ap to each side, without turning. */
    .slot.shake {
      animation: tb-shake 300ms steps(1, end);
    }
    @keyframes tb-shake {
      0%,
      50% {
        translate: calc(var(--px) * -2) 0;
      }
      25%,
      75% {
        translate: calc(var(--px) * 2) 0;
      }
    }
    /* Barajar: the cards hop one after the other while they change places. */
    .hand.mix .slot {
      animation: tb-hop 400ms steps(1, end) calc(var(--i) * 40ms) both;
    }
    @keyframes tb-hop {
      0% {
        translate: 0 calc(var(--px) * -6);
      }
      50% {
        translate: 0 calc(var(--px) * -10);
      }
      75% {
        translate: 0 calc(var(--px) * -4);
      }
      100% {
        translate: 0 0;
      }
    }
    /* The clink (or the stamp of a wrong call): everything on the table jumps on whole art pixels. */
    .tb.is-chin {
      animation: tb-slap 160ms steps(1, end) 260ms;
    }
    @keyframes tb-slap {
      0% {
        translate: calc(var(--px) * 2) 0;
      }
      38% {
        translate: calc(var(--px) * -2) var(--px);
      }
      75% {
        translate: 0 0;
      }
    }
    /* The Montones of a Chin go to the Mazo of whoever takes them, or drop out of the game behind an Escudo. */
    .tb-pile.sweep {
      animation: tb-sweep var(--sweep-ms) cubic-bezier(0.45, 0, 0.75, 0.9) var(--sweep) forwards;
    }
    @keyframes tb-sweep {
      85% {
        opacity: 1;
      }
      100% {
        translate: var(--tx) var(--ty);
        scale: var(--ts);
        opacity: 0;
      }
    }
    .tb-pile.sweep.sweep--out {
      animation: tb-out var(--sweep-ms) steps(1, end) var(--sweep) forwards;
    }
    @keyframes tb-out {
      0%,
      40%,
      80% {
        opacity: 0;
      }
      20%,
      60% {
        opacity: 1;
      }
      100% {
        opacity: 0;
      }
    }
    /* A pause holds the Chin where it is, like the clock of the engine. */
    .tb.is-paused :global(.ct *),
    .tb.is-paused :global(.ct *::after),
    .tb.is-paused .tb-pile.sweep {
      animation-play-state: paused;
    }
    /* The fake card of an Espejismo gives itself away with one quick glint. */
    .mover.fake::before {
      content: '';
      position: absolute;
      z-index: 1;
      inset: 0;
      background: conic-gradient(var(--gold-100) 25%, transparent 0 50%, var(--gold-100) 0 75%, transparent 0) 0 0 / var(--s-2) var(--s-2);
      animation: tb-glint 240ms steps(1, end) both;
    }
    @keyframes tb-glint {
      0%,
      50% {
        opacity: 1;
      }
      25%,
      75%,
      100% {
        opacity: 0;
      }
    }
    /* Ojo del Timbero: the matching Montones blink. */
    .center.glow .mover.top {
      animation: tb-blink 800ms steps(1, end) infinite;
    }
    @keyframes tb-blink {
      50% {
        translate: 0 calc(var(--px) * -2);
      }
    }
    .tb-cloud {
      animation: tb-puff 240ms steps(3, end) both;
    }
    @keyframes tb-puff {
      from {
        translate: -50% calc(var(--px) * 24);
      }
    }
  }
</style>
