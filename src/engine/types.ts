export type Suit = 'oro' | 'copa' | 'espada' | 'basto' | 'comodin';

/** Una carta. `v` es el valor (1 a 12); el comodín tiene `v` 0. */
export interface Card {
  id: number;
  v: number;
  s: Suit;
}

export type PowerId =
  | 'estocada'
  | 'escudo'
  | 'ojo'
  | 'cerrojo'
  | 'servicio'
  | 'niebla'
  | 'espejismo'
  | 'barajar';

export const ALL_POWERS: PowerId[] = [
  'estocada',
  'escudo',
  'ojo',
  'cerrojo',
  'servicio',
  'niebla',
  'espejismo',
  'barajar',
];

/** A quién afecta un power up: ataque perjudica al otro, defensa protege y ventaja ayuda a quien lo usa. */
export type PowerKind = 'ataque' | 'defensa' | 'ventaja';
export const POWER_KINDS: PowerKind[] = ['ataque', 'defensa', 'ventaja'];
export const POWER_KIND: Record<PowerId, PowerKind> = {
  estocada: 'ataque',
  escudo: 'defensa',
  ojo: 'ventaja',
  cerrojo: 'ataque',
  servicio: 'ventaja',
  niebla: 'ataque',
  espejismo: 'ataque',
  barajar: 'ataque',
};

export type PlayerIndex = 0 | 1;

export interface PlayerState {
  hand: (Card | null)[];
  /** Cartas apiladas debajo de la carta visible de cada posición de la mano (mismo valor). */
  under: Card[][];
  /** El tope del mazo es el final del arreglo. */
  deck: Card[];
  powers: { id: PowerId; used: boolean }[];
  /** Hasta cuándo protege el Escudo del Mozo; 0 si no hay ninguno. */
  shieldUntil: number;
  lockedUntil: number;
  fogUntil: number;
  eyeUntil: number;
  /** Espejismo que este jugador está sufriendo: `pile` muestra el valor del otro montón. */
  mirage: { until: number; pile: 0 | 1 } | null;
}

export interface Options {
  powerUps: boolean;
  refill: 'auto' | 'manual';
  /** Barajas de 50 cartas con las que se arma la partida (1 a 3). Si falta, es 1. */
  decks?: number;
}

export const MAX_DECKS = 3;
/** Power ups que recibe cada jugador en una partida. */
export const POWERS_DEALT = 3;

export type Phase = 'countdown' | 'playing' | 'chin' | 'over';

export interface GameState {
  rng: number;
  t: number;
  phase: Phase;
  options: Options;
  players: [PlayerState, PlayerState];
  piles: [Card[], Card[]];
  /** Lo que queda boca abajo de cada montón después de darlo vuelta; la próxima en salir es la última. */
  turned: [Card[], Card[]];
  /** Montones que ya se dieron vuelta desde la última vez que alguien tiró una carta. */
  lapped: [boolean, boolean];
  /** Momento en que termina la fase actual (cuenta regresiva o pausa de Chin). */
  phaseUntil: number;
  /** Momento en que se resuelve el bloqueo en curso; 0 si no hay bloqueo. */
  stallUntil: number;
  pendingChin: { taker: PlayerIndex; shielded: boolean } | null;
  /** El último que tiró una carta: si un volteo deja a los dos sin cartas, gana el otro, que llegó antes. */
  lastPlayer: PlayerIndex | null;
  winner: PlayerIndex | null;
}

export type Command =
  | { t: number; type: 'tick' }
  | { t: number; type: 'play'; p: PlayerIndex; slot: number; pile: 0 | 1 }
  | { t: number; type: 'draw'; p: PlayerIndex }
  | { t: number; type: 'stack'; p: PlayerIndex; from: number; to: number }
  | { t: number; type: 'chin'; p: PlayerIndex }
  | { t: number; type: 'power'; p: PlayerIndex; index: number };

export type RejectReason =
  | 'phase'
  | 'locked'
  | 'empty-slot'
  | 'no-fit'
  | 'no-draw'
  | 'no-power'
  | 'no-effect';

export type GameEvent =
  | { type: 'flip'; reason: 'start' | 'chin' | 'stall'; cards: (Card | null)[] }
  | { type: 'play'; p: PlayerIndex; slot: number; pile: 0 | 1; card: Card }
  | { type: 'draw'; p: PlayerIndex; slot: number; card: Card }
  | { type: 'stack'; p: PlayerIndex; from: number; to: number }
  | { type: 'reject'; p: PlayerIndex; cmd: Command['type']; reason: RejectReason; slot?: number }
  | { type: 'chin'; p: PlayerIndex; ok: boolean; taker: PlayerIndex; shielded: boolean }
  | { type: 'take'; p: PlayerIndex; count: number; reason: 'chin' | 'estocada' }
  | { type: 'stall' }
  | { type: 'power'; p: PlayerIndex; id: PowerId; blocked: boolean }
  | { type: 'recover'; p: PlayerIndex; index: number; id: PowerId }
  | { type: 'win'; p: PlayerIndex };

export const TIMING = {
  countdown: 3000,
  chinPause: 1500,
  stall: 3000,
  eye: 10000,
  shield: 15000,
  lock: 3000,
  fog: 3000,
  mirage: 2000,
};
