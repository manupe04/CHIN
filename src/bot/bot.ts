import { canDraw, canPlay, canStack, cardCount, chinOpen, isChin, isJoker, other, pileSize, visibleTops } from '../engine/rules';
import type { Card, Command, GameState, PlayerIndex, PowerId } from '../engine/types';
import type { RivalProfile, Style } from './rivals';

export { RIVALS, type RivalProfile } from './rivals';

/**
 * Un rival: mira la mesa y devuelve los comandos que decide emitir. No toca el estado;
 * compite por el mismo camino que el jugador humano.
 */
export class Bot {
  private plan: { key: string; at: number; cmd: Command; fogged: boolean } | null = null;
  private chinKey = '';
  private chinAt = Infinity;
  private powerAt: number[] = [];
  private nextPower = 0;
  private spent: boolean[] = [];
  /** The pair of cards an `apurado` already decided about. */
  private nearKey = '';

  constructor(
    private profile: RivalProfile,
    private p: PlayerIndex = 1,
    private rnd: () => number = Math.random,
  ) {}

  private between([a, b]: [number, number]) {
    return a + this.rnd() * (b - a);
  }

  private is(style: Style) {
    return this.profile.styles.includes(style);
  }

  /** How much slower a `nervioso` gets when losing by a good margin. */
  private nerves(state: GameState) {
    const behind = cardCount(state.players[this.p]) - cardCount(state.players[other(this.p)]);
    return this.is('nervioso') && behind >= 8 ? 1.3 : 1;
  }

  /**
   * An `apurado` sometimes sings over two cards that are only one value apart. Decided once for each pair on the
   * table. Returns when to sing, or nothing.
   */
  private hasty(state: GameState): number | undefined {
    if (!this.is('apurado')) return;
    const [a, b] = [state.piles[0].at(-1), state.piles[1].at(-1)];
    const near = a && b && chinOpen(state) && !isJoker(a) && !isJoker(b) && Math.abs(a.v - b.v) === 1;
    const key = near ? `${a.id}:${b.id}` : '';
    if (key === this.nearKey) return;
    this.nearKey = key;
    // Another pair on the table: what it was about to sing is forgotten.
    return near && this.rnd() < 0.04 ? state.t + this.between(this.profile.chin) : Infinity;
  }

  /** How good it is to leave `card` on `pile`, for a Rival that thinks (`mind`) or hunts Chines. */
  private worth(state: GameState, card: Card, slot: number, pile: 0 | 1): number {
    const top = [...state.piles[pile], card];
    const elsewhere = state.piles[other(pile)];
    const opens = (hand: (Card | null)[]) => hand.filter((c) => c && (canPlay(c, top) || canPlay(c, elsewhere))).length;
    let score = 0;
    if (this.profile.mind >= 1) score += 2 * opens(state.players[this.p].hand.filter((_, i) => i !== slot));
    if (this.profile.mind >= 2) score -= opens(state.players[other(this.p)].hand);
    const across = elsewhere.at(-1);
    if (this.is('cazador') && across && !isJoker(card) && across.v === card.v) score += 5;
    return score;
  }

  update(state: GameState): Command[] {
    const t = state.t;
    if (state.phase !== 'playing') {
      this.plan = null;
      this.chinKey = '';
      this.chinAt = Infinity;
      return [];
    }
    const me = state.players[this.p];
    const out: Command[] = [];

    // Chin: real o aparente (Espejismo).
    const real = isChin(state);
    const seen = visibleTops(state, this.p);
    const fake = !real && chinOpen(state) && !!seen[0] && !!seen[1] && seen[0].v === seen[1].v && !isJoker(seen[0]);
    const eye = t < me.eyeUntil;
    // Con el Ojo se vuelve a mirar lo que ya estaba en la mesa.
    const key = real || fake ? `${real}:${eye}:${seen[0]!.id}:${seen[1]!.id}` : '';
    if (key !== this.chinKey) {
      this.chinKey = key;
      this.chinAt = Infinity;
      if (key) {
        const miss = this.profile.missChin * this.nerves(state);
        const notices = real ? eye || this.rnd() > miss : !eye && this.rnd() < this.profile.mirageFall;
        if (notices) this.chinAt = t + this.between(this.profile.chin) * (eye ? 0.6 : 1);
      }
    }
    if (!key) this.chinAt = this.hasty(state) ?? this.chinAt;
    if (t >= this.chinAt) {
      this.chinAt = Infinity;
      return [{ t, type: 'chin', p: this.p }];
    }

    // Tirar o reponer.
    const options: { key: string; cmd: Command; delay: [number, number]; worth: number }[] = [];
    // Una carta suya en el centro terminaría el Espejismo que acaba de usar.
    const mirage = state.players[other(this.p)].mirage;
    const luring = !!mirage && t < mirage.until;
    if (t >= me.lockedUntil && !luring) {
      me.hand.forEach((card, slot) => {
        if (!card) return;
        for (const pile of [0, 1] as const) {
          if (canPlay(card, state.piles[pile])) {
            options.push({
              key: `p${card.id}:${slot}:${pile}:${state.piles[pile].at(-1)?.id}`,
              cmd: { t, type: 'play', p: this.p, slot, pile },
              delay: this.profile.play,
              worth: this.worth(state, card, slot, pile),
            });
          }
        }
      });
    }
    if (t >= me.lockedUntil && me.deck.length) {
      // Apilar dos cartas iguales libera una posición para otra carta del mazo.
      for (let from = 1; from < me.hand.length; from++) {
        for (let to = 0; to < from; to++) {
          if (canStack(me, from, to)) {
            options.push({
              key: `s${me.hand[from]!.id}:${from}:${me.hand[to]!.id}:${to}`,
              cmd: { t, type: 'stack', p: this.p, from, to },
              delay: this.profile.play,
              // It frees a place for another card: worth about one more Jugada.
              worth: this.is('apilador') ? 10 : this.profile.mind ? 2 : 0,
            });
          }
        }
      }
    }
    if (!options.length && canDraw(state, this.p)) {
      options.push({ key: `d${me.deck.length}`, cmd: { t, type: 'draw', p: this.p }, delay: this.profile.draw, worth: 0 });
    }
    const fogged = t < me.fogUntil;
    if (this.plan && (!options.some((o) => o.key === this.plan!.key) || (fogged && !this.plan.fogged))) this.plan = null;
    if (!this.plan && options.length) {
      const best = Math.max(...options.map((o) => o.worth));
      const good = options.filter((o) => o.worth === best);
      const pick = good[Math.floor(this.rnd() * good.length)];
      const at = t + this.between(pick.delay) * (fogged ? 1.8 : 1) * this.nerves(state);
      this.plan = { key: pick.key, cmd: pick.cmd, at, fogged };
    }
    if (this.plan && t >= this.plan.at) {
      out.push({ ...this.plan.cmd, t });
      this.plan = null;
    }

    // Power ups.
    if (state.options.powerUps) {
      if (!this.powerAt.length) this.powerAt = me.powers.map(() => t + (this.is('gastador') ? 2000 + this.rnd() * 8000 : 6000 + this.rnd() * 50000));
      me.powers.forEach((pw, index) => {
        if (pw.used) {
          this.spent[index] = true;
          return;
        }
        if (this.spent[index]) {
          // Lo recuperó con un Chin: lo guarda un rato antes de volver a usarlo.
          this.spent[index] = false;
          this.powerAt[index] = t + 4000 + this.rnd() * 20000;
        }
        if (t < this.powerAt[index] || t < this.nextPower) return;
        if (this.wants(state, pw.id)) {
          out.push({ t, type: 'power', p: this.p, index });
          this.nextPower = t + 2500;
        } else this.powerAt[index] = t + 1500;
      });
    }
    return out;
  }

  private wants(state: GameState, id: PowerId): boolean {
    const me = state.players[this.p];
    const foe = state.players[other(this.p)];
    const tops = [state.piles[0].at(-1), state.piles[1].at(-1)];
    // Kept for the end: when either of the two is close to running out.
    if (this.is('guardador') && Math.min(cardCount(me), cardCount(foe)) > 15) return false;
    switch (id) {
      case 'estocada':
        return Math.max(pileSize(state, 0), pileSize(state, 1)) >= this.profile.estocadaMin;
      case 'escudo':
        // It lasts a while and no more: there has to be something on the table worth saving itself from.
        return state.t >= me.shieldUntil && pileSize(state, 0) + pileSize(state, 1) >= 6;
      case 'servicio':
        return me.deck.length > 0 && me.hand.filter((c) => !c).length >= 2;
      case 'cerrojo':
        return foe.hand.some((c) => c && (canPlay(c, state.piles[0]) || canPlay(c, state.piles[1])));
      case 'niebla':
        return !state.stallUntil && foe.hand.some(Boolean);
      case 'espejismo':
        return !isChin(state) && chinOpen(state) && tops.every((c) => c && !isJoker(c));
      default:
        return true;
    }
  }
}
