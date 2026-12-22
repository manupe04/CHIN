<!--
  Table: the Partida on the perspective stage (design/pixel/table.html for the layout, table-states.html for the
  overlays). It goes inside a `<Scene stage>` (see screens/Play.svelte) and fills the scene frame; every piece is
  placed in art pixels with `.at`, and the wide canvas has its own positions under `orientation: landscape`.

  The engine drives everything through the session (src/game/session.svelte.ts): this file only draws the view,
  turns pointer and keyboard input into orders, and animates what changed.

  Selector contract. The lesson guide (Tutor.svelte) and the flights look pieces up by class, so these names stay:
    .mydeck .foedeck          the two Mazos
    .myhand .foehand          the two hands; `.myhand .slot[data-slot]` is each position of yours (a drop target)
    .center                   the box around the two Montones; `.pile[data-pile]` is each one (a drop target)
    .plate.mine .plate.foe    who is who (name and portrait)
    .chinbtn                  the Chin button
    .power[data-id]           each of your power ups

  Pixel maths. Anything measured on screen (getBoundingClientRect, pointer events) is in viewport pixels, while
  the frame is laid out in frame pixels and may be scaled by the fit rule; table/flight.ts converts and snaps.

  Props
    onquit   leave the Partida (from the pause menu).
-->
<script lang="ts">
  import type { TransitionConfig } from 'svelte/transition';
  import { canStack, isChin, isJoker, neededValues, visibleTops } from '../engine/rules';
  import { POWER_KIND, TIMING, type Card as CardT, type PowerId } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';
  import PowerIcon from './PowerIcon.svelte';
  import Icon from './atoms/Icon.svelte';
  import Portrait from './atoms/Portrait.svelte';
  import PauseMenu from './table/PauseMenu.svelte';
  import { GLASS, PAUSE_ICON } from './table/art';
  import { ap, carry, fly, offset, place, snap, toFrame } from './table/flight';
  import cloud from './table/humo-cloud.svg';

  let { onquit }: { onquit: () => void } = $props();

  /**
   * The mockup draws the Rival's hand as four card backs peeking over the far edge of the table. Set this to
   * false to show their cards face up again, as the old table did.
   */
  const RIVAL_HAND_FACE_DOWN = true;

  const t = $derived(i18n.t);
  const view = $derived(session.view!);
  const me = $derived(view.players[0]);
  const foe = $derived(view.players[1]);
  const now = $derived(session.now);
  const manual = $derived(view.options.refill === 'manual');

  /** Copy the table needs and the dictionary does not have yet (see the T8 report). */
  const MISSING = {
    es: {
      matchVs: (n: string) => `Partida contra ${n}`,
      chin: '¡Chin!',
      chinBad: 'Chin mal cantado',
      deck: (n: number) => `Mazo ${n}`,
      myDeck: (n: number) => `Tu Mazo, ${n} cartas`,
      myDeckTap: 'Tocá para reponer',
      rivalDeck: (n: number) => `Mazo del Rival: ${n} cartas`,
      rivalHand: 'Mano del Rival',
      rivalSeat: (n: string) => `Rival: ${n}`,
      rivalPowers: (n: string) => `Power ups de ${n}`,
      mySeat: 'Tu lugar',
      myPowers: 'Tus power ups',
      myHand: 'Tu mano',
      centre: 'Centro de la mesa',
      pile: (n: number) => `Montón ${n}`,
      tapDeck: 'Tocá tu Mazo',
      emptySlot: 'Lugar vacío',
      ready: 'Listo',
      spent: 'Usado',
      startsIn: 'La Partida empieza en',
      noPlay: (s: number) => `Sin tirar: ${s} s`,
      secondsLeft: (s: number) => `Quedan ${s} segundos`,
      newCardIn: (s: number) => `Carta nueva en ${s}`,
      timed: (name: string, s: number) => `${name}: ${s} s`,
    },
    en: {
      matchVs: (n: string) => `Match against ${n}`,
      chin: 'Chin!',
      chinBad: 'Wrong Chin call',
      deck: (n: number) => `Deck ${n}`,
      myDeck: (n: number) => `Your deck, ${n} cards`,
      myDeckTap: 'Tap to refill',
      rivalDeck: (n: number) => `Rival's deck: ${n} cards`,
      rivalHand: "Rival's hand",
      rivalSeat: (n: string) => `Rival: ${n}`,
      rivalPowers: (n: string) => `${n}'s power ups`,
      mySeat: 'Your seat',
      myPowers: 'Your power ups',
      myHand: 'Your hand',
      centre: 'Centre of the table',
      pile: (n: number) => `Pile ${n}`,
      tapDeck: 'Tap your deck',
      emptySlot: 'Empty spot',
      ready: 'Ready',
      spent: 'Used',
      startsIn: 'The match starts in',
      noPlay: (s: number) => `No plays: ${s} s`,
      secondsLeft: (s: number) => `${s} seconds left`,
      newCardIn: (s: number) => `New card in ${s}`,
      timed: (name: string, s: number) => `${name}: ${s} s`,
    },
  };
  const extra = $derived(MISSING[i18n.lang]);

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
    const { dx, dy } = offset(deck, node);
    return fly(dx, dy, { delay: params.delay });
  }
  const [carryOut, carryIn] = carry(deal);
  /** Hand to Montón, hand to hand (Apilar): the card flies from where it was. */
  const send = (node: Element, params: { key: number }) => (still() ? NONE : carryOut(node, params));
  const receive = (node: Element, params: { key: number; delay?: number }) => (still() ? NONE : carryIn(node, params));

  /** Who takes the Montones of the Chin in course: the cards fly to their Mazo. */
  let taker: 0 | 1 | null = null;
  $effect(() => {
    const c = session.chin;
    if (c) taker = c.shielded ? null : c.taker;
  });
  function leave(node: Element): TransitionConfig {
    // An Estocada that just landed: the cards of the Montón fly to the Mazo of whoever gets them.
    const n = session.notice;
    if (n && n.n !== seen && n.power === 'estocada' && !n.blocked) taker = n.who === 0 ? 1 : 0;
    const deck = taker === null ? null : deckOf(taker);
    setTimeout(() => (taker = null));
    if (still()) return NONE;
    if (!deck && node.classList.contains('fake')) {
      // The Espejismo goes out with a blink, so it shows that the card was never there.
      return { duration: 240, css: (t) => `opacity: ${Math.floor(t * 4) % 2 ? 0 : 1}` };
    }
    if (!deck) return NONE;
    const { dx, dy } = offset(deck, node);
    return fly(dx, dy, { duration: 280, arc: false });
  }
  /** The Chin banner crosses the frame in whole steps: five in from the left, three out to the right. */
  function slide(node: Element, { out = false }: { out?: boolean } = {}): TransitionConfig {
    if (still()) return NONE;
    const width = toFrame(node.getBoundingClientRect().width);
    const steps = out ? 3 : 5;
    return {
      duration: out ? 150 : 250,
      css: (t) => `translate: ${snap((out ? 1 : -1) * (1 - Math.floor(t * steps + 0.001) / steps) * width)}px 0`,
    };
  }

  let selected = $state<number | null>(null);
  /** The card being dragged. `sx`, `sy` are viewport pixels; `x`, `y` are frame pixels, on the art grid. */
  let drag = $state<{ id: number; slot: number; sx: number; sy: number; x: number; y: number; moved: boolean; done: boolean } | null>(null);
  let over = $state<number | null>(null);
  let shake = $state<number | null>(null);
  let confirmQuit = $state(false);
  let toast = $state<typeof session.notice>(null);
  let root = $state<HTMLElement>();
  /** The power up just used, crossing the table from who used it to where it lands. Frame pixels from the root. */
  let fx = $state<{ n: number; power: PowerId; who: 0 | 1; blocked: boolean; x0: number; y0: number; dx: number; dy: number } | null>(null);
  /** The hand that Barajar just shuffled. */
  let mixed = $state<0 | 1 | null>(null);
  /** My power up just recovered with a Chin: it shows its mark until the table is cleared. */
  let fresh = $state<number | null>(null);
  /** The slap of a Chin: the table jumps for a moment. */
  let slap = $state(false);
  let seen = 0;

  /** Where each power up lands: on who suffers it, on who uses it or on the middle of the table. */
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
      // The shot takes five held frames, so the way is rounded to five whole art pixels per frame.
      const whole = (v: number) => Math.round(v / ap(5)) * ap(5);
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
    if (!session.chin) return;
    slap = true;
    const id = setTimeout(() => (slap = false), 200);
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
  const glow = $derived(eyeOn && view.phase === 'playing' && isChin(view));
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
    drag = { id: card.id, slot, sx: e.clientX, sy: e.clientY, x: 0, y: 0, moved: false, done: false };
  }
  function move(e: PointerEvent) {
    if (!drag || drag.done) return;
    // The pointer moves in viewport pixels; the card moves inside the frame, one whole art pixel at a time.
    drag.x = snap(toFrame(e.clientX - drag.sx));
    drag.y = snap(toFrame(e.clientY - drag.sy));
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
  $effect(() => {
    if (!session.paused) confirmQuit = false;
  });
</script>

<svelte:window onkeydown={key} />
<svelte:document onvisibilitychange={autoPause} />

{#snippet glass(mirrored: boolean)}
  <svg class="tb-glass" viewBox="0 0 16 21" shape-rendering="crispEdges" aria-hidden="true">
    <g transform={mirrored ? 'translate(16 0) scale(-1 1)' : undefined}>
      {#each GLASS as layer (layer.fill)}<path fill={layer.fill} d={layer.d} />{/each}
    </g>
  </svg>
{/snippet}

<div class="tb" class:tb--tutor={!!session.tutor} class:is-slap={slap} bind:this={root}>
  <h1 class="sr-only">{extra.matchVs(session.rival.name)}</h1>

  <!-- Top strip: the Rival's power ups on the left, pause on the right. A classic Partida has no slots at all. -->
  {#if foe.powers.length}
    <div class="at tb-flex tb-rpu tb-hud" role="group" aria-label={extra.rivalPowers(session.rival.name)}>
      {#each foe.powers as pw, index (index)}
        <span role="img" aria-label="{powerName(pw.id)}: {pw.used ? extra.spent : extra.ready}">
          <PowerIcon id={pw.id} size="sm" status={pw.used ? 'spent' : 'ready'} />
        </span>
      {/each}
    </div>
  {/if}
  <div class="at tb-pause tb-hud">
    <Btn onclick={() => session.pause(true)}>
      <svg class="px-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d={PAUSE_ICON} /></svg>
      {t.pause}
    </Btn>
  </div>

  <section aria-label={extra.rivalSeat(session.rival.name)}>
    <div class="at tb-rname">
      <span class="tag tb-tag">{session.rival.name}</span>
      {#if foe.shield}<span class="tag tag--blue tb-tag">{powerName('escudo')}</span>{/if}
      {#if foeLocked}<span class="tag tag--red tb-tag">{extra.timed(powerName('cerrojo'), count(foe.lockedUntil))}</span>{/if}
      {#if foeFogged}<span class="tag tag--red tb-tag">{extra.timed(powerName('niebla'), count(foe.fogUntil))}</span>{/if}
    </div>
    <div class="at tb-ravatar plate foe"><Portrait recipe={session.rival.avatar} size="lg" /></div>
    <div class="at tb-flex tb-rhand hand foehand" class:mix={mixed === 1} role="img" aria-label={extra.rivalHand}>
      {#each foe.hand as card, slot (slot)}
        <div class="slot" style:--i={slot}>
          {#each card ? [...foe.under[slot], card] : [] as c, k (c.id)}
            <div
              class="mover peek"
              style:--depth={foe.under[slot].length - k}
              in:receive={{ key: c.id, delay: view.phase === 'countdown' ? slot * 70 : 0 }}
              out:send={{ key: c.id }}
            >
              <Card card={c} back={RIVAL_HAND_FACE_DOWN || foeFogged} />
            </div>
          {/each}
        </div>
      {/each}
    </div>
    <div class="at tb-rmazo deck foedeck" role="img" aria-label={extra.rivalDeck(foe.deck.length)}>
      {#if foe.deck.length}<div class="mover peek"><Card back /></div>{/if}
      <span class="tag tb-tag">{extra.deck(foe.deck.length)}</span>
    </div>
  </section>

  <section aria-label={extra.centre}>
    <div class="at tb-piles center" class:glow class:haze>
      {#each [0, 1] as const as i (i)}
        <button
          class="pile tb-pile"
          class:over={over === i}
          class:armed={selected !== null || (drag?.moved && !drag.done)}
          data-pile={i}
          onclick={() => tapPile(i)}
          aria-label={extra.pile(i + 1)}
        >
          {#if stacks[i].length}<span class="stand tb-ground" aria-hidden="true"></span>{/if}
          {#each stacks[i] as card, k (card.id)}
            <div
              class="mover stacked"
              class:top={k === stacks[i].length - 1}
              class:fake={card.id < 0}
              style:--depth={stacks[i].length - 1 - k}
              in:receive={{ key: card.id }}
              out:leave
            >
              <Card {card} />
            </div>
          {/each}
          {#if needs[i]}
            <span class="tag tag--gold tb-tag tb-needs">{t.needs} {needs[i]!.join(' · ')}</span>
          {/if}
        </button>
      {/each}
    </div>
    <div class="at tb-chin chinbtn" class:glow>
      <Btn variant="primary" onclick={() => session.send({ type: 'chin' })}>
        {@render glass(false)}<span>{extra.chin}</span>{@render glass(true)}
      </Btn>
    </div>
  </section>

  <section aria-label={extra.mySeat}>
    <button
      class="at tb-mazo deck mydeck"
      class:is-hint={manual && me.deck.length > 0 && me.hand.includes(null)}
      disabled={!manual}
      onclick={() => session.send({ type: 'draw' })}
      aria-label="{extra.myDeck(me.deck.length)}{manual ? `. ${extra.myDeckTap}` : ''}"
    >
      {#if me.deck.length}<Card back />{:else}<span class="tb-gap"></span>{/if}
      <span class="tag tb-tag">{extra.deck(me.deck.length)}</span>
    </button>
    <div class="at tb-me plate mine">
      <Portrait recipe={app.settings.avatar} photo={app.photo} size="sm" />
      <span class="tag tb-tag">{app.name}</span>
    </div>
    {#if me.shield || eyeOn || haze}
      <div class="at tb-status">
        {#if me.shield}<span class="tag tag--blue tb-tag">{powerName('escudo')}</span>{/if}
        {#if eyeOn}<span class="tag tag--gold tb-tag">{extra.timed(powerName('ojo'), count(me.eyeUntil))}</span>{/if}
        {#if haze}<span class="tag tag--red tb-tag">{extra.timed(powerName('espejismo'), count(foe.mirage!.until))}</span>{/if}
      </div>
    {/if}
    {#if me.powers.length}
      <div class="at tb-flex tb-mypu powers" role="group" aria-label={extra.myPowers}>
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
              onclick={() => session.send({ type: 'power', index })}
            >
              <PowerIcon id={pw.id} size="sm" status={pw.used ? 'spent' : fresh === index ? 'recovered' : 'ready'} />
            </button>
            <span class="tb-st" aria-hidden="true">{pw.used ? extra.spent : extra.ready}</span>
          </div>
        {/each}
      </div>
    {/if}
    <div class="at tb-flex tb-hand hand myhand" class:lock={locked} class:fog={fogged} class:mix={mixed === 0} role="group" aria-label={extra.myHand}>
      {#each me.hand as card, slot (slot)}
        <div
          class="slot"
          data-slot={slot}
          class:selected={selected === slot}
          class:shake={shake === slot}
          class:has-stack={me.under[slot].length > 0}
          style:--i={slot}
          style:--under={me.under[slot].length}
        >
          {#if card}
            <span class="stand tb-ground" aria-hidden="true"></span>
          {:else}
            <span class="tb-gap" role="img" aria-label={extra.emptySlot}>{manual && me.deck.length ? extra.tapDeck : ''}</span>
          {/if}
          {#each card ? [...me.under[slot], card] : [] as c, k (c.id)}
            {@const held = drag?.id === c.id && drag.moved}
            <div
              class="mover mine"
              class:dragging={held && !drag!.done}
              class:dropped={held && drag!.done}
              style:--depth={me.under[slot].length - k}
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
              <Card card={c} back={fogged} />
            </div>
          {/each}
        </div>
      {/each}
    </div>
  </section>

  <!-- Cerrojo on me: a word over the hand; the toast says who did it. -->
  {#if locked}
    <span class="at tag tag--red tb-tag tb-locktag tb-over" role="status">
      <Icon name="i-warn" />{extra.noPlay(count(me.lockedUntil))}
    </span>
  {/if}
  <!-- Humo del Salón on me: a cloud over the hand, which is face down, and the seconds left. -->
  {#if fogged}
    <img class="at tb-cloud" src={cloud} alt="" width="390" height="170" />
    <div class="at panel panel--chalk tb-seconds tb-over" role="status" aria-label={extra.secondsLeft(count(me.fogUntil))}>
      {count(me.fogUntil)}
    </div>
  {/if}

  {#if view.phase === 'playing' && view.stallUntil}
    <div class="at panel panel--chalk tb-plaque tb-over" role="status">
      <b>{t.stall}</b><span>{extra.newCardIn(count(view.stallUntil))}</span>
    </div>
  {/if}

  {#if toast}
    {#key toast.n}
      <div class="at toast tb-toast tb-over" class:toast--warn={toast.who === 1} class:toast--info={toast.who === 0} role="status">
        <Icon name={toast.who === 1 ? 'i-warn' : 'i-info'} class="toast__icon" />
        <div>
          <p class="toast__title">{t.used(toast.who === 0 ? app.name : session.rival.name, powerName(toast.power))}</p>
          <p class="t-body">{toast.blocked ? t.blocked : i18n.power(toast.power).short}</p>
        </div>
      </div>
    {/key}
  {/if}

  {#if fx}
    {#key fx.n}
      <div class="tb-fx" aria-hidden="true" style:--x0="{fx.x0}px" style:--y0="{fx.y0}px" style:--dx="{fx.dx}px" style:--dy="{fx.dy}px">
        <span class="tb-fx__shot"><PowerIcon id={fx.power} size="sm" /></span>
        {#if fx.blocked}<span class="tb-fx__guard"><PowerIcon id="escudo" size="sm" /></span>{/if}
      </div>
    {/key}
  {/if}

  {#if view.phase === 'countdown' && session.running}
    {@const left = count(view.phaseUntil)}
    <div class="tb-veil"></div>
    <div class="at panel panel--chalk tb-count tb-over" role="status" aria-label="{extra.startsIn} {left}">
      <p class="t-body t-chalk">{extra.startsIn}</p>
      <p class="tb-bignum">{left}</p>
      <div class="tb-pips" aria-hidden="true">
        {#each [1, 2, 3] as pip (pip)}<i class:off={pip > left}></i>{/each}
      </div>
    </div>
  {/if}

  {#if view.phase === 'chin' && session.chin}
    {@const c = session.chin}
    {@const caller = c.p === 0 ? app.name : session.rival.name}
    {@const gets = c.taker === 0 ? app.name : session.rival.name}
    <div class="tb-banner" class:tb-banner--bad={!c.ok} role="status" in:slide out:slide={{ out: true }}>
      <h2>{c.ok ? extra.chin : extra.chinBad}</h2>
      <p><Icon name={c.ok ? 'i-ok' : 'i-error'} />{c.ok ? t.chinCalled(caller) : t.chinWrong(caller)}</p>
    </div>
    <div class="at panel panel--chalk tb-result tb-over">
      <div class="tb-result__row">
        {#if c.shielded}<PowerIcon id="escudo" size="sm" />{/if}
        <p class="t-body t-chalk">{c.shielded ? t.shieldSaved(gets) : t.takesPiles(gets)}</p>
      </div>
      {#if session.regain}
        {@const r = session.regain}
        <div class="tb-result__row">
          {#if r.who === 0}<PowerIcon id={r.power} size="sm" status="recovered" />{/if}
          <p class="t-body t-chalk">{r.who === 0 ? t.recovers(caller, powerName(r.power)) : t.recoversOne(caller)}</p>
        </div>
      {/if}
    </div>
  {/if}

  {#if session.paused}
    <!-- The deep veil hides the table, so nobody studies it while paused. -->
    <div class="tb-veil tb-veil--deep"></div>
    <PauseMenu {manual} bind:confirm={confirmQuit} onresume={() => session.pause(false)} {onquit} />
  {/if}
</div>

<style>
  /* The table fills the scene frame; its pieces are placed in art pixels from the frame's top-left. */
  .tb {
    position: absolute;
    inset: 0;
  }
  .tb-flex {
    display: flex;
    align-items: flex-start;
  }
  .tb-over {
    z-index: 7;
  }

  /* --- positions, phone canvas (390 x 844) --- */
  .tb-rpu {
    --x: 8;
    --y: 10;
    gap: var(--s-6);
  }
  .tb-pause {
    --x: 292;
    --y: 10;
  }
  /* The name and, next to it, what is acting on the Rival. The row hangs from its bottom edge (y 216) and wraps
     upwards, so however many tags there are it stays inside the frame and off the portrait. */
  .tb-rname {
    --x: 43;
    top: auto;
    bottom: calc(var(--px) * (var(--sh) - 216));
    max-width: calc(var(--px) * 340);
    display: flex;
    flex-wrap: wrap-reverse;
    gap: var(--s-6);
  }
  .tb-ravatar {
    --x: 43;
    --y: 216;
  }
  .tb-rhand {
    --x: 121;
    --y: 236;
  }
  .tb-rmazo {
    --x: 305;
    --y: 236;
  }
  .tb-piles {
    --x: 111;
    --y: 352;
    width: calc(var(--px) * 168);
    height: var(--card-h);
  }
  .tb-chin {
    --x: 42;
    --y: 480;
    --h-chin: 96;
    width: calc(var(--px) * 216);
  }
  .tb-mazo {
    --x: 276;
    --y: 480;
  }
  .tb-me {
    --x: 42;
    --y: 606;
    display: flex;
    align-items: center;
    gap: var(--s-8);
  }
  /* What is acting on me, over my name: same idea, hanging from y 602. */
  .tb-status {
    --x: 42;
    top: auto;
    bottom: calc(var(--px) * (var(--sh) - 602));
    max-width: calc(var(--px) * 340);
    display: flex;
    flex-wrap: wrap-reverse;
    gap: var(--s-6);
  }
  .tb-mypu {
    --x: 200;
    --y: 606;
    gap: var(--s-8);
  }
  .tb-hand {
    --x: 42;
    --y: 696;
    z-index: 3;
    gap: var(--s-6);
  }
  .tb-locktag {
    --x: 198;
    --y: 672;
  }
  .tb-cloud {
    --x: 0;
    --y: 672;
    z-index: 5;
  }
  .tb-seconds {
    --x: 169;
    --y: 712;
  }
  .tb-plaque {
    --x: 85;
    --y: 284;
  }
  .tb-toast {
    --x: 15;
    --y: 66;
    width: calc(var(--px) * 360);
  }
  .tb-count {
    --x: 105;
    --y: 330;
  }
  .tb-banner {
    top: calc(var(--px) * 468);
  }
  .tb-result {
    --x: 30;
    --y: 612;
  }

  /* --- tag over the table: always a solid plate, so the text keeps its contrast on wood --- */
  .tb-tag {
    white-space: nowrap;
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 rgba(255, 255, 255, 0.14),
      var(--s-3) var(--s-3) 0 0 var(--c-shadow);
  }

  /* --- top strip --- */
  .tb-pause :global(.btn) {
    margin: 0;
    padding: 0 var(--s-12);
    gap: var(--s-6);
  }
  /* The lesson guide covers the top strip with its own box, which has the way out. */
  .tb--tutor .tb-hud {
    display: none;
  }

  /* --- cards --- */
  .slot {
    position: relative;
    flex: none;
    width: var(--card-w);
    height: var(--card-h);
  }
  /* The mover is what travels over the table; it is always one whole card, never scaled or turned. */
  .mover {
    position: absolute;
    left: 0;
    top: 0;
    width: var(--card-w);
    height: var(--card-h);
  }
  .tb-ground {
    position: absolute;
    left: 0;
    top: 0;
    pointer-events: none;
  }
  /* Apilar: each card underneath sticks out 16 ap above the next one. */
  .hand .mover {
    top: calc(var(--px) * -16 * var(--depth, 0));
  }
  .mover.mine {
    cursor: grab;
    touch-action: none;
  }
  .mover.dragging {
    z-index: 30;
    cursor: grabbing;
  }
  .mover.dropped {
    z-index: 30;
  }
  /* Chosen: lifted 10 ap off the table (the ground shadow stays), a gold outline that follows the notched art and
     an arrow above. Never colour alone. */
  .slot.selected .mover {
    margin-top: calc(var(--px) * -10);
  }
  .slot.selected .mover :global(svg),
  .mover.dragging :global(svg),
  .pile.over .mover.top :global(svg),
  .center.glow .mover.top :global(svg),
  .tb-mazo.is-hint > :global(svg) {
    filter: drop-shadow(var(--s-2) 0 0 var(--gold-500)) drop-shadow(calc(var(--px) * -2) 0 0 var(--gold-500))
      drop-shadow(0 var(--s-2) 0 var(--gold-500)) drop-shadow(0 calc(var(--px) * -2) 0 var(--gold-500));
  }
  .slot.selected::after,
  .tb-mazo.is-hint::after {
    content: '';
    position: absolute;
    z-index: 3;
    left: calc(50% - var(--px) * 4);
    top: calc(var(--px) * -14);
    width: calc(var(--px) * 8);
    height: calc(var(--px) * 8);
    pointer-events: none;
    background:
      linear-gradient(var(--c-focus), var(--c-focus)) 0 0 / calc(var(--px) * 8) calc(var(--px) * 2) no-repeat,
      linear-gradient(var(--c-focus), var(--c-focus)) calc(var(--px) * 1) calc(var(--px) * 2) / calc(var(--px) * 6) calc(var(--px) * 2)
        no-repeat,
      linear-gradient(var(--c-focus), var(--c-focus)) calc(var(--px) * 2) calc(var(--px) * 4) / calc(var(--px) * 4) calc(var(--px) * 2)
        no-repeat,
      linear-gradient(var(--c-focus), var(--c-focus)) calc(var(--px) * 3) calc(var(--px) * 6) / calc(var(--px) * 2) calc(var(--px) * 2)
        no-repeat;
    filter: drop-shadow(var(--s-1) var(--s-1) 0 var(--ink-0));
  }
  .slot.selected::after {
    top: calc(var(--px) * (-24 - 16 * var(--under, 0)));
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
    font: 400 var(--fs-body) / calc(var(--px) * 18) var(--font-text);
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

  /* --- the Rival's side: the top 52 ap of each card, as if held behind the far edge of the table. The cut is on
     the card itself (not an `overflow: hidden` box around it), so a card can fly out of the hand in one piece. --- */
  .foehand .slot,
  .foedeck {
    width: var(--card-w);
    height: calc(var(--px) * 52);
  }
  .foehand .slot + .slot {
    margin-left: calc(var(--px) * -38); /* step 34 ap: four backs stay countable */
  }
  .mover.peek {
    clip-path: inset(0 0 calc(var(--px) * 48) 0);
  }
  .foedeck .tb-tag,
  .tb-mazo .tb-tag {
    position: absolute;
    left: calc(var(--px) * 6);
    bottom: calc(var(--px) * 6);
  }

  /* --- Montones: the top card and up to three underneath, each 3 ap left and 2 ap up, dimmed with a checker --- */
  .tb-pile {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    width: var(--card-w);
    height: var(--card-h);
  }
  .tb-pile + .tb-pile {
    left: calc(var(--px) * 96);
  }
  /* A touch area larger than the card, to drop or tap without aiming. */
  .tb-pile::after {
    content: '';
    position: absolute;
    inset: calc(var(--px) * -10);
  }
  .tb-pile.armed {
    cursor: pointer;
  }
  .mover.stacked {
    left: calc(var(--px) * -3 * var(--depth, 0));
    top: calc(var(--px) * -2 * var(--depth, 0));
  }
  .mover.stacked:not(.top)::after {
    content: '';
    position: absolute;
    inset: 0;
    background: conic-gradient(rgba(26, 16, 12, 0.55) 25%, transparent 0 50%, rgba(26, 16, 12, 0.55) 0 75%, transparent 0) 0 0 /
      var(--s-2) var(--s-2);
  }
  .tb-needs {
    position: absolute;
    z-index: 2;
    left: calc(var(--px) * -4);
    top: calc(100% + var(--px) * 4);
  }

  /* --- Mazo: the card back with the edge of the pack stepped down and right --- */
  .tb-mazo {
    display: block;
    width: var(--card-w);
    height: var(--card-h);
  }
  .tb-mazo:disabled {
    cursor: default;
  }
  .tb-mazo > :global(svg) {
    box-shadow:
      var(--s-2) var(--s-2) 0 0 var(--bone-300),
      var(--s-3) var(--s-3) 0 0 var(--ink-0),
      var(--s-4) var(--s-4) 0 0 var(--bone-300),
      var(--s-6) var(--s-6) 0 0 var(--ink-0);
  }

  /* --- Chin button: a tall red plate with a gold line inside, a glass on each side of the word --- */
  .tb-chin :global(.btn) {
    width: 100%;
    min-height: calc(var(--px) * var(--h-chin));
    margin: 0;
    padding: 0;
    gap: var(--s-12);
    font: 400 var(--fs-display) / var(--lh-display) var(--font-display);
    text-shadow: 0 var(--s-3) 0 var(--red-900);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--btn-hi),
      inset var(--px) 0 0 0 var(--btn-hi),
      inset 0 calc(var(--px) * -3) 0 0 var(--btn-lo),
      inset calc(var(--px) * -1) 0 0 0 var(--btn-lo),
      inset 0 0 0 calc(var(--px) * 4) var(--red-700),
      inset 0 0 0 calc(var(--px) * 5) var(--gold-500),
      inset 0 0 0 calc(var(--px) * 6) var(--red-900),
      0 calc(var(--px) * var(--drop)) 0 0 var(--c-shadow);
  }
  .tb-chin :global(.btn:active) {
    box-shadow:
      var(--pix-outline),
      inset 0 calc(var(--px) * 3) 0 0 var(--btn-lo),
      inset 0 0 0 calc(var(--px) * 4) var(--red-700),
      inset 0 0 0 calc(var(--px) * 5) var(--gold-500),
      0 calc(var(--px) * var(--drop)) 0 0 var(--c-shadow);
  }
  /* The plate has no room for the hover arrow of a plain button. */
  .tb-chin :global(.btn::before) {
    display: none;
  }
  .tb-glass {
    display: block;
    flex: none;
    width: calc(var(--px) * 16);
    height: calc(var(--px) * 21);
  }
  /* Ojo del Timbero and the Montones really match: the Chin button gets the gold ring too. */
  .tb-chin.glow :global(.btn) {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 3);
  }

  /* --- my side --- */
  .tb-me .tb-tag {
    margin-bottom: var(--s-4);
  }
  /* A power up slot with its state word under it. */
  .tb-pw {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: calc(var(--px) * 44);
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
  .tb-mazo:focus-visible {
    outline: var(--s-2) solid var(--c-focus);
    outline-offset: var(--s-4);
  }
  @media (hover: hover) {
    .power:hover:not(:disabled) {
      transform: translateY(calc(var(--px) * -2));
    }
  }
  .tb-st {
    margin-top: var(--s-6);
    font: 400 var(--fs-body) / calc(var(--px) * 16) var(--font-text);
    color: var(--bone-100);
    white-space: nowrap;
    text-shadow:
      var(--s-1) 0 0 var(--ink-0),
      calc(var(--px) * -1) 0 0 var(--ink-0),
      0 var(--s-1) 0 var(--ink-0),
      0 calc(var(--px) * -1) 0 var(--ink-0),
      var(--s-1) var(--s-1) 0 var(--ink-0),
      var(--s-2) var(--s-2) 0 var(--ink-0);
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
    width: calc(var(--px) * 180);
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
  .tb-banner {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 7;
    box-sizing: border-box;
    text-align: center;
    padding: var(--s-8) var(--s-16) var(--s-16);
    background: var(--red-700);
    color: var(--bone-100);
    box-shadow:
      0 calc(var(--px) * -4) 0 0 var(--gold-500),
      0 calc(var(--px) * -8) 0 0 var(--ink-0),
      0 calc(var(--px) * 4) 0 0 var(--gold-500),
      0 calc(var(--px) * 8) 0 0 var(--ink-0),
      0 calc(var(--px) * 16) 0 0 rgba(26, 16, 12, 0.55);
  }
  .tb-banner h2 {
    margin: 0;
    font: 400 var(--fs-title) / var(--lh-title) var(--font-display);
    color: var(--bone-100);
    text-shadow: 0 var(--s-4) 0 var(--red-900);
  }
  .tb-banner p {
    margin: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--s-8);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-100);
  }
  .tb-banner :global(.glyph) {
    color: var(--green-100);
  }
  .tb-banner--bad {
    background: var(--wall-900);
    box-shadow:
      0 calc(var(--px) * -4) 0 0 var(--red-500),
      0 calc(var(--px) * -8) 0 0 var(--ink-0),
      0 calc(var(--px) * 4) 0 0 var(--red-500),
      0 calc(var(--px) * 8) 0 0 var(--ink-0),
      0 calc(var(--px) * 16) 0 0 rgba(26, 16, 12, 0.55);
  }
  .tb-banner--bad h2 {
    font-size: var(--fs-display);
    line-height: var(--lh-display);
    color: var(--red-100);
    text-wrap: balance;
    padding-top: var(--s-4);
  }
  .tb-banner--bad p {
    color: var(--bone-100);
  }
  .tb-banner--bad :global(.glyph) {
    color: var(--red-500);
  }
  .tb-result {
    width: calc(var(--px) * 330);
    display: grid;
    gap: var(--s-8);
    padding: var(--s-12) var(--s-16);
  }
  .tb-result__row {
    display: flex;
    align-items: center;
    gap: var(--s-12);
  }
  .tb-plaque {
    width: calc(var(--px) * 220);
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
  .tb-toast p {
    margin: 0;
  }
  .tb-cloud {
    display: block;
    width: calc(var(--px) * 390);
    height: calc(var(--px) * 170);
    max-width: none;
    image-rendering: pixelated;
    pointer-events: none;
  }
  .tb-seconds {
    width: calc(var(--px) * 52);
    height: calc(var(--px) * 52);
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
    /* Chin slap: everything on the table jumps on whole art pixels. */
    .tb.is-slap {
      animation: tb-slap 160ms steps(1, end) both;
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
        translate: 0 calc(var(--px) * 24);
      }
    }
  }

  /* --- wide canvas (720 x 450). The Chin button goes to the right of the Montones and the hand sits in the middle. --- */
  @media (orientation: landscape) {
    .tb-pause {
      --x: 626;
    }
    /* The name ends 4 ap before the portrait (x 216) and the tags pile up over it. */
    .tb-rname {
      left: auto;
      right: calc(var(--px) * (var(--sw) - 212));
      bottom: calc(var(--px) * (var(--sh) - 160));
      flex-direction: column-reverse;
      flex-wrap: nowrap;
      align-items: flex-end;
    }
    .tb-ravatar {
      --x: 216;
      --y: 92;
    }
    .tb-rhand {
      --x: 296;
      --y: 112;
    }
    .tb-rmazo {
      --x: 488;
      --y: 112;
    }
    .tb-piles {
      --x: 276;
      --y: 184;
    }
    .tb-chin {
      --x: 460;
      --y: 212;
      --h-chin: 60;
      width: calc(var(--px) * 164);
    }
    .tb-mazo {
      --x: 468;
      --y: 316;
    }
    .tb-hand {
      --x: 148;
      --y: 316;
    }
    .tb-me {
      --x: 40;
      --y: 322;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--s-6);
    }
    .tb-status {
      --x: 40;
      bottom: calc(var(--px) * (var(--sh) - 316));
      flex-direction: column-reverse;
      flex-wrap: nowrap;
      align-items: flex-start;
    }
    /* 12 ap lower, so the state words clear the ashtray painted on the table. */
    .tb-mypu {
      --x: 560;
      --y: 348;
    }
    /* The overlays are only drawn for the phone in the mockups; here they keep the same place relative to what
       they talk about: the hand, the Montones, the middle of the frame. */
    .tb-locktag {
      --x: 304;
      --y: 292;
    }
    .tb-cloud {
      --x: 106;
      --y: 280; /* the cloud is 170 ap tall: it ends on the bottom edge of the frame */
    }
    .tb-seconds {
      --x: 275;
      --y: 340;
    }
    .tb-plaque {
      --x: 44;
      --y: 216;
    }
    .tb-toast {
      --x: 180;
      --y: 10;
    }
    .tb-count {
      --x: 270;
      --y: 150;
    }
    .tb-banner {
      top: calc(var(--px) * 150);
    }
    .tb-result {
      --x: 195;
      --y: 300;
    }
  }
</style>
