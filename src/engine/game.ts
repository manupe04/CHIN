import {
  buildDeck,
  canDraw,
  canPlay,
  canStack,
  canTurn,
  cardCount,
  deckCount,
  hasPlay,
  isChin,
  mirageTargets,
  other,
  pileSize,
  random,
  shuffle,
} from './rules';
import {
  ALL_POWERS,
  POWERS_DEALT,
  TIMING,
  type Card,
  type Command,
  type GameEvent,
  type GameState,
  type Options,
  type PlayerIndex,
  type PlayerState,
  type PowerId,
  type RejectReason,
} from './types';

const HAND_SIZE = 4;

function newPlayer(cards: Card[], powers: PowerId[]): PlayerState {
  return {
    hand: cards.slice(0, HAND_SIZE),
    under: Array.from({ length: HAND_SIZE }, () => []),
    deck: cards.slice(HAND_SIZE),
    powers: powers.map((id) => ({ id, used: false })),
    shieldUntil: 0,
    lockedUntil: 0,
    fogUntil: 0,
    eyeUntil: 0,
    mirage: null,
  };
}

/** Los power ups que se pueden repartir en una partida: el Servicio solo sirve si se repone a mano. */
export const powerPool = (options: Pick<Options, 'refill'>): PowerId[] =>
  ALL_POWERS.filter((id) => options.refill === 'manual' || id !== 'servicio');

/** `chosen` son los power ups que eligió el jugador 0; los que falten, y los del rival, salen al azar. */
export function createGame(seed: number, options: Options, chosen: readonly PowerId[] = []): GameState {
  const state: GameState = {
    rng: seed | 0,
    t: 0,
    phase: 'countdown',
    options: { ...options, decks: deckCount(options.decks) },
    players: [newPlayer([], []), newPlayer([], [])],
    piles: [[], []],
    turned: [[], []],
    lapped: [false, false],
    phaseUntil: TIMING.countdown,
    stallUntil: 0,
    pendingChin: null,
    lastPlayer: null,
    winner: null,
  };
  const cards = shuffle(state, buildDeck(state.options.decks));
  const half = cards.length / 2;
  const pool = powerPool(options);
  const deal = (picked: readonly PowerId[]) =>
    options.powerUps
      ? [...new Set([...picked.filter((id) => pool.includes(id)), ...shuffle(state, [...pool])])].slice(0, POWERS_DEALT)
      : [];
  state.players = [newPlayer(cards.slice(0, half), deal(chosen)), newPlayer(cards.slice(half), deal([]))];
  return state;
}

/** Aplica un comando al estado (lo modifica) y devuelve lo que ocurrió. */
export function step(state: GameState, cmd: Command): GameEvent[] {
  const events: GameEvent[] = [];
  advance(state, Math.max(cmd.t, state.t), events);
  if (cmd.type === 'tick') {
    settle(state, events);
    return events;
  }

  const reject = (reason: RejectReason, slot?: number) =>
    events.push({ type: 'reject', p: cmd.p, cmd: cmd.type, reason, slot });

  if (state.phase !== 'playing') {
    reject('phase', cmd.type === 'play' ? cmd.slot : cmd.type === 'stack' ? cmd.from : undefined);
    return events;
  }
  const me = state.players[cmd.p];
  const foe = state.players[other(cmd.p)];

  switch (cmd.type) {
    case 'play': {
      const card = me.hand[cmd.slot];
      if (state.t < me.lockedUntil) reject('locked', cmd.slot);
      else if (!card) reject('empty-slot', cmd.slot);
      else if (!canPlay(card, state.piles[cmd.pile])) reject('no-fit', cmd.slot);
      else {
        state.piles[cmd.pile].push(card);
        state.lapped = [false, false];
        clearMirages(state);
        state.lastPlayer = cmd.p;
        takeTop(me, cmd.slot);
        events.push({ type: 'play', p: cmd.p, slot: cmd.slot, pile: cmd.pile, card });
        if (state.options.refill === 'auto' && !me.hand[cmd.slot]) drawInto(me, cmd.slot, cmd.p, events);
      }
      break;
    }
    case 'stack': {
      const { from, to } = cmd;
      if (state.t < me.lockedUntil) reject('locked', from);
      else if (!me.hand[from] || !me.hand[to]) reject('empty-slot', from);
      else if (!canStack(me, from, to)) reject('no-fit', from);
      else {
        const all = [...me.under[to], me.hand[to]!, ...me.under[from], me.hand[from]!];
        me.hand[to] = all.pop()!;
        me.under[to] = all;
        me.hand[from] = null;
        me.under[from] = [];
        events.push({ type: 'stack', p: cmd.p, from, to });
        if (state.options.refill === 'auto') drawInto(me, from, cmd.p, events);
      }
      break;
    }
    case 'draw': {
      const slot = me.hand.indexOf(null);
      if (!canDraw(state, cmd.p)) reject('no-draw');
      else drawInto(me, slot, cmd.p, events);
      break;
    }
    case 'chin': {
      const ok = isChin(state);
      const taker = ok ? other(cmd.p) : cmd.p;
      const shielded = ok && state.t < state.players[taker].shieldUntil;
      // Todo Chin termina la mano, y con ella los escudos: el que salvó a alguien y el que nadie llegó a usar.
      state.players[0].shieldUntil = state.players[1].shieldUntil = 0;
      state.phase = 'chin';
      state.phaseUntil = state.t + TIMING.chinPause;
      state.stallUntil = 0;
      state.pendingChin = { taker, shielded };
      clearMirages(state);
      events.push({ type: 'chin', p: cmd.p, ok, taker, shielded });
      if (ok) recoverPower(state, cmd.p, events);
      return events;
    }
    case 'power': {
      const power = me.powers[cmd.index];
      if (!state.options.powerUps || !power || power.used) reject('no-power');
      else if (!usePower(state, cmd.p, power.id, me, foe, events)) reject('no-effect');
      else power.used = true;
      break;
    }
  }
  settle(state, events);
  return events;
}

/** El Espejismo falsea las cartas que hay en el centro: con una carta nueva arriba, se termina. */
function clearMirages(state: GameState) {
  state.players[0].mirage = state.players[1].mirage = null;
}

/** Saca la carta visible de una posición; si había otra apilada debajo, queda a la vista. */
function takeTop(pl: PlayerState, slot: number): Card | null {
  const card = pl.hand[slot];
  pl.hand[slot] = pl.under[slot].pop() ?? null;
  return card;
}

function drawInto(pl: PlayerState, slot: number, p: PlayerIndex, events: GameEvent[]) {
  const card = pl.deck.pop();
  if (!card) return;
  pl.hand[slot] = card;
  events.push({ type: 'draw', p, slot, card });
}

/** Repone todos los huecos de la mano, hasta donde alcance el mazo. */
function fillHand(pl: PlayerState, p: PlayerIndex, events: GameEvent[]) {
  pl.hand.forEach((c, slot) => !c && drawInto(pl, slot, p, events));
}

/** Premio del Chin bien cantado: uno de los power ups ya gastados, al azar, vuelve a estar disponible. */
function recoverPower(state: GameState, p: PlayerIndex, events: GameEvent[]) {
  const powers = state.players[p].powers;
  const spent = powers.flatMap((pw, index) => (pw.used ? [index] : []));
  if (!spent.length) return;
  const index = spent[Math.floor(random(state) * spent.length)];
  powers[index].used = false;
  events.push({ type: 'recover', p, index, id: powers[index].id });
}

function usePower(
  state: GameState,
  p: PlayerIndex,
  id: PowerId,
  me: PlayerState,
  foe: PlayerState,
  events: GameEvent[],
): boolean {
  const t = state.t;
  let blocked = false;
  switch (id) {
    case 'estocada': {
      const i = pileSize(state, 1) > pileSize(state, 0) ? 1 : 0;
      if (pileSize(state, i) < 2) return false;
      if (t < foe.shieldUntil) {
        foe.shieldUntil = 0;
        blocked = true;
      } else {
        const pile = state.piles[i];
        const taken = [...state.turned[i].splice(0), ...pile.splice(0, pile.length - 1)];
        state.lapped = [false, false];
        foe.deck.unshift(...shuffle(state, taken));
        events.push({ type: 'power', p, id, blocked });
        events.push({ type: 'take', p: other(p), count: taken.length, reason: 'estocada' });
        fillHand(foe, other(p), events);
        return true;
      }
      break;
    }
    case 'escudo':
      if (t < me.shieldUntil) return false;
      me.shieldUntil = t + TIMING.shield;
      break;
    case 'ojo':
      me.eyeUntil = t + TIMING.eye;
      break;
    case 'cerrojo':
      foe.lockedUntil = t + TIMING.lock;
      break;
    case 'servicio': {
      if (!me.deck.length || !me.hand.includes(null)) return false;
      events.push({ type: 'power', p, id, blocked });
      fillHand(me, p, events);
      return true;
    }
    case 'niebla':
      foe.fogUntil = t + TIMING.fog;
      break;
    case 'espejismo': {
      const targets = mirageTargets(state);
      if (!targets.length) return false;
      foe.mirage = { until: t + TIMING.mirage, pile: targets[Math.floor(random(state) * targets.length)] };
      break;
    }
    case 'barajar': {
      if (!foe.hand.some(Boolean)) return false;
      const before = foe.hand.map((c) => c?.id);
      let order = [0, 1, 2, 3];
      for (let i = 0; i < 6; i++) {
        shuffle(state, order);
        if (order.some((from, k) => foe.hand[from]?.id !== before[k])) break;
      }
      foe.hand = order.map((from) => foe.hand[from]);
      foe.under = order.map((from) => foe.under[from]);
      break;
    }
  }
  events.push({ type: 'power', p, id, blocked });
  return true;
}

/** Avanza el reloj hasta `t`, resolviendo en orden lo que venza por el camino. */
function advance(state: GameState, t: number, events: GameEvent[]) {
  for (;;) {
    if (state.phase === 'countdown' && state.phaseUntil <= t) {
      state.t = state.phaseUntil;
      state.phase = 'playing';
      flipCenter(state, 'start', events);
    } else if (state.phase === 'chin' && state.phaseUntil <= t) {
      state.t = state.phaseUntil;
      resolveChin(state, events);
    } else if (state.phase === 'playing' && state.stallUntil && state.stallUntil <= t) {
      state.t = state.stallUntil;
      state.stallUntil = 0;
      flipCenter(state, 'stall', events);
    } else break;
    settle(state, events);
  }
  state.t = t;
}

function resolveChin(state: GameState, events: GameEvent[]) {
  const { taker, shielded } = state.pendingChin!;
  const cards = [...state.piles.flat(), ...state.turned.flat()];
  state.piles = [[], []];
  state.turned = [[], []];
  state.lapped = [false, false];
  state.pendingChin = null;
  if (!shielded) {
    state.players[taker].deck.unshift(...shuffle(state, cards));
    events.push({ type: 'take', p: taker, count: cards.length, reason: 'chin' });
  }
  state.phase = 'playing';
  flipCenter(state, 'chin', events);
  // Después de voltear, para que la carta del centro salga del mazo propio.
  if (!shielded) fillHand(state.players[taker], taker, events);
}

/**
 * Una carta nueva arriba de cada montón: del mazo de su jugador, si no del mazo del otro, y sin mazos del
 * propio montón dado vuelta.
 */
function flipCenter(state: GameState, reason: 'start' | 'chin' | 'stall', events: GameEvent[]) {
  clearMirages(state);
  const flipped: (Card | null)[] = [null, null];
  const put = (i: PlayerIndex, card: Card | null | undefined) => {
    if (!card) return;
    state.piles[i].push(card);
    flipped[i] = card;
  };
  // Primero cada uno del suyo, para que la última carta de un mazo no se vaya al montón del otro.
  const own = state.players.map((pl) => pl.deck.pop());
  for (const i of [0, 1] as const) {
    put(i, own[i] ?? state.players[other(i)].deck.pop() ?? fromTurned(state, i));
    // Tras un Chin con escudo puede no quedar nada en el centro ni en los mazos.
    if (!state.piles[i].length) put(i, fromHand(state.players[i]));
  }
  if (!flipped[0] && !flipped[1]) {
    // Los montones ya dieron la vuelta entera y ninguna carta le sirvió a nadie: sale una de cada mano.
    for (const i of [0, 1] as const) put(i, fromHand(state.players[i]));
    state.lapped = [false, false];
  }
  events.push({ type: 'flip', reason, cards: flipped });
}

/**
 * La próxima carta de un montón dado vuelta, en el orden en que se tiraron. Lo da vuelta si hace falta, una
 * sola vez mientras nadie tire: otra vuelta mostraría las mismas cartas a las mismas manos.
 */
function fromTurned(state: GameState, i: PlayerIndex): Card | undefined {
  if (canTurn(state, i)) {
    state.turned[i] = state.piles[i].reverse();
    state.piles[i] = [];
    state.lapped[i] = true;
  }
  return state.turned[i].pop();
}

/** Último recurso: la primera carta de la mano. */
function fromHand(pl: PlayerState): Card | null {
  const slot = pl.hand.findIndex(Boolean);
  return slot < 0 ? null : takeTop(pl, slot);
}

/** Tras cada cambio: detecta al ganador y arma o desarma el bloqueo. */
function settle(state: GameState, events: GameEvent[]) {
  if (state.phase !== 'playing') return;
  const left = [cardCount(state.players[0]), cardCount(state.players[1])];
  if (left[0] === 0 || left[1] === 0) {
    // Tirando es imposible que terminen juntos; un volteo sí puede llevarse la última carta de cada uno.
    const both = left[0] === 0 && left[1] === 0;
    state.winner = both && state.lastPlayer !== null ? other(state.lastPlayer) : left[0] === 0 ? 0 : 1;
    state.phase = 'over';
    state.stallUntil = 0;
    events.push({ type: 'win', p: state.winner });
    return;
  }
  const stuck = !([0, 1] as const).some((p) => hasPlay(state, p) || canDraw(state, p));
  if (!stuck) state.stallUntil = 0;
  else if (!state.stallUntil) {
    state.stallUntil = state.t + TIMING.stall;
    events.push({ type: 'stall' });
  }
}
