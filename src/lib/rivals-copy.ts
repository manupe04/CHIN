import type { RivalId } from '../bot/rivals';

export interface RivalText {
  /** How the Rival is called in a short title ("Beba dice"). Names are not translated. */
  short: string;
  /** How they play, on the card of the Rivales. */
  blurb: string;
  /** What they say before the Partida. `you` is the person. */
  intro: (you: string) => string;
  /** What they say when the person won, and when the person lost. */
  won: (you: string) => string;
  lost: (you: string) => string;
}

export const rivalsEs: Record<RivalId, RivalText> = {
  valentin: {
    short: 'Cami',
    blurb: 'Está aprendiendo: duda antes de tirar y casi nunca ve un Chin a tiempo.',
    intro: () => 'Mi abuela me enseñó ayer. ¿El caballo vale once, no?',
    won: (you) => `Bueno, ${you}, pero yo empecé ayer. Vos hace rato que venís.`,
    lost: () => '¿Gané? ¡Gané! Esperá que le mando un audio a mi abuela.',
  },
  roxy: {
    short: 'Beba',
    blurb: 'Habla sin parar y canta Chin antes de mirar bien la mesa.',
    intro: () => 'Sentate, que mientras te cuento lo de mi cuñada vamos jugando.',
    won: (you) => `¡Ay, qué manos tenés, ${you}! Dame la revancha, que así no me quedo.`,
    lost: (you) => `Casi, ${you}, casi. Una más y se arma el empate.`,
  },
  alistair: {
    short: 'Don Rufino',
    blurb: 'Tiene la mesa del fondo desde que abrió el bodegón. Casi nunca se le escapa un Chin.',
    intro: (you) => `Esta silla la gasté yo, ${you}. Si me ganás, te la presto.`,
    won: () => 'Treinta años en esta mesa. Mozo, sírvale algo, que pago yo.',
    lost: (you) => `Volvé mañana, ${you}. Yo voy a estar acá.`,
  },
  nelida: {
    short: 'Nélida',
    blurb: 'Lleva la cuenta de cada carta que salió y elige la que le abre otra jugada.',
    intro: () => 'Cincuenta cartas. Ya sé cuáles me tocaron; las tuyas las voy sacando.',
    won: () => 'Me falló una cuenta. Una sola. Ya sé cuál.',
    lost: (you) => `Te quedaste esperando el siete, ${you}. Habían salido los cuatro.`,
  },
  aurelio: {
    short: 'Aurelio',
    blurb: 'No dice nada. Tapa el montón que te servía y guarda los power ups para el final.',
    intro: () => '…',
    won: () => 'Bien jugado.',
    lost: () => 'Hace frío para apurarse.',
  },
  pocho: {
    short: 'Pocho',
    blurb: 'Gasta todos los power ups apenas se sienta. Después juega con lo que queda.',
    intro: () => 'Yo todo lo que tengo lo gasto. Con las cartas hago lo mismo.',
    won: (you) => `Me quedé seco, ${you}. Igual que a fin de mes.`,
    lost: () => '¡Mozo, una vuelta para todos! Mañana vemos cómo la pago.',
  },
  walter: {
    short: 'Walter',
    blurb: 'Junta cartas iguales como junta tornillos: apila todo lo que puede.',
    intro: () => 'No tires nada, que todo sirve. Yo tengo un galpón lleno.',
    won: () => 'Y pensar que me guardaba un par de sietes para el final.',
    lost: (you) => `¿Viste, ${you}? El que guarda, tiene.`,
  },
  chola: {
    short: 'Chola',
    blurb: 'Busca dejar los dos montones iguales. Cuando lo logra, ya está cantando.',
    intro: () => 'Desde la cocina veo si te falta sal. Imaginate las cartas.',
    won: (you) => `Me distraje con el horno, ${you}. No lo cuentes.`,
    lost: () => 'Lo canté antes de que levantaras la vista.',
  },
  tito: {
    short: 'Tito',
    blurb: 'Guarda los power ups hasta el final, y si va perdiendo le tiemblan las manos.',
    intro: () => 'Jugamos por nada, ¿no? Mejor. Por nada juego tranquilo.',
    won: () => 'Y me fui con los power ups sin usar. Son para otra ocasión.',
    lost: (you) => `Gastaste de más, ${you}. Yo no gasté ni saliva.`,
  },
  nelly: {
    short: 'Nelly',
    blurb: 'Precisa como los relojes que arregla: apila, empareja y canta.',
    intro: () => 'Tenés tres minutos. No es una amenaza, es lo que tardo.',
    won: (you) => `Me atrasaste, ${you}. Eso no pasa seguido.`,
    lost: () => 'En hora. Como siempre.',
  },
};

export const rivalsEn: Record<RivalId, RivalText> = {
  valentin: {
    short: 'Cami',
    blurb: 'Still learning: she hesitates before playing and almost never sees a Chin in time.',
    intro: () => 'My grandma taught me yesterday. The horse is worth eleven, right?',
    won: (you) => `Fine, ${you}, but I started yesterday. You have been at this for a while.`,
    lost: () => 'I won? I won! Hold on, I have to send my grandma a voice note.',
  },
  roxy: {
    short: 'Beba',
    blurb: 'She never stops talking, and calls Chin before taking a good look at the table.',
    intro: () => 'Sit down. We can play while I tell you about my sister-in-law.',
    won: (you) => `Oh, what hands you have, ${you}! Give me a rematch, I am not leaving it like this.`,
    lost: (you) => `Close, ${you}, close. One more and we are even.`,
  },
  alistair: {
    short: 'Don Rufino',
    blurb: 'He has had the table at the back since the bodegón opened. A Chin almost never gets past him.',
    intro: (you) => `I wore this chair out myself, ${you}. Beat me and you can borrow it.`,
    won: () => 'Thirty years at this table. Mozo, pour them something, it is on me.',
    lost: (you) => `Come back tomorrow, ${you}. I will be here.`,
  },
  nelida: {
    short: 'Nélida',
    blurb: 'She counts every card that comes out and picks the one that opens her next play.',
    intro: () => 'Fifty cards. I know which ones I got; I am working out yours.',
    won: () => 'I got one count wrong. Just one. I know which.',
    lost: (you) => `You kept waiting for a seven, ${you}. All four were gone.`,
  },
  aurelio: {
    short: 'Aurelio',
    blurb: 'He says nothing. He covers the pile you needed and saves his power ups for the end.',
    intro: () => '…',
    won: () => 'Well played.',
    lost: () => 'It is too cold to hurry.',
  },
  pocho: {
    short: 'Pocho',
    blurb: 'He spends every power up as soon as he sits down, then plays with what is left.',
    intro: () => 'Whatever I have, I spend. Cards are no different.',
    won: (you) => `I am cleaned out, ${you}. Same as every end of the month.`,
    lost: () => 'Mozo, a round for everyone! I will work out how to pay tomorrow.',
  },
  walter: {
    short: 'Walter',
    blurb: 'He collects matching cards the way he collects screws: he stacks all he can.',
    intro: () => 'Never throw anything away. I have a shed full of useful things.',
    won: () => 'And I was saving a pair of sevens for the end.',
    lost: (you) => `See, ${you}? Keep things and you will have them.`,
  },
  chola: {
    short: 'Chola',
    blurb: 'She tries to leave both piles alike. By the time they are, she is already calling.',
    intro: () => 'From the kitchen I can tell if you need salt. Imagine the cards.',
    won: (you) => `I was minding the oven, ${you}. Do not tell anyone.`,
    lost: () => 'I called it before you looked up.',
  },
  tito: {
    short: 'Tito',
    blurb: 'He saves his power ups until the end, and his hands shake when he is losing.',
    intro: () => 'We are playing for nothing, right? Good. I play better for nothing.',
    won: () => 'And I still have my power ups. They will do for another time.',
    lost: (you) => `You overspent, ${you}. I did not even spend my breath.`,
  },
  nelly: {
    short: 'Nelly',
    blurb: 'As precise as the watches she mends: she stacks, matches and calls.',
    intro: () => 'You have three minutes. It is not a threat, it is how long I take.',
    won: (you) => `You set me back, ${you}. That does not happen often.`,
    lost: () => 'On time. As always.',
  },
};
