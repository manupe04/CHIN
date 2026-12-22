/**
 * Copy the match flow screens (Rivals, Prep, Result) show in the mockups and the dictionary does not have yet.
 * It lives here until it moves into src/lib/i18n.svelte.ts (see the T4 report): the screens read it through
 * `matchCopy()`, in the language of the game, and never hardcode a sentence.
 */
import type { RivalProfile } from '../../../bot/bot';
import { i18n } from '../../../lib/i18n.svelte';

type RivalId = RivalProfile['id'];

/** What a Rival says on the result screen. `you` is the name of the person playing. */
interface RivalLines {
  /** The person won. */
  won: (you: string) => string;
  /** The person lost. */
  lost: (you: string) => string;
}

const es = {
  // Rivals
  rivalsTitle: '¿Contra quién jugás?',
  rivalsOrder: 'De menos a más difícil.',
  levelWord: 'Nivel',
  outOf: (value: string, max: number) => `${value} de ${max}`,
  recordWith: (name: string) => `Tu historial con ${name}: `,
  won: (n: number) => `Ganaste ${n}`,
  lost: (n: number) => `Perdiste ${n}`,
  noMatches: 'Sin partidas',
  toughest: 'El más duro.',
  challengeWho: (name: string) => `Desafiar a ${name}`,
  backHome: 'Volver al inicio',
  // Preparation
  matchSettings: 'Ajustes de la Partida',
  nameHint: (max: number) => `Como te llama el Rival. Hasta ${max} letras.`,
  nameEmpty: 'Falta el nombre. Escribí al menos una letra.',
  nameLong: (max: number, over: number) => `Nombre muy largo. Son ${max} letras como máximo: ${over === 1 ? 'sobra' : 'sobran'} ${over}.`,
  withPowerUps: 'Con power ups',
  classicMatch: 'Partida clásica',
  powerUpsOn: 'Cada uno recibe 3 power ups para usar en la mesa.',
  powerUpsOff: 'Solo cartas y reflejos, sin power ups.',
  decksLead: (n: number) => `${n} ${n === 1 ? 'baraja' : 'barajas'}:`,
  classicDealt: 'Esta Partida se juega sin power ups.',
  backToRivals: 'Volver a los Rivales',
  // Result
  says: (name: string) => `${name} dice`,
  bill: 'La cuenta de la Partida',
  chinsOk: 'Chines bien cantados',
  chinsBad: 'Chines mal cantados',
  historyWith: (name: string) => `Tu historial con ${name}`,
  plusWin: '+1 victoria',
  plusLoss: '+1 derrota',
  changeRival: 'Cambiar de Rival',
};

const en: typeof es = {
  rivalsTitle: 'Who are you playing?',
  rivalsOrder: 'From easiest to hardest.',
  levelWord: 'Level',
  outOf: (value, max) => `${value} of ${max}`,
  recordWith: (name) => `Your record against ${name}: `,
  won: (n) => `Won ${n}`,
  lost: (n) => `Lost ${n}`,
  noMatches: 'No matches yet',
  toughest: 'The toughest.',
  challengeWho: (name) => `Challenge ${name}`,
  backHome: 'Back to home',
  matchSettings: 'Match settings',
  nameHint: (max) => `What the Rival calls you. Up to ${max} letters.`,
  nameEmpty: 'Name missing. Type at least one letter.',
  nameLong: (max, over) => `Name too long. ${max} letters at most: ${over} too many.`,
  withPowerUps: 'With power ups',
  classicMatch: 'Classic match',
  powerUpsOn: 'Each player gets 3 power ups to use at the table.',
  powerUpsOff: 'Just cards and reflexes, no power ups.',
  decksLead: (n) => `${n} ${n === 1 ? 'deck' : 'decks'}:`,
  classicDealt: 'This match is played without power ups.',
  backToRivals: 'Back to the Rivals',
  says: (name) => `${name} says`,
  bill: 'The match bill',
  chinsOk: 'Chins called right',
  chinsBad: 'Chins called wrong',
  historyWith: (name) => `Your record against ${name}`,
  plusWin: '+1 win',
  plusLoss: '+1 loss',
  changeRival: 'Change Rival',
};

/** How each Rival is called in a short title ("Beba dice", "Tu historial con Beba"). Names are not translated. */
export const RIVAL_SHORT: Record<RivalId, string> = {
  valentin: 'Cami',
  roxy: 'Beba',
  alistair: 'Don Rufino',
};

/**
 * The Rival's reaction on the result screen. The mockup (result.html) only writes Beba's two lines, and they
 * are still waiting for the owner (DESIGN.md section 8, decision 5), so the other Rivals have none: the result
 * screen shows the speech board only for a Rival that has lines.
 */
const LINES: Record<'es' | 'en', Partial<Record<RivalId, RivalLines>>> = {
  es: {
    roxy: {
      won: (you) => `¡Ay, qué manos tenés, ${you}! Dame la revancha, que así no me quedo.`,
      lost: (you) => `Casi, ${you}, casi. Una más y se arma el empate.`,
    },
  },
  en: {
    roxy: {
      won: (you) => `Oh, what hands you have, ${you}! Give me a rematch, I am not leaving it like this.`,
      lost: (you) => `Close, ${you}, close. One more and we are even.`,
    },
  },
};

/** The missing copy in the language of the game. Call it inside `$derived` so it follows the language setting. */
export function matchCopy() {
  return i18n.lang === 'es' ? es : en;
}

/** What `rival` says after a Partida, or nothing when that Rival has no lines yet. */
export function rivalLine(rival: RivalId, won: boolean, you: string): string | undefined {
  const lines = LINES[i18n.lang][rival];
  return lines ? (won ? lines.won(you) : lines.lost(you)) : undefined;
}
