import { loadHistory, loadLogros, saveLogros, type History } from '../lib/storage';
import { earned, logroOf, type Facts, type LogroId, type PlayedMatch } from '../logros/logros';
import { vuelta } from './vuelta.svelte';

const factsOf = (h: History, match: PlayedMatch | null): Facts => ({
  wins: Object.values(h.rivals).reduce((sum, r) => sum + r.w, 0),
  chinOk: h.chinOk,
  ...vuelta.tally,
  match,
});

/** The Logros of the person, saved on the device. */
export const logros = new (class {
  #got = $state<LogroId[]>(loadLogros());
  /** Won in the last Partida and still to be announced, in order. */
  news = $state.raw<LogroId[]>([]);

  constructor() {
    // Whoever played before there were Logros already has what their Historial is enough for, with no notice.
    this.#add(earned(factsOf(loadHistory(), null), this.#got));
  }

  #add(ids: LogroId[]) {
    if (!ids.length) return;
    this.#got.push(...ids);
    saveLogros($state.snapshot(this.#got));
  }

  has(id: LogroId): boolean {
    return this.#got.includes(id);
  }
  get count(): number {
    return this.#got.length;
  }

  /** How far the person is, up to the goal. */
  progress(id: LogroId, history: History): number {
    const { goal, have } = logroOf(id);
    return this.has(id) ? goal : Math.min(goal, have(factsOf(history, null)));
  }

  /** Counts a finished Partida. The Historial and La Vuelta already have it. */
  record(history: History, match: PlayedMatch) {
    const ids = earned(factsOf(history, match), this.#got);
    this.#add(ids);
    this.news = [...this.news, ...ids];
  }

  /** The first notice was seen. */
  next() {
    this.news = this.news.slice(1);
  }
})();
