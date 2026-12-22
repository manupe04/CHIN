/**
 * Copy and art of the power up catalogue that the dictionary (src/lib/i18n.svelte.ts) does not have yet.
 * The Spanish text is the mockup's (design/pixel/powerups.html), word for word; the English follows the
 * vocabulary the dictionary already uses (rival, pile, hand, deck, refill, match). Everything here is a
 * MISSING fallback: when these keys reach the dictionary, this file keeps only the art.
 */
import type { PowerId } from '../../../engine/types';

/** What the sheet of one power up says beyond its name and its one-line effect. */
export interface PowerSheet {
  /** "Qué hace". */
  what: string;
  /** "Cuándo usarlo". */
  when: string;
  /** "Lo frena". */
  blocks: string;
  /** "Dura". */
  lasts: string;
  /** "No cubre", only where it applies. */
  notCovers?: string;
  /** Captions of the three storyboard frames, in order. */
  steps: [string, string, string];
}

interface Extra {
  introTitle: string;
  intro: string[];
  listTitle: string;
  hint: string;
  list: string;
  others: string;
  what: string;
  when: string;
  blocks: string;
  lasts: string;
  notCovers: string;
  storyTitle: string;
  storyKey: string;
  sheets: Record<PowerId, PowerSheet>;
}

export const MISSING: Record<'es' | 'en', Extra> = {
  es: {
    introTitle: 'Cómo llegan a la mesa',
    intro: [
      'Cada Jugador recibe 3 power ups al azar al empezar la Partida.',
      'Cada uno se gasta al usarlo. Un Chin bien cantado te devuelve uno gastado, al azar.',
      'La Partida clásica no tiene power ups.',
    ],
    listTitle: 'Los ocho power ups',
    hint: 'Elegí uno para ver cómo se usa.',
    list: 'Lista',
    others: 'Otros power ups',
    what: 'Qué hace',
    when: 'Cuándo usarlo',
    blocks: 'Lo frena',
    lasts: 'Dura',
    notCovers: 'No cubre',
    storyTitle: 'Lo que ves en la mesa',
    storyKey: 'Arriba el Rival, al medio los dos Montones, abajo vos.',
    sheets: {
      estocada: {
        what: 'El Rival se lleva el Montón más grande, menos la carta de arriba. Esas cartas se suman a su Mazo.',
        when: 'Cuando un Montón está muy cargado: cuantas más cartas tenga, más se lleva el Rival. Hace falta un Montón de 2 cartas o más; si no, no se gasta.',
        blocks: 'El Escudo del Mozo del Rival: la Estocada no hace nada y se gastan las dos.',
        lasts: 'Instantánea.',
        steps: [
          'Tirás la Estocada: una carta de espada cruza la mesa.',
          'La espada se clava en el Montón más grande, con chispas y un corte en la carta.',
          'Las cartas del Montón vuelan al Mazo del Rival; la de arriba queda en la mesa.',
        ],
      },
      cerrojo: {
        what: 'El Rival no puede tirar ni apilar cartas durante 3 segundos. Sí puede cantar Chin y hacer Reposición.',
        when: 'Cuando querés adelantarte con tus jugadas.',
        blocks: 'Nada: el Escudo del Mozo no lo cubre.',
        lasts: '3 segundos.',
        steps: [
          'Una barra de acero se desliza sobre la Mano del Rival; el reloj marca 3.',
          'Cerrada: sus cartas no se pueden tirar (X roja) y el reloj marca 2.',
          'La barra sale y el reloj llega a 0.',
        ],
      },
      niebla: {
        what: 'El Rival ve su propia Mano boca abajo durante 3 segundos y solo puede tirar a ciegas.',
        when: 'Para frenarlo en un momento clave, cuando está por jugar.',
        blocks: 'Nada: el Escudo del Mozo no lo cubre.',
        lasts: '3 segundos.',
        steps: [
          'El humo entra por los bordes de la mesa.',
          'Una nube tapa la Mano del Rival; el reloj marca 3.',
          'El humo se afloja (reloj en 1) y las cartas vuelven a verse.',
        ],
      },
      espejismo: {
        what: 'Durante 2 segundos un Montón le muestra al Rival el valor del otro, y los dos parecen iguales. Si canta Chin, lo canta mal y se lleva los Montones.',
        when: 'Cuando el Rival está atento a la mesa y listo para cantar. No se le avisa: solo un destello rápido sobre la carta falsa lo delata.',
        blocks: 'El Ojo del Timbero: ilumina los Montones solo cuando coinciden de verdad. El Escudo del Mozo no sirve, porque no cubre un Chin mal cantado.',
        lasts: '2 segundos, o hasta que alguien cante Chin.',
        steps: [
          'Los Montones muestran 5 y 8, distintos.',
          'La carta de arriba del Montón derecho tiembla y se tiñe de celeste.',
          'Ahora parecen iguales (5 y 5): un destello delata la carta falsa y el Rival canta CHIN.',
        ],
      },
      barajar: {
        what: 'Cambia de lugar las 4 cartas de la Mano del Rival, para que tenga que buscar de nuevo.',
        when: 'Justo cuando el Rival está por tirar una carta.',
        blocks: 'Nada: el Escudo del Mozo no lo cubre.',
        lasts: 'Instantánea: el orden nuevo se queda.',
        steps: [
          'La Mano del Rival, en su orden.',
          'Las cartas se levantan y cruzan lugares.',
          'Orden nuevo: tiene que buscar otra vez.',
        ],
      },
      escudo: {
        what: 'Anula el próximo Montón que te iba a llevar una Estocada o un Chin bien cantado por el Rival. No te cubre de tu propio Chin mal cantado.',
        when: 'Activalo antes de que el Rival ataque: queda esperando hasta que lo necesites.',
        blocks: 'Nada lo desarma. Se gasta solo cuando anula un Montón.',
        lasts: 'Sin reloj: dura hasta que anula un Montón. No se puede activar dos veces seguidas.',
        notCovers: 'El Cerrojo, el Humo del Salón, el Espejismo ni Barajar.',
        steps: [
          'El Mozo levanta la bandeja delante de tu Mano.',
          'Los Montones que iban hacia vos chocan contra la bandeja.',
          'Rebotan fuera de la mesa y los lugares de los Montones quedan vacíos.',
        ],
      },
      ojo: {
        what: 'Durante 10 segundos los Montones se iluminan apenas coinciden de verdad, así que ningún Espejismo te engaña.',
        when: 'Cuando sospeches un Chin, o cuando el Rival pueda tirarte un Espejismo.',
        blocks: 'Nada: ningún power up del Rival lo desarma.',
        lasts: '10 segundos. Una barra dorada muestra cuánto queda.',
        steps: [
          'Se abre un ojo sobre los Montones.',
          'Valores distintos (5 y 8): nada se ilumina; la barra dorada es el tiempo que queda.',
          'Coinciden (7 y 7): un marco dorado los rodea y la barra baja.',
        ],
      },
      servicio: {
        what: 'Repone de una vez todos los huecos de tu Mano, con cartas de tu Mazo.',
        when: 'Cuando tenés varios huecos. Solo aparece con Reposición manual; si no hay huecos o no queda Mazo, no se gasta.',
        blocks: 'Nada: ningún power up del Rival lo desarma.',
        lasts: 'Instantánea.',
        steps: [
          'Suena la campanita del mostrador: la Mano tiene huecos.',
          'Las cartas del Mazo vuelan a los huecos.',
          'Mano completa, con destellos en las cartas nuevas.',
        ],
      },
    },
  },
  en: {
    introTitle: 'How they reach the table',
    intro: [
      'Each player gets 3 power ups at random when the match starts.',
      'Each one is spent when used. A correct Chin call gives you back one you spent, at random.',
      'The classic match has no power ups.',
    ],
    listTitle: 'The eight power ups',
    hint: 'Pick one to see how it is used.',
    list: 'List',
    others: 'Other power ups',
    what: 'What it does',
    when: 'When to use it',
    blocks: 'What stops it',
    lasts: 'Lasts',
    notCovers: 'Does not cover',
    storyTitle: 'What you see on the table',
    storyKey: 'The rival at the top, the two piles in the middle, you at the bottom.',
    sheets: {
      estocada: {
        what: 'The rival takes the largest pile, except for its top card. Those cards go into their deck.',
        when: 'When a pile is heavily loaded: the more cards it holds, the more the rival takes. It needs a pile of 2 cards or more; otherwise it is not spent.',
        blocks: "The rival's Waiter's Shield: the Lunge does nothing and both are spent.",
        lasts: 'Instant.',
        steps: [
          'You play the Lunge: a sword card crosses the table.',
          'The sword sticks into the largest pile, with sparks and a cut in the card.',
          "The cards of the pile fly to the rival's deck; the top one stays on the table.",
        ],
      },
      cerrojo: {
        what: 'The rival cannot play or stack cards for 3 seconds. They can still call Chin and refill.',
        when: 'When you want to get ahead with your own plays.',
        blocks: "Nothing: the Waiter's Shield does not cover it.",
        lasts: '3 seconds.',
        steps: [
          "A steel bar slides over the rival's hand; the clock shows 3.",
          'Locked: their cards cannot be played (red X) and the clock shows 2.',
          'The bar slides out and the clock reaches 0.',
        ],
      },
      niebla: {
        what: 'The rival sees their own hand face down for 3 seconds and can only play blind.',
        when: 'To stop them at a key moment, when they are about to play.',
        blocks: "Nothing: the Waiter's Shield does not cover it.",
        lasts: '3 seconds.',
        steps: [
          'The smoke comes in from the edges of the table.',
          "A cloud covers the rival's hand; the clock shows 3.",
          'The smoke thins out (clock at 1) and the cards can be seen again.',
        ],
      },
      espejismo: {
        what: 'For 2 seconds one pile shows the rival the value of the other, and the two look the same. If they call Chin, it is a wrong call and they take the piles.',
        when: 'When the rival is watching the table and ready to call. They are not told: only a quick glint on the fake card gives it away.',
        blocks: "The Gambler's Eye: it lights the piles up only when they truly match. The Waiter's Shield is no use, because it does not cover a wrong Chin call.",
        lasts: '2 seconds, or until someone calls Chin.',
        steps: [
          'The piles show 5 and 8, different.',
          'The top card of the right pile shakes and turns light blue.',
          'Now they look the same (5 and 5): a glint gives the fake card away and the rival calls CHIN.',
        ],
      },
      barajar: {
        what: "Rearranges the 4 cards in the rival's hand, so they have to look again.",
        when: 'Right when the rival is about to play a card.',
        blocks: "Nothing: the Waiter's Shield does not cover it.",
        lasts: 'Instant: the new order stays.',
        steps: [
          "The rival's hand, in its order.",
          'The cards lift and swap places.',
          'New order: they have to look again.',
        ],
      },
      escudo: {
        what: 'Cancels the next pile that a Lunge or a correct Chin call by the rival would make you take. It does not cover your own wrong call.',
        when: 'Turn it on before the rival attacks: it waits until you need it.',
        blocks: 'Nothing disarms it. It is spent only when it cancels a pile.',
        lasts: 'No clock: it lasts until it cancels a pile. It cannot be turned on twice in a row.',
        notCovers: 'The Deadbolt, the Dining Room Smoke, the Mirage or the Shuffle.',
        steps: [
          'The Waiter raises the tray in front of your hand.',
          'The piles coming your way hit the tray.',
          'They bounce off the table and the pile spots are left empty.',
        ],
      },
      ojo: {
        what: 'For 10 seconds the piles light up as soon as they truly match, so no Mirage can fool you.',
        when: 'When you suspect a Chin, or when the rival may play a Mirage on you.',
        blocks: "Nothing: no power up of the rival's disarms it.",
        lasts: '10 seconds. A gold bar shows how much is left.',
        steps: [
          'An eye opens over the piles.',
          'Different values (5 and 8): nothing lights up; the gold bar is the time left.',
          'They match (7 and 7): a gold frame surrounds them and the bar goes down.',
        ],
      },
      servicio: {
        what: 'Fills every gap in your hand at once, with cards from your deck.',
        when: 'When you have several gaps. It only shows up with manual refill; if there are no gaps or no deck left, it is not spent.',
        blocks: "Nothing: no power up of the rival's disarms it.",
        lasts: 'Instant.',
        steps: [
          'The counter bell rings: the hand has gaps.',
          'The cards from the deck fly to the gaps.',
          'Full hand, with sparkles on the new cards.',
        ],
      },
    },
  },
};

const urls = (found: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(found).map(([path, url]) => [path.split('/').pop()!.replace('.svg', ''), url as string]));

/** Storyboard strips: three 64 x 48 frames, 4 art pixels apart, in one 200 x 48 drawing. Keyed "<id>-story". */
const STORIES = urls(
  import.meta.glob('../../../assets/pixel/powerups/*-story.svg', { eager: true, query: '?url', import: 'default' }),
);

const SCENERY = urls(
  import.meta.glob('../../../assets/pixel/scenery/{bottles,props}/*.svg', { eager: true, query: '?url', import: 'default' }),
);

export const story = (id: PowerId): string => STORIES[`${id}-story`];

/** A bottle or a prop standing beside the icon on its shelf: drawing and size in art pixels. */
export interface Deco {
  src: string;
  w: number;
  h: number;
}

const deco = (name: string, w: number, h: number): Deco => ({ src: SCENERY[name], w, h });

/** The two things on the shelf of each power up, left to right, as the mockup places them. */
export const DECO: Record<PowerId, [Deco, Deco]> = {
  estocada: [deco('fernet-bronca', 20, 50), deco('vermut-palermo', 20, 50)],
  cerrojo: [deco('malbec-don-fulano', 20, 50), deco('birra-mufa', 20, 50)],
  niebla: [deco('cenicero', 28, 24), deco('vaso-fernet', 16, 28)],
  espejismo: [deco('copa-vino', 14, 20), deco('cerveza-chamuyo', 20, 50)],
  barajar: [deco('anotador', 36, 22), deco('chopp', 20, 20)],
  escudo: [deco('sifon-chispa', 28, 50), deco('cortado', 28, 24)],
  ojo: [deco('vermut-palermo', 20, 50), deco('chopp', 20, 20)],
  servicio: [deco('mani', 28, 16), deco('damajuana-vino-de-la-casa', 34, 54)],
};
