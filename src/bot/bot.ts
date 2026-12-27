import { canDraw, canPlay, canStack, chinOpen, isChin, isJoker, other, visibleTops } from '../engine/rules';
import type { Portrait } from '../avatar/avatar';
import type { Command, GameState, PlayerIndex, PowerId } from '../engine/types';

export interface RivalProfile {
  id: 'valentin' | 'roxy' | 'alistair';
  name: string;
  /** What the bodegón calls them. */
  nick: string;
  /** The portrait, picked by hand from the avatar pieces: the same drawing as `assets/pixel/avatars/rival-*.svg`. */
  avatar: Portrait;
  stars: number;
  /** Milisegundos que tarda en tirar una carta. */
  play: [number, number];
  /** Milisegundos que tarda en cantar un Chin que vio. */
  chin: [number, number];
  /** Probabilidad de no ver un Chin real. */
  missChin: number;
  /** Probabilidad de caer en un Espejismo. */
  mirageFall: number;
  draw: [number, number];
  /** Cartas que debe tener el montón más grande para que use la Estocada. */
  estocadaMin: number;
}

export const RIVALS: RivalProfile[] = [
  {
    id: 'valentin',
    name: 'Cami Peralta',
    nick: 'la Pibita',
    avatar: { skin: 0, hair: 'bob', hairColor: 1, hat: 'gorra', extra: 'ninguno', bg: 5, body: 'buzo', cloth: 3 },
    stars: 1.5,
    play: [1700, 3000],
    chin: [1300, 2300],
    missChin: 0.3,
    mirageFall: 0.85,
    draw: [600, 1100],
    estocadaMin: 3,
  },
  {
    id: 'roxy',
    name: 'Beba Ledesma',
    nick: 'la Veloz',
    avatar: { skin: 3, hair: 'ondas', hairColor: 2, hat: 'ninguno', extra: 'aros', bg: 4, body: 'cardigan', cloth: 4 },
    stars: 2.5,
    play: [1050, 1900],
    chin: [800, 1400],
    missChin: 0.12,
    mirageFall: 0.5,
    draw: [400, 750],
    estocadaMin: 6,
  },
  {
    id: 'alistair',
    name: 'Don Rufino Sosa',
    nick: 'el Eterno',
    avatar: { skin: 1, hair: 'engominado', hairColor: 4, hat: 'boina', extra: 'anteojos', bg: 2, body: 'chaleco', cloth: 2 },
    stars: 3.5,
    play: [600, 1150],
    chin: [480, 850],
    missChin: 0.03,
    mirageFall: 0.2,
    draw: [250, 450],
    estocadaMin: 9,
  },
];

/**
 * Un rival: mira la mesa y devuelve los comandos que decide emitir. No toca el estado;
 * compite por el mismo camino que el jugador humano.
 */
export class Bot {
  private plan: { key: string; at: number; cmd: Command } | null = null;
  private chinKey = '';
  private chinAt = Infinity;
  private powerAt: number[] = [];
  private nextPower = 0;
  private spent: boolean[] = [];

  constructor(
    private profile: RivalProfile,
    private p: PlayerIndex = 1,
    private rnd: () => number = Math.random,
  ) {}

  private between([a, b]: [number, number]) {
    return a + this.rnd() * (b - a);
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
    const key = real || fake ? `${real}:${seen[0]!.id}:${seen[1]!.id}` : '';
    if (key !== this.chinKey) {
      this.chinKey = key;
      this.chinAt = Infinity;
      if (key) {
        const notices = real ? eye || this.rnd() > this.profile.missChin : !eye && this.rnd() < this.profile.mirageFall;
        if (notices) this.chinAt = t + this.between(this.profile.chin) * (eye ? 0.6 : 1);
      }
    }
    if (t >= this.chinAt) {
      this.chinAt = Infinity;
      return [{ t, type: 'chin', p: this.p }];
    }

    // Tirar o reponer.
    const options: { key: string; cmd: Command; delay: [number, number] }[] = [];
    if (t >= me.lockedUntil) {
      me.hand.forEach((card, slot) => {
        if (!card) return;
        for (const pile of [0, 1] as const) {
          if (canPlay(card, state.piles[pile])) {
            options.push({
              key: `p${card.id}:${pile}:${state.piles[pile].at(-1)?.id}`,
              cmd: { t, type: 'play', p: this.p, slot, pile },
              delay: this.profile.play,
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
              key: `s${me.hand[from]!.id}:${me.hand[to]!.id}`,
              cmd: { t, type: 'stack', p: this.p, from, to },
              delay: this.profile.play,
            });
          }
        }
      }
    }
    if (!options.length && canDraw(state, this.p)) {
      options.push({ key: `d${me.deck.length}`, cmd: { t, type: 'draw', p: this.p }, delay: this.profile.draw });
    }
    if (this.plan && !options.some((o) => o.key === this.plan!.key)) this.plan = null;
    if (!this.plan && options.length) {
      const pick = options[Math.floor(this.rnd() * options.length)];
      const fog = t < me.fogUntil ? 1.8 : 1;
      this.plan = { key: pick.key, cmd: pick.cmd, at: t + this.between(pick.delay) * fog };
    }
    if (this.plan && t >= this.plan.at) {
      out.push({ ...this.plan.cmd, t });
      this.plan = null;
    }

    // Power ups.
    if (state.options.powerUps) {
      if (!this.powerAt.length) this.powerAt = me.powers.map(() => t + 6000 + this.rnd() * 50000);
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
    switch (id) {
      case 'estocada':
        return Math.max(state.piles[0].length, state.piles[1].length) >= this.profile.estocadaMin;
      case 'escudo':
        return !me.shield;
      case 'servicio':
        return me.deck.length > 0 && me.hand.filter((c) => !c).length >= 2;
      case 'cerrojo':
        return foe.hand.some((c) => c && (canPlay(c, state.piles[0]) || canPlay(c, state.piles[1])));
      case 'espejismo':
        return !isChin(state) && chinOpen(state) && tops.every((c) => c && !isJoker(c));
      default:
        return true;
    }
  }
}
