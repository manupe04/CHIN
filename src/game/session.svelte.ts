import { Bot, type RivalProfile, RIVALS } from '../bot/bot';
import { createGame, step } from '../engine/game';
import type { Command, GameEvent, GameState, Options, PowerId } from '../engine/types';
import { TIMING } from '../engine/types';
import { applyLook } from '../lib/look';
import { loadHistory, loadPhoto, loadSettings, saveHistory, savePhoto, saveSettings, type History, type Settings } from '../lib/storage';
import { i18n } from '../lib/i18n.svelte';
import { chinSfx, powerSfx, setVolume, sfx } from '../lib/sound';
import { cardCount, deckCount } from '../engine/rules';
import { tableFrom } from '../engine/setup';
import type { Portrait } from '../avatar/avatar';
import { homeOf, type RegionId } from '../torneo/regions';
import { pointsFor } from '../torneo/torneo';
import { logros } from './logros.svelte';
import { vuelta } from './vuelta.svelte';
import { allows, fulfils, lesson, type Lesson, type LessonId, type Order } from './tutorial';

export interface MatchStats {
  won: boolean;
  ms: number;
  cards: number;
  chinOk: number;
  chinBad: number;
  powers: number;
  /** In a Torneo: where it was played, the round (0 is the Final) and the points it gave. */
  torneo?: { region: RegionId; round: number; points: number };
}

export interface Notice {
  n: number;
  who: 0 | 1;
  power: PowerId;
  blocked: boolean;
}

export interface Regain {
  n: number;
  who: 0 | 1;
  index: number;
  power: PowerId;
}

/**
 * Power ups que engañan: si los usa el rival no se anuncian, porque el aviso arruinaría la trampa.
 * Se los puede pescar por su sonido, por un gesto rápido sobre lo que tocan y porque el botón de Chin sigue rojo.
 */
const SLY: PowerId[] = ['espejismo'];

/** Ajustes y progreso guardados en el navegador. */
export const app = new (class {
  settings = $state<Settings>(loadSettings());
  history = $state<History>(loadHistory());
  /** La imagen propia del jugador, o nada si usa el avatar generado. */
  photo = $state<string | null>(loadPhoto());

  constructor() {
    this.apply();
  }
  private apply() {
    i18n.lang = this.settings.lang;
    setVolume(this.settings.volume, this.settings.ambience);
    if (typeof document !== 'undefined') applyLook(this.settings.look);
  }
  save() {
    this.apply();
    saveSettings($state.snapshot(this.settings));
  }
  /** Guarda o quita la imagen propia. Devuelve si se pudo guardar. */
  setPhoto(photo: string | null) {
    if (!savePhoto(photo)) return false;
    this.photo = photo;
    return true;
  }
  /** The Avatar of the person as it is drawn: with the Parches won so far, in case it wears the Campera. */
  get avatar(): Portrait {
    return { ...this.settings.avatar, patches: vuelta.prizes.map((p) => p.patch) };
  }
  get name() {
    return this.settings.name.trim() || i18n.t.guest;
  }
  saveHistory() {
    saveHistory($state.snapshot(this.history));
  }
})();

/**
 * Une el motor con el reloj, el rival y la pantalla. La mesa nunca se modifica desde acá:
 * todo pasa por comandos al motor, en el orden en que llegan.
 */
export const session = new (class {
  /** Copia de la mesa para dibujar; cambia cada vez que el motor emite algo. */
  view = $state.raw<GameState | null>(null);
  now = $state(0);
  paused = $state(false);
  running = $state(false);
  rival = $state.raw<RivalProfile>(RIVALS[0]);
  chin = $state.raw<Extract<GameEvent, { type: 'chin' }> | null>(null);
  rejected = $state.raw<{ n: number; slot: number } | null>(null);
  notice = $state.raw<Notice | null>(null);
  /** El power up que devolvió el último Chin bien cantado. */
  regain = $state.raw<Regain | null>(null);
  result = $state.raw<MatchStats | null>(null);
  /**
   * La lección en curso, si se está en el tutorial: en qué paso va, si ya se cumplió y cuántas
   * veces la persona hizo otra cosa (para mostrarle la pista).
   */
  tutor = $state.raw<{ lesson: Lesson; step: number; done: boolean; miss: number } | null>(null);

  #state: GameState | null = null;
  #bot: Bot | null = null;
  #raf = 0;
  #last = 0;
  #clock = 0;
  #count = 0;
  #stats = { cards: 0, chinOk: 0, chinBad: 0, powers: 0 };
  /** What only the Logros count. */
  #feats = { saved: 0, fooled: 0 };
  #lastSecond = -1;
  /** The Región whose Torneo this Partida belongs to; none for a Partida suelta. */
  #region: RegionId | null = null;

  /** Reparte una partida nueva y la deja lista, sin arrancar el reloj. */
  prepare(rival: RivalProfile, options: Options, region: RegionId | null = null) {
    this.stop();
    this.#region = region;
    this.tutor = null;
    this.rival = rival;
    this.#state = createGame((Math.random() * 2 ** 31) | 0, options, app.settings.loadout);
    this.#bot = new Bot(rival, 1);
    this.#clock = 0;
    this.#stats = { cards: 0, chinOk: 0, chinBad: 0, powers: 0 };
    this.#feats = { saved: 0, fooled: 0 };
    this.#lastSecond = -1;
    this.chin = this.rejected = this.notice = this.regain = this.result = null;
    this.paused = false;
    this.now = 0;
    this.#publish();
  }

  /** Deals the prepared Partida again, with the power ups the person chose since. */
  redeal() {
    if (this.#state && !this.running) this.prepare(this.rival, this.#state.options, this.#region);
  }

  /**
   * Arma la mesa preparada de una lección. El reloj queda quieto y no hay rival jugando:
   * solo avanza un momento después de cumplir la lección, para que se vea lo que provocó.
   */
  teach(id: LessonId) {
    this.stop();
    const l = lesson(id);
    this.rival = RIVALS[0];
    this.#state = tableFrom(l.setup, l.options);
    this.#bot = null;
    this.#clock = 0;
    this.#lastSecond = -1;
    this.chin = this.rejected = this.notice = this.regain = this.result = null;
    this.paused = false;
    this.now = 0;
    this.tutor = { lesson: l, step: 0, done: false, miss: 0 };
    this.#publish();
    this.running = true;
  }

  /** Sale del tutorial y deja la sesión libre para una partida. */
  leaveTutorial() {
    this.stop();
    this.tutor = null;
  }

  #teachOrder(order: Order) {
    const tu = this.tutor!;
    if (tu.done) return;
    const step = tu.lesson.steps[tu.step];
    const miss = () => {
      sfx('reject');
      if ('slot' in order) this.rejected = { n: ++this.#count, slot: order.slot };
      this.tutor = { ...tu, miss: tu.miss + 1 };
    };
    if (!allows(step, order, this.#state!)) return miss();
    const events = this.#run({ ...order, t: this.#clock, p: 0 } as Command);
    if (!fulfils(step, events)) {
      // El motor ya avisó el rechazo; acá solo se cuenta para mostrar la pista.
      this.tutor = { ...tu, miss: tu.miss + 1 };
      return;
    }
    const done = tu.step + 1 >= tu.lesson.steps.length;
    this.tutor = { ...tu, step: tu.step + 1, done };
    // Long enough for a Cerrojo or a Humo del Salón to run out on screen.
    if (done) this.#settle(TIMING.lock + 200);
  }

  /** Deja correr el reloj un rato, sin rival, para que termine lo que quedó en marcha. */
  #settle(ms: number) {
    cancelAnimationFrame(this.#raf);
    this.#last = performance.now();
    const until = this.#clock + ms;
    const frame = (time: number) => {
      const dt = Math.min(time - this.#last, 100);
      this.#last = time;
      if (!this.paused) {
        this.#clock += dt;
        this.#run({ t: this.#clock, type: 'tick' });
        this.now = this.#clock;
      }
      if (this.#clock < until && this.tutor) this.#raf = requestAnimationFrame(frame);
    };
    this.#raf = requestAnimationFrame(frame);
  }

  begin() {
    if (!this.#state || this.running) return;
    this.running = true;
    this.#last = performance.now();
    const frame = (time: number) => {
      this.#raf = requestAnimationFrame(frame);
      const dt = Math.min(time - this.#last, 100);
      this.#last = time;
      if (this.paused) return;
      this.#clock += dt;
      this.#run({ t: this.#clock, type: 'tick' });
      for (const cmd of this.#bot!.update(this.#state!)) this.#run(cmd);
      this.now = this.#clock;
      this.#beeps();
    };
    this.#raf = requestAnimationFrame(frame);
  }

  stop() {
    cancelAnimationFrame(this.#raf);
    this.running = false;
  }

  pause(on: boolean) {
    if (this.#state?.phase === 'over') return;
    this.paused = on;
    this.#last = performance.now();
  }

  /** Una orden del jugador humano: entra al motor con la hora exacta en que se dio. */
  send(order: Order) {
    if (!this.#state || !this.running || this.paused) return;
    if (this.tutor) return this.#teachOrder(order);
    this.#clock += Math.min(performance.now() - this.#last, 100);
    this.#last = performance.now();
    this.#run({ ...order, t: this.#clock, p: 0 } as Command);
    this.now = this.#clock;
  }

  #run(cmd: Command): GameEvent[] {
    /** Until when the Rival sees an Espejismo: a Chin wipes it, so it is read before. */
    const haze = this.#state!.players[1].mirage?.until ?? 0;
    const events = step(this.#state!, cmd);
    if (!events.length) return events;
    for (const e of events) {
      if (e.type === 'chin' && e.p === 1 && !e.ok && cmd.t < haze) this.#feats.fooled++;
      if ((e.type === 'chin' && e.shielded && e.taker === 0) || (e.type === 'power' && e.blocked && e.p === 1)) this.#feats.saved++;
    }
    for (const e of events) this.#react(e);
    this.#publish();
    return events;
  }

  #publish() {
    this.view = structuredClone(this.#state);
  }

  #beeps() {
    const s = this.#state!;
    const until = s.phase === 'countdown' ? s.phaseUntil : s.phase === 'playing' ? s.stallUntil : 0;
    if (!until) {
      this.#lastSecond = -1;
      return;
    }
    const left = Math.ceil((until - s.t) / 1000);
    if (left !== this.#lastSecond && left > 0) sfx('tick');
    this.#lastSecond = left;
  }

  #react(e: GameEvent) {
    const mine = 'p' in e && e.p === 0;
    switch (e.type) {
      case 'play':
        if (mine) this.#stats.cards++;
        sfx(mine ? 'card' : 'rival');
        break;
      case 'draw':
        if (mine) sfx('draw');
        break;
      case 'stack':
        sfx(mine ? 'card' : 'rival');
        break;
      case 'flip':
        sfx(e.reason === 'start' ? 'go' : 'flip');
        this.chin = null;
        break;
      case 'reject':
        if (mine) {
          sfx('reject');
          if (e.slot !== undefined) this.rejected = { n: ++this.#count, slot: e.slot };
        }
        break;
      case 'chin':
        this.chin = e;
        this.regain = null;
        if (mine) e.ok ? this.#stats.chinOk++ : this.#stats.chinBad++;
        // A Chin called well is toasted: its sound waits for the glasses to touch.
        chinSfx(e.ok, e.ok === mine);
        break;
      case 'power':
        if (mine) this.#stats.powers++;
        // The sound of a sly one is played as well: with the Chin button at rest, it is how it can be caught.
        powerSfx(e.id);
        if (!mine && SLY.includes(e.id)) break;
        sfx('power');
        this.notice = { n: ++this.#count, who: e.p, power: e.id, blocked: e.blocked };
        break;
      case 'recover':
        this.regain = { n: ++this.#count, who: e.p, index: e.index, power: e.id };
        break;
      case 'win':
        this.#finish(e.p === 0);
        break;
    }
  }

  #finish(won: boolean) {
    this.stop();
    // El tutorial no es una partida: no deja resultado ni cuenta para el historial.
    if (this.tutor) return;
    const ms = Math.max(0, this.#clock - TIMING.countdown);
    const result: MatchStats = { won, ms, ...this.#stats };
    if (this.#region) {
      const outcome = { won, left: cardCount(this.#state!.players[0]) };
      const round = vuelta.next(this.#region)?.round ?? 0;
      result.torneo = { region: this.#region, round, points: round ? pointsFor(outcome) : 0 };
      vuelta.record(this.#region, outcome);
    }
    this.result = result;
    sfx(won ? 'win' : 'lose');
    const h = app.history;
    const r = (h.rivals[this.rival.id] ??= { w: 0, l: 0 });
    won ? r.w++ : r.l++;
    h.chinOk += this.#stats.chinOk;
    h.chinBad += this.#stats.chinBad;
    h.powers += this.#stats.powers;
    h.playMs += ms;
    app.saveHistory();
    const { options, players } = this.#state!;
    logros.record(h, {
      won,
      ms,
      ...this.#stats,
      ...this.#feats,
      powerUps: options.powerUps,
      decks: deckCount(options.decks),
      stars: this.rival.stars,
      home: homeOf(this.rival.id),
      foeLeft: cardCount(players[1]),
      hour: new Date().getHours(),
    });
  }
})();
