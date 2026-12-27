/**
 * Copy and art of the table story ("Lo que ves en la mesa"), parked with TableStory.svelte on the owner's request.
 * Nothing mounts it. The rest of the catalogue copy lives in src/lib/i18n.svelte.ts.
 */
import type { PowerId } from '../../../engine/types';

interface StoryCopy {
  title: string;
  key: string;
  /** Captions of the three storyboard frames, in order. */
  steps: Record<PowerId, [string, string, string]>;
}

export const STORY_COPY: Record<'es' | 'en', StoryCopy> = {
  es: {
    title: 'Lo que ves en la mesa',
    key: 'Arriba el Rival, al medio los dos Montones, abajo vos.',
    steps: {
      estocada: [
        'Tirás la Estocada: una carta de espada cruza la mesa.',
        'La espada se clava en el Montón más grande, con chispas y un corte en la carta.',
        'Las cartas del Montón vuelan al Mazo del Rival; la de arriba queda en la mesa.',
      ],
      cerrojo: [
        'Una barra de acero se desliza sobre la Mano del Rival; el reloj marca 3.',
        'Cerrada: sus cartas no se pueden tirar (X roja) y el reloj marca 2.',
        'La barra sale y el reloj llega a 0.',
      ],
      niebla: [
        'El humo entra por los bordes de la mesa.',
        'Una nube tapa la Mano del Rival; el reloj marca 3.',
        'El humo se afloja (reloj en 1) y las cartas vuelven a verse.',
      ],
      espejismo: [
        'Los Montones muestran 5 y 8, distintos.',
        'La carta de arriba del Montón derecho tiembla y se tiñe de celeste.',
        'Ahora parecen iguales (5 y 5): un destello delata la carta falsa y el Rival canta CHIN.',
      ],
      barajar: [
        'La Mano del Rival, en su orden.',
        'Las cartas se levantan y cruzan lugares.',
        'Orden nuevo: tiene que buscar otra vez.',
      ],
      escudo: [
        'El Mozo levanta la bandeja delante de tu Mano.',
        'Los Montones que iban hacia vos chocan contra la bandeja.',
        'Rebotan fuera de la mesa y los lugares de los Montones quedan vacíos.',
      ],
      ojo: [
        'Se abre un ojo sobre los Montones.',
        'Valores distintos (5 y 8): nada se ilumina; la barra dorada es el tiempo que queda.',
        'Coinciden (7 y 7): un marco dorado los rodea y la barra baja.',
      ],
      servicio: [
        'Suena la campanita del mostrador: la Mano tiene huecos.',
        'Las cartas del Mazo vuelan a los huecos.',
        'Mano completa, con destellos en las cartas nuevas.',
      ],
    },
  },
  en: {
    title: 'What you see on the table',
    key: 'The rival at the top, the two piles in the middle, you at the bottom.',
    steps: {
      estocada: [
        'You play the Lunge: a sword card crosses the table.',
        'The sword sticks into the largest pile, with sparks and a cut in the card.',
        "The cards of the pile fly to the rival's deck; the top one stays on the table.",
      ],
      cerrojo: [
        "A steel bar slides over the rival's hand; the clock shows 3.",
        'Locked: their cards cannot be played (red X) and the clock shows 2.',
        'The bar slides out and the clock reaches 0.',
      ],
      niebla: [
        'The smoke comes in from the edges of the table.',
        "A cloud covers the rival's hand; the clock shows 3.",
        'The smoke thins out (clock at 1) and the cards can be seen again.',
      ],
      espejismo: [
        'The piles show 5 and 8, different.',
        'The top card of the right pile shakes and turns light blue.',
        'Now they look the same (5 and 5): a glint gives the fake card away and the rival calls CHIN.',
      ],
      barajar: [
        "The rival's hand, in its order.",
        'The cards lift and swap places.',
        'New order: they have to look again.',
      ],
      escudo: [
        'The Waiter raises the tray in front of your hand.',
        'The piles coming your way hit the tray.',
        'They bounce off the table and the pile spots are left empty.',
      ],
      ojo: [
        'An eye opens over the piles.',
        'Different values (5 and 8): nothing lights up; the gold bar is the time left.',
        'They match (7 and 7): a gold frame surrounds them and the bar goes down.',
      ],
      servicio: [
        'The counter bell rings: the hand has gaps.',
        'The cards from the deck fly to the gaps.',
        'Full hand, with sparkles on the new cards.',
      ],
    },
  },
};

/** Storyboard strips: three 64 x 48 frames, 4 art pixels apart, in one 200 x 48 drawing. Keyed by power up id. */
const STORIES = Object.fromEntries(
  Object.entries(
    import.meta.glob('../../../assets/pixel/powerups/*-story.svg', { eager: true, query: '?url', import: 'default' }),
  ).map(([path, url]) => [path.split('/').pop()!.replace('-story.svg', ''), url as string]),
);

export const story = (id: PowerId): string => STORIES[id];
