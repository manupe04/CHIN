/**
 * Copy the tutorial offer / end screens and the rules screen show in the mockups (design/pixel/tutorial.html,
 * rules.html) and the dictionary (src/lib/i18n.svelte.ts) does not have yet. It is a local fallback: every entry
 * here is reported so it can move into i18n, and nothing in this file replaces a string i18n already has.
 */
/** The languages of the dictionary. */
type Lang = 'es' | 'en';

/** Which worked example of the rules sheet (RulesExample.svelte). */
export type ExampleId = 'play' | 'wheel' | 'stack' | 'stall' | 'joker' | 'chin' | 'wrong';

/** Sub-headings inside a rule of the sheet. */
export type SubId = 'play' | 'wheel' | 'refill' | 'stack' | 'stall' | 'chin' | 'wrong' | 'kinds';

interface Missing {
  tutorial: {
    /** Name on the Mozo's speech tag. */
    mozo: string;
    mozoAlt: string;
    lessons: (n: number) => string;
    leave: string;
    learnedTitle: string;
    learned: string[];
    optional: string;
    repeat: string;
    afterNav: string;
  };
  rules: {
    heading: string;
    plaque: string;
    goTo: string;
    recapTitle: string;
    recap: string[];
    sheetSub: string;
    subs: Record<SubId, string>;
    /** Phrases of the rules text the sheet highlights, when a line contains them. */
    keys: string[];
    captions: Record<ExampleId, string>;
    pile: string;
    pileN: (n: number) => string;
    fits: string;
    noFit: string;
    rivalDeck: string;
    yourDeck: string;
    goodCall: string;
    badCall: string;
    noMatch: string;
    onlyTwo: string;
  };
}

export const MISSING: Record<Lang, Missing> = {
  es: {
    tutorial: {
      mozo: 'El Mozo',
      mozoAlt: 'El Mozo, de saco blanco y moño negro',
      lessons: (n) => `${n} lecciones, un par de minutos.`,
      leave: 'Salís cuando quieras.',
      learnedTitle: 'Lo que aprendiste',
      learned: [
        'Tirar uno más o uno menos que el Montón',
        'La rueda: el 12 y el 1 se tocan',
        'El Comodín salta un número',
        'Apilar dos cartas iguales',
        'Reponer desde tu Mazo',
        'Cantar ¡Chin! antes que tu Rival',
      ],
      optional: 'opcional',
      repeat: 'Repetir el tutorial',
      afterNav: 'Después del tutorial',
    },
    rules: {
      heading: 'Las reglas',
      plaque: 'Todo lo que hay que saber de la mesa',
      goTo: 'Ir a',
      recapTitle: 'Para acordarte',
      recap: ['Un número más o menos.', 'El 12 y el 1 se tocan.', 'Mismo número arriba: ¡Chin!', 'El Comodín salta un valor.'],
      sheetSub: 'La carta de reglas',
      subs: {
        play: 'La Jugada',
        wheel: 'Regla circular',
        refill: 'Reposición',
        stack: 'Apilar',
        stall: 'Bloqueo',
        chin: 'Chin',
        wrong: 'Chin mal cantado',
        kinds: 'Tipos de power up',
      },
      keys: ['sin cartas', 'valor inmediato mayor o menor'],
      captions: {
        play: 'Sobre el 10 van el 9 y el 11. El 3 no entra.',
        wheel: 'Sobre el 12 va el 1, y sobre el 1 va el 12.',
        stack: 'Dos doces se juntan en una sola posición y queda un hueco.',
        stall: 'Nadie tiene un 4, un 6 ni un 8: cuenta de 3 y los dos voltean una carta del Mazo.',
        joker: 'Comodín sobre el 7: después va el 5 o el 9.',
        chin: 'Un 12 y un 12 arriba, y 4 cartas entre los dos montones.',
        wrong: 'En los dos casos, te llevás los dos montones.',
      },
      pile: 'Montón',
      pileN: (n) => `Montón ${n}`,
      fits: 'Va',
      noFit: 'No va',
      rivalDeck: 'Mazo del Rival',
      yourDeck: 'Tu Mazo',
      goodCall: 'Chin bien cantado',
      badCall: 'Mal cantado',
      noMatch: 'No coinciden: 11 y 12.',
      onlyTwo: 'Coinciden, pero son solo 2 cartas.',
    },
  },
  en: {
    tutorial: {
      mozo: 'The Waiter',
      mozoAlt: 'The Waiter, in a white jacket and a black bow tie',
      lessons: (n) => `${n} lessons, a couple of minutes.`,
      leave: 'Leave whenever you like.',
      learnedTitle: 'What you learned',
      learned: [
        'Play one higher or one lower than the pile',
        'The wheel: the 12 and the 1 touch',
        'The joker skips a number',
        'Stack two equal cards',
        'Refill from your deck',
        'Call Chin! before your rival',
      ],
      optional: 'optional',
      repeat: 'Repeat the tutorial',
      afterNav: 'After the tutorial',
    },
    rules: {
      heading: 'The rules',
      plaque: 'Everything there is to know at the table',
      goTo: 'Go to',
      recapTitle: 'To remember',
      recap: ['One number up or down.', 'The 12 and the 1 touch.', 'Same number on top: Chin!', 'The joker skips a value.'],
      sheetSub: 'The rules card',
      subs: {
        play: 'The play',
        wheel: 'Circular rule',
        refill: 'Refilling',
        stack: 'Stacking',
        stall: 'Deadlock',
        chin: 'Chin',
        wrong: 'Wrong call',
        kinds: 'Kinds of power up',
      },
      keys: ['Run out of cards', 'one higher or one lower'],
      captions: {
        play: 'On the 10 go the 9 and the 11. The 3 does not fit.',
        wheel: 'On the 12 goes the 1, and on the 1 goes the 12.',
        stack: 'Two twelves join in a single spot and leave a gap.',
        stall: 'Nobody holds a 4, a 6 or an 8: count of 3 and both flip a card from their deck.',
        joker: 'Joker on the 7: next goes the 5 or the 9.',
        chin: 'A 12 and a 12 on top, and 4 cards between the two piles.',
        wrong: 'In both cases, you take the two piles.',
      },
      pile: 'Pile',
      pileN: (n) => `Pile ${n}`,
      fits: 'Fits',
      noFit: 'No fit',
      rivalDeck: "Rival's deck",
      yourDeck: 'Your deck',
      goodCall: 'Good Chin call',
      badCall: 'Wrong call',
      noMatch: 'They do not match: 11 and 12.',
      onlyTwo: 'They match, but there are only 2 cards.',
    },
  },
};

/** Arrow glyphs of the mockups the Icon atom does not carry (16 x 16, 1 art pixel per cell, text colour). */
export const ARROWS = {
  back: 'M6 4h2v1h-2zM5 5h2v1h-2zM4 6h2v1h-2zM3 7h11v2h-11zM4 9h2v1h-2zM5 10h2v1h-2zM6 11h2v1h-2z',
  both: 'M4 4h2v1h-2zM3 5h2v1h-2zM2 6h2v1h-2zM1 7h14v2h-14zM2 9h2v1h-2zM3 10h2v1h-2zM4 11h2v1h-2zM10 4h2v1h-2zM11 5h2v1h-2zM12 6h2v1h-2zM12 9h2v1h-2zM11 10h2v1h-2zM10 11h2v1h-2z',
  right: 'M8 4h2v1h-2zM9 5h2v1h-2zM10 6h2v1h-2zM2 7h11v2h-11zM10 9h2v1h-2zM9 10h2v1h-2zM8 11h2v1h-2z',
} as const;
