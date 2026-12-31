import type { RivalId } from '../bot/rivals';
import * as cuyo from './rivals/cuyo';
import * as litoral from './rivals/litoral';
import * as malvinas from './rivals/malvinas';
import * as noroeste from './rivals/noroeste';
import * as pampaCentro from './rivals/pampa-centro';
import * as patagonia from './rivals/patagonia';

export interface RivalText {
  /** How the Rival is called in a short title ("Beba dice"). Names are not translated. */
  short: string;
  /** How they play, on the card of the Rivales and in the profile. Like `story` and `weak`, it has no colon: there it follows one. */
  blurb: string;
  /** Trade, age and place, in one line of the profile. */
  from: string;
  /** Who they are, for the profile: two sentences at most. */
  story: string;
  /** How to beat them, in one sentence. It has to be true to how the Bot plays with their level and Estilo. */
  weak: string;
  /** What a Campeón is called when the usual word does not suit them ("Campeona"). */
  champion?: string;
  /** What they say before the Partida. `you` is the person. */
  intro: (you: string) => string;
  /** What they say when the person won, and when the person lost. */
  won: (you: string) => string;
  lost: (you: string) => string;
}

export const rivalsEs: Record<RivalId, RivalText> = {
  valentin: {
    short: 'Cami',
    blurb: 'Está aprendiendo; duda antes de tirar y casi nunca ve un Chin a tiempo.',
    from: 'Estudiante, 19 años, de Caballito',
    story: 'Su abuela le enseñó las reglas en la mesa de la cocina. Al día siguiente ya estaba en el bodegón, con las reglas anotadas en la mano.',
    weak: 'Usale un Espejismo; casi siempre lo canta como si fuera un Chin.',
    intro: () => 'Mi abuela me enseñó ayer. ¿El caballo vale once, no?',
    won: (you) => `Bueno, ${you}, pero yo empecé ayer. Vos hace rato que venís.`,
    lost: () => '¿Gané? ¡Gané! Esperá que le mando un audio a mi abuela.',
  },
  roxy: {
    short: 'Beba',
    blurb: 'Habla sin parar y canta Chin antes de mirar bien la mesa.',
    from: 'Peluquera, 47 años, de Mataderos',
    story: 'En la peluquería se entera de todo y en el bodegón lo cuenta. La cuñada todavía no sabe que es famosa.',
    weak: 'Con números seguidos en los Montones, a veces canta Chin igual y se los lleva.',
    intro: () => 'Sentate, que mientras te cuento lo de mi cuñada vamos jugando.',
    won: (you) => `¡Ay, qué manos tenés, ${you}! Dame la revancha, que así no me quedo.`,
    lost: (you) => `Casi, ${you}, casi. Una más y se arma el empate.`,
  },
  alistair: {
    short: 'Don Rufino',
    blurb: 'Tiene la mesa del fondo desde que abrió el bodegón. Casi nunca se le escapa un Chin.',
    from: 'Colectivero jubilado, 74 años, de Boedo',
    story: 'Manejó el mismo colectivo hasta jubilarse y siempre terminaba el recorrido acá. La silla del fondo ya tiene su forma.',
    weak: 'Tira la primera carta que entra, sin pensar en la que sigue.',
    intro: (you) => `Esta silla la gasté yo, ${you}. Si me ganás, te la presto.`,
    won: () => 'Treinta años en esta mesa. Mozo, sírvale algo, que pago yo.',
    lost: (you) => `Volvé mañana, ${you}. Yo voy a estar acá.`,
  },
  nelida: {
    short: 'Nélida',
    blurb: 'Lleva la cuenta de cada carta que salió y elige la que le abre otra jugada.',
    from: 'Profesora de matemática, 52 años, de San Salvador de Jujuy',
    story: 'Corrige pruebas entre Partida y Partida, con lapicera roja. A sus alumnos les enseña a sumar con la baraja.',
    weak: 'Hace cuentas con su Mano y no con la tuya; no te tapa un Montón a propósito.',
    champion: 'Campeona',
    intro: () => 'Cincuenta cartas. Ya sé cuáles me tocaron; las tuyas las voy sacando.',
    won: () => 'Me falló una cuenta. Una sola. Ya sé cuál.',
    lost: (you) => `Te quedaste esperando el siete, ${you}. Habían salido los cuatro.`,
  },
  aurelio: {
    short: 'Aurelio',
    blurb: 'No dice nada. Tapa el montón que te servía y guarda los power ups para el final.',
    from: 'Puestero, 66 años, de Esquel',
    story: 'Pasa los inviernos en el campo, con las ovejas y una baraja gastada. Aprendió a jugar contra sí mismo, y perdía.',
    weak: 'No usa ningún power up hasta que a alguno le quedan 15 cartas; aprovechá antes.',
    intro: () => '…',
    won: () => 'Bien jugado.',
    lost: () => 'Hace frío para apurarse.',
  },
  pocho: {
    short: 'Pocho',
    blurb: 'Gasta todos los power ups apenas se sienta. Después juega con lo que queda.',
    from: 'Vendedor de autos usados, 35 años, de Liniers',
    story: 'Cobra el primero y el cinco ya está pidiendo fiado. El Mozo le tiene una libreta aparte.',
    weak: 'Aguantá el principio; gasta los power ups enseguida y después casi no le quedan.',
    intro: () => 'Yo todo lo que tengo lo gasto. Con las cartas hago lo mismo.',
    won: (you) => `Me quedé seco, ${you}. Igual que a fin de mes.`,
    lost: () => '¡Mozo, una vuelta para todos! Mañana vemos cómo la pago.',
  },
  walter: {
    short: 'Walter',
    blurb: 'Junta cartas iguales como junta tornillos, y apila todo lo que puede.',
    from: 'Mecánico, 49 años, de Pompeya',
    story: 'Tiene un galpón lleno de repuestos de autos que ya no existen. Una vez le sirvió uno, y desde ese día no tira nada.',
    weak: 'Mientras apila no tira; cuando tenga dos cartas iguales, apurate vos.',
    intro: () => 'No tires nada, que todo sirve. Yo tengo un galpón lleno.',
    won: () => 'Y pensar que me guardaba un par de sietes para el final.',
    lost: (you) => `¿Viste, ${you}? El que guarda, tiene.`,
  },
  chola: {
    short: 'Chola',
    blurb: 'Busca dejar los dos montones iguales. Cuando lo logra, ya está cantando.',
    from: 'Cocinera, 55 años, de La Boca',
    story: 'Cocina en el bodegón y juega cuando el horno la deja. Reconoce a los clientes por cómo piden la milanesa.',
    weak: 'Mirale la Mano; si tiene la carta que iguala los Montones la va a tirar, así que cantá primero.',
    intro: () => 'Desde la cocina veo si te falta sal. Imaginate las cartas.',
    won: (you) => `Me distraje con el horno, ${you}. No lo cuentes.`,
    lost: () => 'Lo canté antes de que levantaras la vista.',
  },
  tito: {
    short: 'Tito',
    blurb: 'Guarda los power ups hasta el final, y si va perdiendo le tiemblan las manos.',
    from: 'Kiosquero, 58 años, de Villa Crespo',
    story: 'Atiende el mismo kiosco hace veinte años y todavía anota los fiados en un cuaderno. Viene al bodegón porque jugar no cuesta nada.',
    weak: 'Sacale ventaja temprano; cuando va perdiendo se pone lento y se le escapan más Chines.',
    intro: () => 'Jugamos por nada, ¿no? Mejor. Por nada juego tranquilo.',
    won: () => 'Y me fui con los power ups sin usar. Son para otra ocasión.',
    lost: (you) => `Gastaste de más, ${you}. Yo no gasté ni saliva.`,
  },
  nelly: {
    short: 'Nelly',
    blurb: 'Es precisa como los relojes que arregla; apila, empareja y canta.',
    from: 'Relojera, 68 años, de San Telmo',
    story: 'Arregla relojes en un local donde ninguno marca la misma hora. El de ella atrasa cinco minutos y no piensa tocarlo.',
    weak: 'Primero apila y después caza; puede tener un Chin en la Mano y dejarlo para más tarde.',
    intro: () => 'Tenés tres minutos. No es una amenaza, es lo que tardo.',
    won: (you) => `Me atrasaste, ${you}. Eso no pasa seguido.`,
    lost: () => 'En hora. Como siempre.',
  },
  ...pampaCentro.es,
  ...litoral.es,
  ...cuyo.es,
  ...noroeste.es,
  ...patagonia.es,
  ...malvinas.es,
};

export const rivalsEn: Record<RivalId, RivalText> = {
  valentin: {
    short: 'Cami',
    blurb: 'Still learning; she hesitates before playing and almost never sees a Chin in time.',
    from: 'Student, 19, from Caballito',
    story: 'Her grandma taught her the rules at the kitchen table. The next day she was at the bodegón, with the rules written on her hand.',
    weak: 'Use a Mirage on her; she almost always calls it as if it were a Chin.',
    intro: () => 'My grandma taught me yesterday. The horse is worth eleven, right?',
    won: (you) => `Fine, ${you}, but I started yesterday. You have been at this for a while.`,
    lost: () => 'I won? I won! Hold on, I have to send my grandma a voice note.',
  },
  roxy: {
    short: 'Beba',
    blurb: 'She never stops talking, and calls Chin before taking a good look at the table.',
    from: 'Hairdresser, 47, from Mataderos',
    story: 'She hears everything at the salon and tells it at the bodegón. Her sister-in-law has no idea she is famous.',
    weak: 'With consecutive numbers on the piles, she sometimes calls Chin anyway and has to take them.',
    intro: () => 'Sit down. We can play while I tell you about my sister-in-law.',
    won: (you) => `Oh, what hands you have, ${you}! Give me a rematch, I am not leaving it like this.`,
    lost: (you) => `Close, ${you}, close. One more and we are even.`,
  },
  alistair: {
    short: 'Don Rufino',
    blurb: 'He has had the table at the back since the bodegón opened. A Chin almost never gets past him.',
    from: 'Retired bus driver, 74, from Boedo',
    story: 'He drove the same bus until he retired, and always ended the day here. The chair at the back has taken his shape.',
    weak: 'He plays any card that fits, without thinking about the next one.',
    intro: (you) => `I wore this chair out myself, ${you}. Beat me and you can borrow it.`,
    won: () => 'Thirty years at this table. Mozo, pour them something, it is on me.',
    lost: (you) => `Come back tomorrow, ${you}. I will be here.`,
  },
  nelida: {
    short: 'Nélida',
    blurb: 'She counts every card that comes out and picks the one that opens her next play.',
    from: 'Maths teacher, 52, from San Salvador de Jujuy',
    story: 'She marks tests between matches, with a red pen. She teaches her students to add with a deck of cards.',
    weak: 'She works out her own hand and not yours; she never covers a pile on purpose.',
    intro: () => 'Fifty cards. I know which ones I got; I am working out yours.',
    won: () => 'I got one count wrong. Just one. I know which.',
    lost: (you) => `You kept waiting for a seven, ${you}. All four were gone.`,
  },
  aurelio: {
    short: 'Aurelio',
    blurb: 'He says nothing. He covers the pile you needed and saves his power ups for the end.',
    from: 'Shepherd, 66, from Esquel',
    story: 'He spends the winters out in the country, with his sheep and a worn deck. He learned by playing against himself, and he lost.',
    weak: 'He uses no power ups until one of you is down to 15 cards; make the most of it before then.',
    intro: () => '…',
    won: () => 'Well played.',
    lost: () => 'It is too cold to hurry.',
  },
  pocho: {
    short: 'Pocho',
    blurb: 'He spends every power up as soon as he sits down, then plays with what is left.',
    from: 'Used car salesman, 35, from Liniers',
    story: 'He gets paid on the first and by the fifth he is asking for credit. The Mozo keeps a separate notebook for him.',
    weak: 'Hold on at the start; he spends his power ups right away and has hardly any left after that.',
    intro: () => 'Whatever I have, I spend. Cards are no different.',
    won: (you) => `I am cleaned out, ${you}. Same as every end of the month.`,
    lost: () => 'Mozo, a round for everyone! I will work out how to pay tomorrow.',
  },
  walter: {
    short: 'Walter',
    blurb: 'He collects matching cards the way he collects screws, and stacks all he can.',
    from: 'Mechanic, 49, from Pompeya',
    story: 'He has a shed full of parts for cars that no longer exist. He needed one once, and has thrown nothing away since.',
    weak: 'While he stacks he is not playing; when he has two matching cards, speed up.',
    intro: () => 'Never throw anything away. I have a shed full of useful things.',
    won: () => 'And I was saving a pair of sevens for the end.',
    lost: (you) => `See, ${you}? Keep things and you will have them.`,
  },
  chola: {
    short: 'Chola',
    blurb: 'She tries to leave both piles alike. By the time they are, she is already calling.',
    from: 'Cook, 55, from La Boca',
    story: 'She cooks at the bodegón and plays when the oven lets her. She knows the regulars by how they order their milanesa.',
    weak: 'Watch her hand; if she has the card that makes both piles match she will play it, so call first.',
    intro: () => 'From the kitchen I can tell if you need salt. Imagine the cards.',
    won: (you) => `I was minding the oven, ${you}. Do not tell anyone.`,
    lost: () => 'I called it before you looked up.',
  },
  tito: {
    short: 'Tito',
    blurb: 'He saves his power ups until the end, and his hands shake when he is losing.',
    from: 'Kiosk owner, 58, from Villa Crespo',
    story: 'He has run the same kiosk for twenty years and still writes down what people owe him in a notebook. He comes to the bodegón because playing is free.',
    weak: 'Get ahead early; when he is losing he slows down and misses more Chins.',
    intro: () => 'We are playing for nothing, right? Good. I play better for nothing.',
    won: () => 'And I still have my power ups. They will do for another time.',
    lost: (you) => `You overspent, ${you}. I did not even spend my breath.`,
  },
  nelly: {
    short: 'Nelly',
    blurb: 'She is as precise as the watches she mends; she stacks, matches and calls.',
    from: 'Watchmaker, 68, from San Telmo',
    story: 'She mends watches in a shop where no two show the same time. Hers runs five minutes late and she will not touch it.',
    weak: 'She stacks first and hunts later; she can have a Chin in her hand and leave it for afterwards.',
    intro: () => 'You have three minutes. It is not a threat, it is how long I take.',
    won: (you) => `You set me back, ${you}. That does not happen often.`,
    lost: () => 'On time. As always.',
  },
  ...pampaCentro.en,
  ...litoral.en,
  ...cuyo.en,
  ...noroeste.en,
  ...patagonia.en,
  ...malvinas.en,
};
