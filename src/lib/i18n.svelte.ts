import type { PowerId } from '../engine/types';

const es = {
  play: 'Jugar',
  powerUps: 'Power ups',
  searchPower: 'Buscar power up',
  allKinds: 'Todos',
  kindLabel: 'Tipo de power up',
  kinds: { ataque: 'Ataque', defensa: 'Defensa', ventaja: 'Ventaja' },
  kindHelp: { ataque: 'Perjudica al rival', defensa: 'Te protege', ventaja: 'Te ayuda a vos' },
  noPowers: 'Ningún power up coincide. Probá con otra palabra o con otro tipo.',
  toList: 'Ver la lista',
  options: 'Opciones',
  settings: 'Ajustes',
  rules: 'Reglas',
  back: 'Volver',
  rivals: 'Rivales',
  challenge: 'Desafiar',
  record: (w: number, l: number) => `${w} V / ${l} D`,
  prep: 'Preparación',
  vs: 'contra',
  yourName: 'Tu nombre',
  guest: 'Huésped',
  optPowerUps: 'Power ups',
  on: 'Sí',
  off: 'No',
  classic: 'Partida clásica, sin power ups',
  refill: 'Reposición',
  auto: 'Automática',
  manual: 'Manual',
  refillAuto: 'La carta se repone sola al jugar.',
  refillManual: 'Tocá tu mazo para reponer, una carta por toque.',
  decks: 'Barajas',
  decksHint: (n: number) => `${n} cartas en total, ${n / 2} por jugador.`,
  yourPowers: 'Tus power ups de esta partida',
  start: 'Empezar',
  pause: 'Pausa',
  resume: 'Reanudar',
  quit: 'Salir',
  quitConfirm: '¿Seguro que querés salir de la partida?',
  yes: 'Sí',
  no: 'No',
  chinCalled: (n: string) => `${n} cantó ¡Chin!`,
  chinWrong: (n: string) => `${n} cantó mal`,
  takesPiles: (n: string) => `${n} se lleva los montones`,
  shieldSaved: (n: string) => `El escudo salva a ${n}: los montones salen del juego`,
  recovers: (n: string, p: string) => `${n} recupera ${p}`,
  recoversOne: (n: string) => `${n} recupera un power up`,
  stall: 'Bloqueo',
  stallHint: 'Nadie puede jugar: carta nueva en',
  used: (n: string, p: string) => `${n} usó ${p}`,
  blocked: 'El escudo lo anuló',
  locked: 'Cerrojo',
  victory: '¡Victoria!',
  defeat: 'Derrota',
  time: 'Tiempo de partida',
  cardsPlayed: 'Cartas utilizadas',
  chins: 'Chines',
  powersUsed: 'Power ups usados',
  rematch: 'Revancha',
  home: 'Inicio',
  volume: 'Sonido',
  language: 'Idioma',
  resetHistory: 'Borrar historial',
  resetDone: 'Historial borrado',
  loading: 'Cargando...',
  keys: '1-4 carta · ← → montón · Espacio Chin · Q W E power ups',
  keysManual: ' · R reponer',
  needs: 'pide',
  space: 'Espacio',
  joker: 'Comodín',
  rulesBody: [
    ['Objetivo', ['Quedarte sin cartas antes que tu rival.']],
    [
      'Preparación',
      [
        'Dos jugadores, sin turnos: gana el más rápido.',
        'Se reparten 50 cartas: la baraja española del 1 al 12 más 2 comodines, la mitad para cada uno.',
        'Cada jugador tiene 4 cartas a la vista y un mazo propio boca abajo.',
        'Para una partida más larga se puede jugar con 2 o 3 barajas: 100 o 150 cartas.',
      ],
    ],
    [
      'Cómo se juega',
      [
        'Se tira sobre cualquiera de los 2 montones del centro.',
        'Solo va una carta de valor inmediato mayor o menor: sobre un 7 va un 6 o un 8.',
        'Regla circular: el 1 se conecta con el 12.',
        'Al tirar una carta, la reponés desde tu mazo (sola o tocando el mazo, según el modo).',
        'Si tenés dos cartas del mismo valor en la mano podés apilarlas: arrastrá una sobre la otra (o elegí una y después la otra) y el lugar libre se repone con otra carta del mazo. Los comodines no se apilan.',
        'Si nadie puede jugar hay bloqueo: tras una cuenta de 3, ambos voltean una carta nueva al centro.',
      ],
    ],
    [
      'Comodín',
      [
        'Va sobre cualquier carta numerada y salta un valor: sobre un 8, después pide un 6 o un 10.',
        'No se puede tirar sobre otro comodín.',
        'Un montón con un comodín arriba nunca cuenta para cantar Chin.',
      ],
    ],
    [
      '¡Chin!',
      [
        'Cuando los dos montones muestran el mismo valor, cantá ¡Chin! El primero en cantar gana y el rival se lleva los dos montones a su mazo.',
        'Solo vale si entre los dos montones hay al menos 4 cartas: con las dos cartas recién volteadas todavía no se canta.',
        'Si cantás cuando no coinciden o todavía no vale, es Chin mal cantado y los montones te los llevás vos.',
      ],
    ],
    [
      'Power ups',
      [
        'Si están activados, cada jugador recibe 3 al azar por partida y cada uno se gasta al usarlo.',
        'Cantar bien un Chin te devuelve, al azar, uno de los que ya gastaste.',
        'Los que engañan, como el Espejismo, no se anuncian cuando los usa el rival: hay que pescarlos mirando la mesa.',
      ],
    ],
  ] as [string, string[]][],
};

type Dict = typeof es;

const en: Dict = {
  play: 'Play',
  powerUps: 'Power ups',
  searchPower: 'Search power ups',
  allKinds: 'All',
  kindLabel: 'Power up type',
  kinds: { ataque: 'Attack', defensa: 'Defence', ventaja: 'Boost' },
  kindHelp: { ataque: 'Hurts the rival', defensa: 'Protects you', ventaja: 'Helps you' },
  noPowers: 'No power up matches. Try another word or another type.',
  toList: 'See the list',
  options: 'Options',
  settings: 'Settings',
  rules: 'Rules',
  back: 'Back',
  rivals: 'Rivals',
  challenge: 'Challenge',
  record: (w, l) => `${w} W / ${l} L`,
  prep: 'Get ready',
  vs: 'versus',
  yourName: 'Your name',
  guest: 'Guest',
  optPowerUps: 'Power ups',
  on: 'On',
  off: 'Off',
  classic: 'Classic match, no power ups',
  refill: 'Refill',
  auto: 'Automatic',
  manual: 'Manual',
  refillAuto: 'Your hand refills by itself when you play.',
  refillManual: 'Tap your deck to refill, one card per tap.',
  decks: 'Decks',
  decksHint: (n) => `${n} cards in total, ${n / 2} per player.`,
  yourPowers: 'Your power ups for this match',
  start: 'Start',
  pause: 'Paused',
  resume: 'Resume',
  quit: 'Quit',
  quitConfirm: 'Are you sure you want to quit the match?',
  yes: 'Yes',
  no: 'No',
  chinCalled: (n) => `${n} called Chin!`,
  chinWrong: (n) => `${n} called it wrong`,
  takesPiles: (n) => `${n} takes the piles`,
  shieldSaved: (n) => `The shield saves ${n}: the piles leave the game`,
  recovers: (n, p) => `${n} gets ${p} back`,
  recoversOne: (n) => `${n} gets a power up back`,
  stall: 'Deadlock',
  stallHint: 'Nobody can play: new card in',
  used: (n, p) => `${n} used ${p}`,
  blocked: 'The shield blocked it',
  locked: 'Locked',
  victory: 'Victory!',
  defeat: 'Defeat',
  time: 'Match time',
  cardsPlayed: 'Cards played',
  chins: 'Chins',
  powersUsed: 'Power ups used',
  rematch: 'Rematch',
  home: 'Home',
  volume: 'Sound',
  language: 'Language',
  resetHistory: 'Clear history',
  resetDone: 'History cleared',
  loading: 'Loading...',
  keys: '1-4 card · ← → pile · Space Chin · Q W E power ups',
  keysManual: ' · R refill',
  needs: 'needs',
  space: 'Space',
  joker: 'Joker',
  rulesBody: [
    ['Goal', ['Run out of cards before your rival does.']],
    [
      'Setup',
      [
        'Two players, no turns: the fastest one wins.',
        '50 cards are dealt: the Spanish deck from 1 to 12 plus 2 jokers, half for each player.',
        'Each player has 4 face-up cards and their own face-down deck.',
        'For a longer match you can play with 2 or 3 decks: 100 or 150 cards.',
      ],
    ],
    [
      'How to play',
      [
        'Play onto either of the 2 piles in the centre.',
        'Only a card one higher or one lower fits: on a 7 you can play a 6 or an 8.',
        'Circular rule: the 1 connects with the 12.',
        'After playing a card you refill from your deck (by itself or by tapping the deck, depending on the mode).',
        'If you hold two cards of the same value you can stack them: drag one onto the other (or pick one and then the other) and the free spot refills with another card from your deck. Jokers do not stack.',
        'If nobody can play it is a deadlock: after a count of 3, both players flip a new card to the centre.',
      ],
    ],
    [
      'Joker',
      [
        'It goes on any numbered card and skips one value: on an 8, the next card must be a 6 or a 10.',
        'It cannot be played on another joker.',
        'A pile with a joker on top never counts for calling Chin.',
      ],
    ],
    [
      'Chin!',
      [
        'When both piles show the same value, call Chin! The first to call wins and the rival takes both piles into their deck.',
        'It only counts when the two piles hold at least 4 cards between them: you cannot call on the two freshly flipped cards.',
        'If you call when they do not match or it does not count yet, it is a wrong call and you take the piles yourself.',
      ],
    ],
    ['Power ups', [
        'When enabled, each player gets 3 at random per match and each one is spent when used.',
        'A correct Chin call gives you back, at random, one of those you already spent.',
        'Deceptive ones, like the Mirage, are not announced when the rival uses them: you have to catch them by watching the table.',
      ]],
  ],
};

interface PowerText {
  name: string;
  short: string;
  long: string;
}

const powersEs: Record<PowerId, PowerText> = {
  estocada: {
    name: 'Estocada',
    short: 'El rival recibe un montón central',
    long: 'Un golpe rápido y traicionero, heredado de los trucos de los antiguos orilleros. Clavás la carta y el rival absorbe el montón más grande del centro, salvo la carta de arriba. Ideal para romper un juego parejo.',
  },
  escudo: {
    name: 'Escudo del Conserje',
    short: 'Anula el próximo montón que recibas',
    long: 'El conserje siempre cuida a sus huéspedes. Queda activo hasta que te toque recibir cartas por una Estocada o por un Chin que te ganaron, y las anula. No te cubre de tu propio Chin mal cantado.',
  },
  ojo: {
    name: 'Ojo del Croupier',
    short: 'Revela cuándo los montones coinciden',
    long: 'Nada se le escapa al croupier. Durante 10 segundos los montones se iluminan apenas coinciden de verdad, así que ningún Espejismo te engaña.',
  },
  cerrojo: {
    name: 'Cerrojo',
    short: 'El rival no puede colocar cartas (3s)',
    long: 'Una vuelta de llave y la mesa queda cerrada. Durante 3 segundos el rival no puede tirar cartas, aunque sí cantar Chin y reponer.',
  },
  servicio: {
    name: 'Servicio Express',
    short: 'Repone tus 4 cartas al instante',
    long: 'Una campanada y la mano llega servida. Llena todos los huecos de tu mano de una sola vez. Solo aparece en partidas con reposición manual.',
  },
  niebla: {
    name: 'Niebla del Lobby',
    short: 'Oculta las 4 cartas del rival (3s)',
    long: 'Una bruma espesa baja sobre la mesa. Durante 3 segundos el rival ve su propia mano boca abajo y solo puede tirar a ciegas.',
  },
  espejismo: {
    name: 'Espejismo',
    short: 'Finge una coincidencia y tienta al rival a un Chin',
    long: 'Durante 2 segundos el rival ve en un montón el valor del otro. Si canta, es Chin mal cantado y se lleva los montones. Nadie le avisa que lo usaste: solo un destello rápido sobre la carta falsa la delata.',
  },
  barajar: {
    name: 'Barajar',
    short: 'Mezcla el orden de las 4 cartas del rival',
    long: 'Un pase de manos y nada está donde estaba. Cambia de lugar las cartas de la mano del rival, para que busque de nuevo.',
  },
};

const powersEn: Record<PowerId, PowerText> = {
  estocada: {
    name: 'Lunge',
    short: 'The rival receives a centre pile',
    long: 'A quick, treacherous strike inherited from the old riverside duellists. Your rival absorbs the largest centre pile, except for its top card. Ideal for breaking an even match.',
  },
  escudo: {
    name: "Concierge's Shield",
    short: 'Cancels the next pile you would receive',
    long: 'The concierge always looks after the guests. It stays active until you would receive cards from a Lunge or from a Chin you lost, and cancels them. It does not cover your own wrong call.',
  },
  ojo: {
    name: "Croupier's Eye",
    short: 'Reveals when the piles match',
    long: 'Nothing gets past the croupier. For 10 seconds the piles light up as soon as they truly match, so no Mirage can fool you.',
  },
  cerrojo: {
    name: 'Deadbolt',
    short: 'The rival cannot play cards (3s)',
    long: 'One turn of the key and the table is locked. For 3 seconds the rival cannot play cards, although they can still call Chin and refill.',
  },
  servicio: {
    name: 'Express Service',
    short: 'Refills your 4 cards instantly',
    long: 'One ring of the bell and your hand arrives served. It fills every gap in your hand at once. It only shows up in matches with manual refill.',
  },
  niebla: {
    name: 'Lobby Fog',
    short: "Hides the rival's 4 cards (3s)",
    long: 'A thick mist settles over the table. For 3 seconds the rival sees their own hand face down and can only play blind.',
  },
  espejismo: {
    name: 'Mirage',
    short: 'Fakes a match and tempts the rival into calling Chin',
    long: 'For 2 seconds the rival sees one pile showing the value of the other. If they call, it is a wrong call and they take the piles. Nobody tells them you used it: only a quick glint on the fake card gives it away.',
  },
  barajar: {
    name: 'Shuffle',
    short: "Mixes the order of the rival's 4 cards",
    long: "A sleight of hand and nothing is where it was. It rearranges the cards in the rival's hand so they have to look again.",
  },
};

export const i18n = new (class {
  lang = $state<'es' | 'en'>('es');
  get t(): Dict {
    return this.lang === 'es' ? es : en;
  }
  power(id: PowerId): PowerText {
    return (this.lang === 'es' ? powersEs : powersEn)[id];
  }
})();
