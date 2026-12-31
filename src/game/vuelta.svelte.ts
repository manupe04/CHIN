import { RIVALS, type RivalId, type RivalProfile } from '../bot/rivals';
import { loadVuelta, saveVuelta, type VueltaSave } from '../lib/storage';
import { PRIZES, type Prize } from '../torneo/prizes';
import { REGIONS, regionOf, type RegionId, type RegionPlay } from '../torneo/regions';
import { newTorneo, placeOf, record, stage, standings, type Outcome, type Stage, type Torneo } from '../torneo/torneo';

/** The next Partida of a Torneo. */
export interface NextMatch {
  rival: RivalProfile;
  /** The round, from 1; 0 for the Final. */
  round: number;
}

/** The progress of the person in La Vuelta, saved on the device after every Partida. */
export const vuelta = new (class {
  #saved = $state<VueltaSave>(loadVuelta());

  #save() {
    saveVuelta($state.snapshot(this.#saved) as VueltaSave);
  }

  play(region: RegionId): RegionPlay {
    return regionOf(region).play;
  }

  isWon(region: RegionId): boolean {
    return this.#saved.won.includes(region);
  }

  /** What was won so far, in the order of La Vuelta. */
  get prizes(): Prize[] {
    return REGIONS.filter((r) => this.isWon(r.id)).map((r) => PRIZES[r.id]);
  }

  /** How many Regiones were won and how many Rivales beaten. */
  get tally(): { regions: number; beaten: number } {
    return { regions: this.#saved.won.length, beaten: this.#saved.beaten.length };
  }

  /** The Región can be played: the one before it was won. */
  isOpen(region: RegionId): boolean {
    const at = REGIONS.findIndex((r) => r.id === region);
    return at === 0 || this.isWon(REGIONS[at - 1].id);
  }

  /** The Región the person is at: the first one still to be won, or the last one that can be played. */
  get current(): RegionId {
    const open = REGIONS.filter((r) => this.isOpen(r.id));
    return (open.find((r) => !this.isWon(r.id)) ?? open.at(-1)!).id;
  }

  torneo(region: RegionId): Torneo {
    return this.#saved.torneos[region] ?? newTorneo(0);
  }

  stage(region: RegionId): Stage {
    return stage(this.torneo(region), this.play(region).table);
  }

  table(region: RegionId) {
    return standings(this.torneo(region), this.play(region).table);
  }

  place(region: RegionId): number {
    return placeOf(this.table(region));
  }

  next(region: RegionId): NextMatch | null {
    const play = this.play(region);
    if (!this.isOpen(region)) return null;
    const at = this.stage(region);
    if (at === 'final') return { rival: play.champion, round: 0 };
    const round = this.torneo(region).played.length;
    return at === 'table' ? { rival: play.table[round], round: round + 1 } : null;
  }

  /** Starts the Torneo of a Región, or starts it again. What was already won stays won. */
  start(region: RegionId) {
    this.#saved.torneos[region] = newTorneo((Math.random() * 2 ** 32) >>> 0);
    this.#save();
  }

  /** Counts a finished Partida. A Partida that was left halfway never gets here, so it stays pending. */
  record(region: RegionId, outcome: Outcome) {
    const next = this.next(region);
    if (!next) return;
    if (!this.#saved.torneos[region]) this.start(region);
    const t = record(this.torneo(region), this.play(region).table, outcome);
    this.#saved.torneos[region] = t;
    if (t.champion && !this.isWon(region)) this.#saved.won.push(region);
    if (outcome.won && !this.hasBeaten(next.rival.id)) this.#saved.beaten.push(next.rival.id);
    this.#save();
  }

  /** Beaten in La Vuelta. */
  hasBeaten(rival: RivalId): boolean {
    return this.#saved.beaten.includes(rival);
  }

  /** Can be played in a Partida suelta: one of the five that always can, or one already beaten in La Vuelta. */
  canChallenge(rival: RivalId): boolean {
    return RIVALS.some((r) => r.id === rival) || this.hasBeaten(rival);
  }

  /** What the Mozo tells when a Región opens and when it is won, each only once. */
  heard(region: RegionId, part: 'open' | 'close'): boolean {
    return this.#saved.heard.includes(`${region}:${part}`);
  }
  hear(region: RegionId, part: 'open' | 'close') {
    if (this.heard(region, part)) return;
    this.#saved.heard.push(`${region}:${part}`);
    this.#save();
  }
})();
