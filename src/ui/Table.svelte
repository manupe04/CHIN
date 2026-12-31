<!--
  Table: the Partida on a wooden table seen in perspective (S17). It fills whatever room it is given: the table
  surface is drawn by table/Surface.svelte, and table/layout.ts says where each card lies on it for that size (a screen lying down: the game is landscape only). The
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
  import { untrack } from 'svelte';
  import type { TransitionConfig } from 'svelte/transition';
  import { canStack, isJoker, neededValues, pileSize, turningPiles, visibleTops } from '../engine/rules';
  import { POWER_KIND, TIMING, type Card as CardT, type PowerId } from '../engine/types';
  import { app, session } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';
  import PowerIcon from './PowerIcon.svelte';
  import Motes from './motion/Motes.svelte';
  import Rising, { type Speck } from './motion/Rising.svelte';
  import { preloadArt, reducedMotion as still } from './powerStrip';
  import Icon from './atoms/Icon.svelte';
  import Portrait from './atoms/Portrait.svelte';
  import chopp from '../assets/pixel/scenery/props/chopp.svg';
  import ashtray from '../assets/pixel/scenery/props/cenicero.svg';
  import PauseMenu from './table/PauseMenu.svelte';
  import PowerFx from './table/PowerFx.svelte';
  import { chinGuard, powerFx, type FxLimit, type PowerFx as Fx } from './table/powerFx';
  import { PAUSE_ICON } from './table/art';
  import { CHIN_BEATS, chinLit, chinScene } from './table/chin';
  import ChinButton from './table/ChinButton.svelte';
  import ChinToast from './table/ChinToast.svelte';
  import StatusIcon from './table/StatusIcon.svelte';
  import { carry, fly, offset, place, snap } from './table/flight';
  import { actionFor, HAND_KEYS, keyLabel, noticeSide, POWER_KEYS } from './table/keys';
  import { faceMatrix, outline, needsSpot, pileFan, stackLift, stackRise, tableLayout, type Lying, type Place } from './table/layout';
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

  /** What moves on the two things left on the table: the bubbles of the beer and the smoke of the cigarette. */
  const BEER: Speck[] = [
    { x: 6, y: 4, rise: 6, ms: 1900 },
    { x: 11, y: 4, rise: 6, ms: 2500 },
    { x: 8, y: 4, rise: 6, ms: 2200 },
  ];
  const SMOKE: Speck[] = [0, 1, 2].map(() => ({ x: 17, y: 12, rise: 18, ms: 5400 }));

  /** With "reduce motion" (`still`) nothing travels: cards and banners are simply there. */
  const NONE: TransitionConfig = { duration: 0 };

  const deckOf = (who: 0 | 1) => document.querySelector(who === 0 ? '.mydeck' : '.foedeck');

  /** A card that shows up without coming from another part of the table comes out of its owner's Mazo. */
  function deal(node: Element, params: { delay?: number }, intro: boolean): TransitionConfig {
    // The fake card of the Espejismo does not travel: it turns up in place (see `.fake` in the styles).
    if (!intro || still() || node.classList.contains('fake')) return NONE;
    const pile = (node.closest('.pile') as HTMLElement | null)?.dataset.pile;
    // A card of a Montón that was turned over was already there.
    if (pile && (view.turned[Number(pile)].length || view.lapped[Number(pile)])) return NONE;
    const deck = deckOf(pile ? (Number(pile) as 0 | 1) : node.closest('.myhand') ? 0 : 1);
    if (!deck) return NONE;
    const { dx, dy, scale } = offset(deck, node);
    return fly(dx, dy, { scale, delay: params.delay });
  }
  const [carryOut, carryIn] = carry(deal);
  /** A Barajar that just landed: its effect shows the cards crossing, so the cards themselves only change places. */
  const shuffling = () => session.notice?.power === 'barajar' && session.notice.n !== seen;
  /** Hand to Montón, hand to hand (Apilar): the card flies from where it was. */
  const send = (node: Element, params: { key: number }) => (still() || shuffling() ? NONE : carryOut(node, params));
  const receive = (node: Element, params: { key: number; delay?: number }) =>
    still() || shuffling() ? NONE : carryIn(node, params);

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
    let delay = 0;
    if (n && n.n !== seen && n.power === 'estocada' && !n.blocked) {
      taker = n.who === 0 ? 1 : 0;
      // They stay until the sword reaches them.
      delay = powerFx({ power: n.power, who: n.who, blocked: false, piles: sizes, mirage: null })?.strike ?? 0;
    }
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
    return fly(dx, dy, { scale, delay, duration: 280, arc: false });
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

  /** The chosen card. It is the card, not its position: a Barajar of the Rival moves it. */
  let picked = $state<number | null>(null);
  const selected = $derived.by(() => {
    const slot = picked === null ? -1 : me.hand.findIndex((c) => c?.id === picked);
    return slot < 0 ? null : slot;
  });
  /** The card being dragged: where the pointer went down and how far the card has moved since. */
  let drag = $state<{ id: number; slot: number; sx: number; sy: number; x: number; y: number; moved: boolean; done: boolean } | null>(null);
  let over = $state<number | null>(null);
  let shake = $state<number | null>(null);
  let confirmQuit = $state(false);
  let toast = $state<typeof session.notice>(null);
  let root = $state<HTMLElement>();
  /** The effect of the power up just used, and the Escudo del Mozo stopping a Chin (table/PowerFx.svelte). */
  type Shown = { n: number; fx: Fx; from: Point | null; at: Point & { w: number; h: number; limit: FxLimit | null } };
  type Point = { x: number; y: number };
  let shot = $state<Shown | null>(null);
  let guard = $state<Shown | null>(null);
  /** My power up just recovered with a Chin: it shows its mark until the table is cleared. */
  let fresh = $state<number | null>(null);
  let seen = 0;
  /** Cards on each Montón before the last change: what an Estocada looked at to choose one. */
  let sizes: [number, number] = [0, 0];

  const handOf = (side: 'near' | 'far') => (side === 'near' ? '.myhand' : '.foehand');

  /** Measures what an effect touches. Nothing to show under "reduce motion": the pop-up and the tags say it. */
  function stage(n: number, fx: Fx | null, from: string | null): Shown | null {
    if (!fx || !root || still()) return null;
    const find = (selector: string) => root!.querySelector(selector);
    const spot = fx.at;
    const target = find(
      spot.zone === 'hand' ? handOf(spot.side)
        : spot.zone === 'deck' ? (spot.side === 'near' ? '.mydeck' : '.foedeck')
          : spot.zone === 'pile' ? `.pile[data-pile="${spot.pile}"]`
            : '.center',
    );
    if (!target) return null;
    const origin = from ? find(from) : null;
    const at = place(target, root);
    // The glasses touch above the middle of the Montones, by as much as ¡CHIN! needs (table/ChinToast.svelte).
    if (spot.zone === 'toast') at.y -= 20 * toastArt;
    const row = place(find('.center')!, root);
    const limit: FxLimit | null =
      spot.zone === 'hand' ? { side: spot.side, y: row.y + ((spot.side === 'near' ? 1 : -1) * row.h) / 2 } : null;
    return { n, fx, from: origin && place(origin, root), at: { ...at, limit } };
  }

  $effect(preloadArt);
  $effect(() => {
    const r = session.rejected;
    if (!r) return;
    shake = r.slot;
    const id = setTimeout(() => (shake = null), 320);
    return () => clearTimeout(id);
  });
  $effect(() => {
    const n = session.notice;
    if (!n || !root) {
      shot = null;
      return;
    }
    toast = n;
    seen = n.n;
    const next = untrack(() => {
      const mirage = view.players[1].mirage?.pile ?? null;
      const fx = powerFx({ power: n.power, who: n.who, blocked: n.blocked, piles: sizes, mirage });
      // The Espejismo comes out of the other Montón; everything else from who used it.
      const from =
        n.power === 'espejismo' && mirage !== null
          ? `.pile[data-pile="${1 - mirage}"]`
          : n.who === 0
            ? `.power[data-id="${n.power}"]`
            : '.plate.foe';
      return stage(n.n, fx, from);
    });
    shot = next;
    const id = setTimeout(() => (toast = null), 3000);
    return () => clearTimeout(id);
  });
  /* Declared after the effect above, so that one still reads the sizes of before. */
  $effect(() => {
    sizes = [pileSize(view, 0), pileSize(view, 1)];
  });
  $effect(() => {
    const c = session.chin;
    // The next Chin starts from nothing, so its flash plays again.
    if (!c || !root) {
      guard = null;
      return;
    }
    const next = untrack(() => {
      const fx = chinGuard(c);
      return fx && stage(1, fx, null);
    });
    guard = next;
  });
  $effect(() => {
    const r = session.regain;
    if (r?.who !== 0) return;
    fresh = r.index;
    const id = setTimeout(() => (fresh = null), TIMING.chinPause + 1400);
    return () => clearTimeout(id);
  });
  $effect(() => {
    if (picked !== null && selected === null) picked = null;
  });
  /* The card under the finger was moved or taken: it is let go, or another one would be played in its place. */
  $effect(() => {
    if (drag && !drag.done && me.hand[drag.slot]?.id !== drag.id) cancel();
  });

  /** Goes by the clock, not by `view`, which only changes when something happens at the table. */
  const fooled = $derived(!!me.mirage && now < me.mirage.until);
  /**
   * What is drawn on each Montón: the last cards and, under an Espejismo, the fake one on top. One that was
   * turned over shows the backs of the cards still to come under them.
   */
  const stacks = $derived.by(() => {
    const tops = fooled ? visibleTops(view, 0) : [];
    return view.piles.map((pile, i) => {
      const coming = view.turned[i];
      const faces = pile.slice(coming.length ? -3 : -4);
      const cards: { card: CardT; back?: boolean }[] = [
        ...coming.slice(-(4 - faces.length)).map((card) => ({ card, back: true })),
        ...faces.map((card) => ({ card })),
      ];
      const top = tops[i];
      if (top && top.id < 0) cards.push({ card: top });
      return cards;
    });
  });
  const needs = $derived(
    // Nothing under a fake card: only a Comodín asks for values, so it would give the Espejismo away.
    view.piles.map((pile, i) => {
      const fake = (stacks[i].at(-1)?.card.id ?? 0) < 0;
      return !fake && pile.length && isJoker(pile[pile.length - 1]) ? neededValues(pile) : undefined;
    }),
  );
  /** The Montones this Bloqueo turns over, for lack of a card from a Mazo. */
  const turning = $derived(turningPiles(view));
  const eyeOn = $derived(now < me.eyeUntil);
  /** The button turns gold on a real match, never on an Espejismo; the Montones themselves only light up under the Ojo del Timbero. */
  const lit = $derived(chinLit(view));
  const glow = $derived(eyeOn && lit);

  /* --- the Chin in course: what the cinematic says and where the Montones go --- */
  const call = $derived(view.phase === 'chin' ? session.chin : null);
  const scene = $derived(call && chinScene(call));
  const nameOf = (who: 0 | 1) => (who === 0 ? app.name : session.rival.name);
  const lines = $derived(
    call && {
      call: call.ok ? t.chinCalled(nameOf(call.p)) : t.chinWrong(nameOf(call.p)),
      blocked: call.shielded ? t.blocked : null,
      take: call.shielded ? t.shieldSaved(nameOf(call.taker)) : t.takesPiles(nameOf(call.taker)),
    },
  );
  /** My power up that this Chin gives back: it stays spent behind the veil and returns when the table is cleared. */
  const returning = $derived(call && session.regain?.who === 0 ? session.regain.index : null);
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

  /** What is acting on a side: off the cards, as an icon with the time it has left (table/StatusIcon.svelte). */
  type Acting = { id: PowerId; until: number; span: number };
  const acting = (list: (Acting | false)[]) => list.filter((a) => !!a);
  const myActing = $derived(
    acting([
      now < me.shieldUntil && { id: 'escudo', until: me.shieldUntil, span: TIMING.shield },
      eyeOn && { id: 'ojo', until: me.eyeUntil, span: TIMING.eye },
      haze && { id: 'espejismo', until: foe.mirage!.until, span: TIMING.mirage },
    ]),
  );
  const foeActing = $derived(
    acting([
      now < foe.shieldUntil && { id: 'escudo', until: foe.shieldUntil, span: TIMING.shield },
      foeLocked && { id: 'cerrojo', until: foe.lockedUntil, span: TIMING.lock },
      foeFogged && { id: 'niebla', until: foe.fogUntil, span: TIMING.fog },
    ]),
  );
  /** Mine that stay on as an icon do not need the pop-up as well. */
  const STAYS: PowerId[] = ['escudo', 'ojo', 'espejismo'];

  function play(slot: number, pile: 0 | 1) {
    session.send({ type: 'play', slot, pile });
    picked = null;
  }

  /** Choose a card; if another one of the same value is already chosen, they stack. */
  function pick(slot: number) {
    if (selected !== null && canStack(me, selected, slot)) {
      session.send({ type: 'stack', from: selected, to: slot });
      picked = null;
    } else picked = selected === slot ? null : (me.hand[slot]?.id ?? null);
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
      picked = null;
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
  /** Whole factor for the cinematic of a Chin. */
  const toastArt = $derived(fullH < 560 ? 2 : art + 2);
  const lay = $derived(
    tableLayout({ w: safeW || 844, h: safeH || 390, art, reserve, powers: me.powers.length, big: !!session.tutor }),
  );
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
  /** The middle of the table, where what is said over it goes: not always the middle of the screen. */
  const axis = $derived(lay.vp.x);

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

<!-- Where a card is missing: its outline on the table, dashed in art pixels. -->
{#snippet gapShape(p: Lying)}
  <svg width={p.w} height={p.h} aria-hidden="true" shape-rendering="crispEdges">
    <polygon points={outline(p, 4 * art).map((c) => `${c.x},${c.y}`).join(' ')} />
  </svg>
{/snippet}

{#snippet status(list: Acting[], place: string, mine = false)}
  {#if list.length}
    <div class="tb-status" class:tb-status--mine={mine} style={place}>
      {#each list as { id, until, span } (id)}
        <StatusIcon
          {id}
          left={(until - now) / span}
          label={`${count(until)} s`}
          name={extra.timed(powerName(id), count(until))}
        />
      {/each}
    </div>
  {/if}
{/snippet}

<svelte:window onkeydown={key} />
<svelte:document onvisibilitychange={autoPause} />

<div
  class="tb"
  class:tb--tutor={!!session.tutor}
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
  <Motes />
  <!-- Two things left on the table, far from anything to tap: only where a wide screen has bare wood to spare. -->
  {#if fullW >= 1100}
    <!-- The left one only where the power ups stand far enough in to leave it its place. -->
    {#if !lay.rail || lay.rail.x > Math.max(128, fullW * 0.12) + 136}
      <div class="tb-prop tb-prop--left"><img src={chopp} alt="" /><Rising specks={BEER} colour="var(--gold-100)" /></div>
    {/if}
    <div class="tb-prop tb-prop--right"><img src={ashtray} alt="" /><Rising specks={SMOKE} colour="var(--bone-400)" sway /></div>
  {/if}

  <div class="tb-safe" bind:this={safe} bind:clientWidth={safeW} bind:clientHeight={safeH}>
    <h1 class="sr-only">{extra.matchVs(session.rival.name)}</h1>

    <section aria-label={extra.rivalSeat(session.rival.name)}>
      <!-- Top strip: who the Rival is on the left, pause on the right. Their power ups are theirs to know. -->
      <div class="tb-rival tb-hud" style:max-width="{foeArea.x - 16}px">
        <div class="tb-chip plate foe">
          <Portrait recipe={session.rival.avatar} size="sm" />
          <span class="tb-name">{session.rival.name}</span>
        </div>
      </div>

      <div class="tb-zone hand foehand" style={box(foeArea)} role="img" aria-label={foeHandLabel}>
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
      {@render status(foeActing, `left:${lay.status.foe.x}px;top:${lay.status.foe.y}px;width:${lay.status.foe.w}px`)}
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
          {@const strike = shot?.fx.at.zone === 'pile' && shot.fx.at.pile === i ? shot.fx.strike : null}
          {@const to = scene?.to === 'near' ? lay.myDeck : scene?.to === 'far' ? lay.foeDeck : null}
          <button
            class="pile tb-pile"
            class:sweep={!!scene && !still()}
            class:sweep--out={!!scene && !to}
            class:over={over === i}
            class:armed={selected !== null || (drag?.moved && !drag.done)}
            class:struck={strike !== null}
            data-pile={i}
            style="{box(p, centre)};--strike:{strike ?? 0}ms;--sweep:{CHIN_BEATS.sweep}ms;--sweep-ms:{CHIN_BEATS.sweepMs}ms{to
              ? `;--tx:${to.x + to.w / 2 - p.x - p.w / 2}px;--ty:${to.y + to.h / 2 - p.y - p.h / 2}px;--ts:${to.w / p.w}`
              : ''}"
            onclick={() => tapPile(i)}
            aria-label={extra.pile(i + 1)}
          >
            {#each stacks[i] as { card, back }, k (back ? `back${card.id}` : card.id)}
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
                <div class="face" style={face(p)}><Card {card} {back} /></div>
              </div>
            {/each}
            {#if needs[i]}
              {@const spot = needsSpot(p)}
              <span class="tag tag--gold tb-tag tb-needs" style="left:{snap(spot.x)}px;top:{spot.y}px">{t.needs(needs[i]![0], needs[i]![1])}</span>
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
          <span class="tb-gap">{@render gapShape(lay.myDeck)}</span>
        {/if}
        <span class="tag tb-tag tb-count-tag">{deckTag(me.deck.length, lay.myDeck)}</span>
      </button>
      <div class="tb-chip plate mine tb-me" style:max-width="{myArea.x - 16}px">
        <Portrait recipe={app.avatar} photo={app.photo} size="sm" />
        <span class="tb-name">{app.name}</span>
      </div>
      {#if lay.rail}
        <div
          class="tb-mypu powers"
          role="group"
          aria-label={extra.myPowers}
          style="{box(lay.rail)};--px:{art * lay.power.zoom}px;grid-template-columns:repeat({lay.power.cols},auto)"
        >
          {#each me.powers as pw, index (index)}
            {@const out = pw.used || returning === index}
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
                <PowerIcon id={pw.id} size="sm" status={out ? 'spent' : fresh === index ? 'recovered' : 'ready'} />
              </button>
              <kbd class="tb-cap tb-cap--pw" aria-hidden="true">{keyLabel(POWER_KEYS[index])}</kbd>
              <span class="tb-st" aria-hidden="true">{out ? extra.spent : extra.ready}</span>
            </div>
          {/each}
        </div>
      {/if}
      {@render status(myActing, `right:${lay.status.mine.right}px;bottom:${lay.status.mine.bottom}px;width:${lay.status.mine.w}px`, true)}
      <div class="tb-zone hand myhand" class:lock={locked} class:fog={fogged} style={box(myArea)} role="group" aria-label={extra.myHand}>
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
              <span class="tb-gap" role="img" aria-label={extra.emptySlot}>
                {@render gapShape(p)}
                {#if manual && me.deck.length}<span class="tb-gap__word">{extra.tapDeck}</span>{/if}
              </span>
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
      <span class="tag tag--red tb-tag tb-locktag tb-over" role="status" style="top:{myArea.y + 8}px;left:{axis}px">
        <Icon name="i-warn" />{extra.noPlay(count(me.lockedUntil))}
      </span>
    {/if}
    <!-- Humo del Salón on me: a cloud over the hand, which is face down, and the seconds left. -->
    {#if fogged}
      <img class="tb-cloud" src={cloud} alt="" width="390" height="170" style="top:{myArea.y - 24 * art}px;left:{axis}px" />
      <div class="panel panel--chalk tb-seconds tb-over" role="status" aria-label={extra.secondsLeft(count(me.fogUntil))} style="top:{myArea.y + myArea.h / 2}px;left:{axis}px">
        {count(me.fogUntil)}
      </div>
    {/if}

    {#if view.phase === 'playing' && view.stallUntil}
      <div class="panel panel--chalk tb-plaque tb-over" role="status" style="top:{centre.y}px;left:{axis}px">
        <b>{t.stall}</b><span>{turning ? extra.turnIn(count(view.stallUntil), turning) : extra.newCardIn(count(view.stallUntil))}</span>
      </div>
    {/if}

    <!-- The pop-up is drawn for the eyes; this line, always in place, is what a screen reader hears. -->
    <p class="sr-only" role="status">
      {#if toast}{t.used(toast.who === 0 ? app.name : session.rival.name, powerName(toast.power))}. {toast.blocked ? t.blocked : i18n.power(toast.power).short}{/if}
    </p>
    {#if toast && !(toast.who === 0 && STAYS.includes(toast.power))}
      {#key toast.n}
        {@const side = noticeSide(toast.who)}
        <div
          class="tb-pop tb-pop--{side}"
          class:tb-pop--strip={side === 'left' || lay.notice.top}
          style={toast.who === 0
            ? `top:${lay.notice.near}px;width:${lay.notice.w}px`
            : `top:${lay.notice.far}px;max-width:${lay.notice.farW}px`}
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
      <div class="panel panel--chalk tb-count tb-over" role="status" aria-label="{extra.startsIn} {left}" style="top:{centre.y + centre.h / 2}px;left:{axis}px">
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
        k={toastArt}
        x={centre.x + centre.w / 2}
        y={centre.y + centre.h / 2}
        farY={foeArea.y + foeArea.h / 2}
        nearY={myArea.y + myArea.h / 2}
        title={extra.chinBad}
        who={{ near: { recipe: app.avatar, photo: app.photo }, far: { recipe: session.rival.avatar } }}
      />
    {/if}
  </div>

  {#if shot}
    {#key shot.n}
      <PowerFx fx={shot.fx} from={shot.from} at={shot.at} paused={session.paused} ondone={() => (shot = null)} />
    {/key}
  {/if}
  {#if guard}
    <PowerFx fx={guard.fx} from={null} at={guard.at} paused={session.paused} ondone={() => (guard = null)} />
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
  /* The lesson guide lies under the table and keeps the bottom inset itself. */
  .tb--tutor .tb-safe {
    bottom: 0;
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
  .tb.is-chin .tb-needs,
  .tb.is-chin .tb-cap {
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
    left: max(12%, 128px);
    top: 40%;
    --u: 6px;
    width: calc(20 * var(--u));
    height: calc(20 * var(--u));
  }
  /* A lesson draws the power up twice as big, over the left one's place. */
  .tb--tutor .tb-prop--left {
    display: none;
  }
  .tb-prop--right {
    right: 2%;
    top: 16%;
    --u: 5px;
    width: calc(28 * var(--u));
    height: calc(24 * var(--u));
  }
  .tb-prop img {
    display: block;
    width: 100%;
    height: 100%;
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
  /* A name stays on one line, cut only where there is no room for it. */
  .tb-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1;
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
  /* Empty position: the card's outline in dashes, and a word while there is something to refill it with. The box
     around it stays the drop target. */
  .tb-gap {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font: 400 var(--fs-body) / 1.1 var(--font-text);
    color: var(--bone-100);
  }
  .tb-gap svg {
    position: absolute;
    inset: 0;
  }
  .tb-gap polygon {
    fill: rgba(26, 16, 12, 0.45);
    stroke: var(--wood-300);
    stroke-width: 2px;
    stroke-dasharray: 8px 6px;
  }
  .tb-gap__word {
    position: relative;
    font-size: var(--fs-small);
    line-height: 1;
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
  /* On the Comodín, not under it: there the stacks of the Mano would cover it (`needsSpot` in table/layout.ts). */
  .tb-needs {
    position: absolute;
    z-index: 2;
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

  /* --- my side: the name in its corner, the power ups beside the cards (table/layout.ts places them) --- */
  .tb-me {
    position: absolute;
    left: var(--s-8);
    bottom: var(--s-8);
  }
  /* `--px` comes with the element: the art's factor, twice it in the lesson of the power ups. */
  .tb-mypu {
    position: absolute;
    display: grid;
    gap: 8px;
    justify-items: center;
    align-content: start;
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

  /* --- what is acting on each side, off the cards (table/layout.ts places it) --- */
  .tb-status {
    --px: calc(1px * var(--art));
    position: absolute;
    z-index: 4;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 6px;
    pointer-events: none;
  }
  /* From its bottom right corner: leftward while there is room, then up. */
  .tb-status--mine {
    flex-flow: row-reverse wrap-reverse;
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
  /* What is acting on a Mano and for how long stays over the effect that starts it (table/PowerFx.svelte, 8). */
  .tb:not(.is-chin) :is(.tb-locktag, .tb-seconds) {
    z-index: 9;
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
  /* The Rival's lies over their own chip, which has no height to spare, and mine on the narrowest phones has no
     room beside the Montones: a low strip. */
  .tb-pop--right.tb-pop--strip {
    right: 64px;
  }
  .tb-pop--strip {
    flex-direction: row;
    gap: var(--s-8);
    padding: var(--s-4) var(--s-12);
    text-align: start;
  }
  .tb-pop--strip b {
    font-size: var(--fs-body);
  }

  /* --- overlays --- */
  /* past the safe areas, to the edges of the screen: the table clips it */
  .tb-veil {
    position: absolute;
    inset: -100px;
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

  @media (prefers-reduced-motion: no-preference) {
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
    /* The sword of an Estocada lands: the cards jump, by less than the touch margin around them. */
    .tb-pile.struck .face {
      animation: tb-struck 160ms steps(1, end) var(--strike);
    }
    @keyframes tb-struck {
      0% {
        translate: 0 calc(var(--art) * -3px);
      }
      50% {
        translate: 0 calc(var(--art) * 1px);
      }
      75% {
        translate: 0 0;
      }
    }
    /* A pause holds the Chin where it is, like the clock of the engine. */
    .tb.is-paused :global(.ct *),
    .tb.is-paused :global(.pfx *),
    .tb.is-paused :global(.ct *::after),
    .tb.is-paused .tb-pile.struck .face,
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
