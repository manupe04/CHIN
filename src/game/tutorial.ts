import { canPlay, canStack, isJoker } from '../engine/rules';
import type { TableSetup } from '../engine/setup';
import type { GameEvent, GameState, Options } from '../engine/types';
import text from './tutorial-text.json';

/** Una orden del jugador, sin la hora ni quién la da. */
export type Order =
  | { type: 'play'; slot: number; pile: 0 | 1 }
  | { type: 'draw' }
  | { type: 'stack'; from: number; to: number }
  | { type: 'chin' }
  | { type: 'power'; index: number };

export type LessonId = keyof (typeof text)['es']['lessons'];
export type TutorialLang = keyof typeof text;

/** Lo que la lección espera que haga la persona en cada paso. */
interface Step {
  want: Order['type'];
  /** Para un paso de jugada: la carta tiene que ser el comodín. */
  joker?: boolean;
  /** Qué frase de la lección acompaña al paso; si falta, la primera. */
  line?: number;
}

export interface Lesson {
  id: LessonId;
  options: Options;
  /** La mesa preparada, con la notación de los escenarios. */
  setup: TableSetup;
  steps: Step[];
  /** Una forma de resolverla; sirve para probar que la mesa preparada es correcta. */
  solution: Order[];
}

const AUTO: Options = { powerUps: false, refill: 'auto' };
const DECK = ['2o', '9b', '4c', '11b', '3o', '12c'];
/** El rival no hace nada durante el tutorial; su mano está solo para que la mesa se vea completa. */
const RIVAL = { hand: ['2c', '9e', '4o', '11c'], deck: ['5c', '10o', '1b', '6c'] };

export const LESSONS: Lesson[] = [
  {
    id: 'jugada',
    options: AUTO,
    setup: { players: [{ hand: ['6e', '2b', '11o', '8c'], deck: DECK }, RIVAL], piles: [['5o'], ['9c']] },
    steps: [{ want: 'play' }],
    solution: [{ type: 'play', slot: 0, pile: 0 }],
  },
  {
    id: 'circular',
    options: AUTO,
    setup: { players: [{ hand: ['1o', '8c', '3e', '10b'], deck: DECK }, RIVAL], piles: [['12e'], ['5b']] },
    steps: [{ want: 'play' }],
    solution: [{ type: 'play', slot: 0, pile: 0 }],
  },
  {
    id: 'comodin',
    options: AUTO,
    setup: { players: [{ hand: ['J', '6b', '5e', '11c'], deck: ['2o', '9b', '4c', '11b', '3o', '12o'] }, RIVAL], piles: [['8o'], ['3c']] },
    steps: [{ want: 'play', joker: true }, { want: 'play', line: 1 }],
    solution: [
      { type: 'play', slot: 0, pile: 0 },
      { type: 'play', slot: 1, pile: 0 },
    ],
  },
  {
    id: 'apilar',
    options: AUTO,
    setup: { players: [{ hand: ['7o', '7c', '2e', '10b'], deck: DECK }, RIVAL], piles: [['4e'], ['12b']] },
    steps: [{ want: 'stack' }],
    solution: [{ type: 'stack', from: 0, to: 1 }],
  },
  {
    id: 'reposicion',
    options: { powerUps: false, refill: 'manual' },
    setup: { players: [{ hand: ['6o', null, '3c', null], deck: DECK }, RIVAL], piles: [['9e'], ['12b']] },
    steps: [{ want: 'draw' }, { want: 'draw' }],
    solution: [{ type: 'draw' }, { type: 'draw' }],
  },
  {
    id: 'chin',
    options: AUTO,
    setup: {
      players: [{ hand: ['8o', '1c', '11e', '4b'], deck: DECK }, RIVAL],
      piles: [
        ['2o', '7e'],
        ['10c', '7b'],
      ],
    },
    steps: [{ want: 'chin' }],
    solution: [{ type: 'chin' }],
  },
  {
    id: 'power',
    options: { powerUps: true, refill: 'auto' },
    setup: { players: [{ hand: ['6e', '2b', '11o', '8c'], deck: DECK, powers: ['cerrojo'] }, RIVAL], piles: [['5o'], ['9c']] },
    steps: [{ want: 'power' }],
    solution: [{ type: 'power', index: 0 }],
  },
];

/** Las lecciones del recorrido básico; la de power ups es un capítulo aparte y opcional. */
export const BASICS: LessonId[] = ['jugada', 'circular', 'comodin', 'apilar', 'reposicion', 'chin'];
export const lesson = (id: LessonId) => LESSONS.find((l) => l.id === id)!;

/** Si la orden es la que el paso espera. Las reglas en sí las sigue decidiendo el motor. */
export function allows(step: Step, order: Order, state: GameState): boolean {
  if (order.type !== step.want) return false;
  if (step.joker && order.type === 'play') {
    const card = state.players[0].hand[order.slot];
    return !!card && isJoker(card);
  }
  return true;
}

/** Si lo que emitió el motor cumple el paso. */
export const fulfils = (step: Step, events: GameEvent[]) =>
  events.some((e) => e.type === step.want && 'p' in e && e.p === 0 && (e.type !== 'chin' || e.ok));

/** Dónde señalar en la mesa para el paso: desde dónde y hacia dónde, o un solo lugar para tocar. */
export type Cue =
  | { kind: 'drag'; from: number; to: { pile: 0 | 1 } | { slot: number } }
  | { kind: 'tap'; on: 'deck' | 'chin' | 'power' };

export function cueFor(step: Step, state: GameState): Cue | null {
  const me = state.players[0];
  if (step.want === 'draw') return { kind: 'tap', on: 'deck' };
  if (step.want === 'chin') return { kind: 'tap', on: 'chin' };
  if (step.want === 'power') return { kind: 'tap', on: 'power' };
  if (step.want === 'stack') {
    for (let from = 0; from < me.hand.length; from++)
      for (let to = 0; to < me.hand.length; to++)
        if (from !== to && canStack(me, from, to)) return { kind: 'drag', from, to: { slot: to } };
    return null;
  }
  for (let slot = 0; slot < me.hand.length; slot++) {
    const card = me.hand[slot];
    if (!card || !!step.joker !== isJoker(card)) continue;
    for (const pile of [0, 1] as const) if (canPlay(card, state.piles[pile])) return { kind: 'drag', from: slot, to: { pile } };
  }
  return null;
}

export const tutorialText = (lang: TutorialLang) => text[lang];

/** Cada frase que dice el Conserje, con el nombre de su archivo de voz. */
export function voiceLines(lang: TutorialLang): { key: string; text: string }[] {
  const t = text[lang];
  const lines = [{ key: 'intro', text: t.intro }];
  for (const [id, l] of Object.entries(t.lessons)) {
    l.say.forEach((s, i) => lines.push({ key: `${id}-${i + 1}`, text: s }));
    lines.push({ key: `${id}-fin`, text: l.done });
  }
  lines.push({ key: 'outro', text: t.outro });
  return lines;
}
