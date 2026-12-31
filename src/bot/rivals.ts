import type { Portrait } from '../avatar/avatar';

export type RivalId =
  // The first three keep the ids of the first version: saved Historiales use them.
  | 'valentin'
  | 'roxy'
  | 'alistair'
  | 'nelida'
  | 'aurelio'
  | 'pocho'
  | 'walter'
  | 'chola'
  | 'tito'
  | 'nelly'
  // Pampa Centro
  | 'maxi' | 'delia' | 'nahuel' | 'mirta' | 'jorge' | 'elsa' | 'ruben' | 'irma'
  // Litoral
  | 'lucas' | 'teresa' | 'ramon' | 'norma' | 'hugo' | 'graciela' | 'oscar' | 'eusebio'
  // Cuyo
  | 'sofia' | 'raul' | 'carmen' | 'gustavo' | 'ines' | 'dario' | 'elvira' | 'americo'
  // Noroeste
  | 'facundo' | 'rosa' | 'julio' | 'amalia' | 'sergio' | 'lidia' | 'ernesto'
  // Patagonia
  | 'bruno' | 'olga' | 'martin' | 'susana' | 'hector' | 'paula' | 'victor'
  // Malvinas
  | 'kevin' | 'dorothy' | 'wilson' | 'marisol' | 'nigel' | 'peggy' | 'archibaldo' | 'reginaldo';

/**
 * What tells two Rivales of the same level apart. They combine.
 * - `apurado`: sings Chin fast, and sometimes over two cards that are only close.
 * - `nervioso`: slows down and misses more when losing.
 * - `apilador`: stacks before anything else.
 * - `cazador`: looks for the card that leaves both Montones alike.
 * - `gastador`: throws the power ups as soon as possible.
 * - `guardador`: keeps the power ups for the end.
 */
export type Style = 'apurado' | 'nervioso' | 'apilador' | 'cazador' | 'gastador' | 'guardador';

interface Level {
  /** Milliseconds to play a card. */
  play: [number, number];
  /** Milliseconds to sing a Chin it saw. */
  chin: [number, number];
  /** Chance of not seeing a real Chin. */
  missChin: number;
  /** Chance of falling for an Espejismo. */
  mirageFall: number;
  draw: [number, number];
  /** Cards the biggest Montón needs before it uses the Estocada. */
  estocadaMin: number;
  /** How it picks a card: 0 any, 1 the one that opens another Jugada, 2 also the one that closes the other's. */
  mind: 0 | 1 | 2;
}

export interface RivalProfile extends Level {
  id: RivalId;
  name: string;
  /** What the bodegón calls them: a trade, a habit or a thing of theirs, never their looks or where they come from. */
  nick: string;
  /** The portrait, picked by hand from the avatar pieces. */
  avatar: Portrait;
  stars: number;
  styles: Style[];
}

/** From 4 stars up a Rival thinks better and is hardly any faster: losing has to feel fair. */
const LEVELS = {
  1: { play: [1900, 3300], chin: [1500, 2600], missChin: 0.4, mirageFall: 0.9, draw: [700, 1200], estocadaMin: 3, mind: 0 },
  1.5: { play: [1600, 2800], chin: [1200, 2100], missChin: 0.28, mirageFall: 0.8, draw: [600, 1050], estocadaMin: 3, mind: 0 },
  2: { play: [1300, 2300], chin: [1000, 1700], missChin: 0.18, mirageFall: 0.6, draw: [480, 850], estocadaMin: 5, mind: 0 },
  2.5: { play: [1050, 1900], chin: [800, 1400], missChin: 0.12, mirageFall: 0.5, draw: [400, 750], estocadaMin: 6, mind: 0 },
  3: { play: [820, 1500], chin: [640, 1120], missChin: 0.07, mirageFall: 0.35, draw: [320, 600], estocadaMin: 7, mind: 0 },
  3.5: { play: [600, 1150], chin: [480, 850], missChin: 0.03, mirageFall: 0.2, draw: [250, 450], estocadaMin: 9, mind: 0 },
  4: { play: [580, 1080], chin: [460, 800], missChin: 0.03, mirageFall: 0.15, draw: [240, 430], estocadaMin: 9, mind: 1 },
  5: { play: [540, 980], chin: [430, 720], missChin: 0.02, mirageFall: 0.08, draw: [220, 400], estocadaMin: 11, mind: 2 },
} satisfies Record<number, Level>;

const rival = (
  id: RivalId,
  name: string,
  nick: string,
  stars: keyof typeof LEVELS,
  styles: Style[],
  avatar: Portrait,
): RivalProfile => ({ id, name, nick, stars, styles, avatar, ...LEVELS[stars] });

const cami = rival('valentin', 'Cami Peralta', 'La Pibita', 1, ['nervioso'], {
  skin: 0, hair: 'bob', hairColor: 1, hat: 'gorra', extra: 'ninguno', bg: 5, body: 'buzo', cloth: 3,
});
const beba = rival('roxy', 'Beba Ledesma', 'La Veloz', 2, ['apurado'], {
  skin: 3, hair: 'ondas', hairColor: 2, hat: 'ninguno', extra: 'aros', bg: 4, body: 'cardigan', cloth: 4,
});
const rufino = rival('alistair', 'Don Rufino Sosa', 'El Eterno', 3.5, [], {
  skin: 1, hair: 'engominado', hairColor: 4, hat: 'boina', extra: 'anteojos', bg: 2, body: 'chaleco', cloth: 2,
});
const nelida = rival('nelida', 'Nélida Quispe', 'La Contadora', 4, ['cazador'], {
  skin: 2, hair: 'rodete', hairColor: 0, hat: 'ninguno', extra: 'anteojos', bg: 1, face: 'femenino', body: 'cardigan', cloth: 3,
});
const aurelio = rival('aurelio', 'Aurelio Paine', 'El Callado', 5, ['guardador'], {
  skin: 2, hair: 'largo', hairColor: 4, hat: 'vincha', extra: 'panuelo', bg: 3, body: 'chaleco', cloth: 5,
});
const pocho = rival('pocho', 'Pocho Lema', 'El Manirroto', 1.5, ['gastador'], {
  skin: 1, hair: 'bob', hairColor: 3, hat: 'paja', extra: 'panuelo', bg: 0, body: 'chaleco', cloth: 4,
});
const walter = rival('walter', 'Walter Gómez', 'Acopio', 2, ['apilador'], {
  skin: 2, hair: 'engominado', hairColor: 0, hat: 'gorro', extra: 'escarbadientes', bg: 4, body: 'buzo', cloth: 2,
});
const chola = rival('chola', 'Chola Ibarra', 'Lince', 2.5, ['cazador'], {
  skin: 4, hair: 'largo', hairColor: 0, hat: 'vincha', extra: 'aros', bg: 2, face: 'femenino', body: 'delantal', cloth: 3,
});
const tito = rival('tito', 'Tito Barreiro', 'Amarrete', 2.5, ['guardador', 'nervioso'], {
  skin: 1, hair: 'calvo', hairColor: 0, hat: 'ninguno', extra: 'bigote', bg: 3, body: 'camisa', cloth: 1,
});
const nelly = rival('nelly', 'Nelly Funes', 'La Relojera', 3, ['apilador', 'cazador'], {
  skin: 0, hair: 'rodete', hairColor: 4, hat: 'ninguno', extra: 'anteojos', bg: 1, face: 'femenino', body: 'cardigan', cloth: 0,
});

// Pampa Centro
const maxi = rival('maxi', 'Maxi Ludueña', 'Fernando', 1.5, ['gastador'], {
  skin: 1, hair: 'engominado', hairColor: 0, hat: 'ninguno', extra: 'bigote', bg: 1, body: 'camisa', cloth: 5,
});
const delia = rival('delia', 'Delia Roldán', 'Maicena', 2, ['apilador'], {
  skin: 0, hair: 'ondas', hairColor: 4, hat: 'ninguno', extra: 'ninguno', bg: 4, face: 'femenino', body: 'delantal', cloth: 1,
});
const nahuel = rival('nahuel', 'Nahuel Cabral', 'Rayo', 2.5, ['apurado'], {
  skin: 2, hair: 'bob', hairColor: 0, hat: 'gorra', extra: 'ninguno', bg: 3, body: 'buzo', cloth: 2,
});
const mirta = rival('mirta', 'Mirta Fuhr', 'La Madrugadora', 2.5, ['guardador'], {
  skin: 0, hair: 'bob', hairColor: 3, hat: 'boina', extra: 'ninguno', bg: 2, face: 'femenino', body: 'chaleco', cloth: 3,
});
const jorge = rival('jorge', 'Jorge Bustos', 'Tunga Tunga', 3, ['apurado', 'gastador'], {
  skin: 3, hair: 'ondas', hairColor: 0, hat: 'ninguno', extra: 'bigote', bg: 1, body: 'camisa', cloth: 3,
});
const elsa = rival('elsa', 'Elsa Kloster', 'La Puntual', 3, ['cazador', 'guardador'], {
  skin: 1, hair: 'bob', hairColor: 4, hat: 'ninguno', extra: 'anteojos', bg: 5, face: 'femenino', body: 'chaleco', cloth: 0,
});
const ruben = rival('ruben', 'Rubén Ferreyra', 'El Baqueano', 3.5, ['apilador', 'cazador'], {
  skin: 3, hair: 'largo', hairColor: 1, hat: 'paja', extra: 'bigote', bg: 2, body: 'camisa', cloth: 4,
});
const irma = rival('irma', 'Doña Irma Pereyra', 'La Patrona', 4, ['cazador'], {
  skin: 1, hair: 'rodete', hairColor: 4, hat: 'ninguno', extra: 'aros', bg: 0, face: 'femenino', body: 'chaleco', cloth: 2,
});

// Litoral
const lucas = rival('lucas', 'Lucas Benítez', 'Tereré', 1.5, ['nervioso'], {
  skin: 2, hair: 'ondas', hairColor: 1, hat: 'ninguno', extra: 'ninguno', bg: 2, body: 'buzo', cloth: 4,
});
const teresa = rival('teresa', 'Teresa Acosta', 'La Chipacera', 2, ['gastador'], {
  skin: 3, hair: 'rodete', hairColor: 0, hat: 'ninguno', extra: 'panuelo', bg: 4, face: 'femenino', body: 'delantal', cloth: 2,
});
const ramon = rival('ramon', 'Ramón Duarte', 'Surubí', 2.5, ['guardador'], {
  skin: 4, hair: 'calvo', hairColor: 0, hat: 'gorro', extra: 'bigote', bg: 3, body: 'buzo', cloth: 0,
});
const norma = rival('norma', 'Norma Godoy', 'La Lentejuela', 3, ['apurado', 'gastador'], {
  skin: 2, hair: 'ondas', hairColor: 5, hat: 'vincha', extra: 'aros', bg: 1, face: 'femenino', body: 'cardigan', cloth: 2,
});
const hugo = rival('hugo', 'Hugo Zárate', 'El Fuelle', 3, ['apilador'], {
  skin: 1, hair: 'engominado', hairColor: 4, hat: 'ninguno', extra: 'panuelo', bg: 0, body: 'chaleco', cloth: 5,
});
const graciela = rival('graciela', 'Graciela Vera', 'Doña Siesta', 3.5, ['cazador', 'guardador'], {
  skin: 4, hair: 'bob', hairColor: 4, hat: 'ninguno', extra: 'anteojos', bg: 2, face: 'femenino', body: 'cardigan', cloth: 1,
});
const oscar = rival('oscar', 'Oscar Krause', 'Yerba Mala', 4, ['apilador'], {
  skin: 0, hair: 'bob', hairColor: 3, hat: 'boina', extra: 'bigote', bg: 5, body: 'chaleco', cloth: 4,
});
const eusebio = rival('eusebio', 'Don Eusebio Romero', 'El Yacaré', 5, ['cazador'], {
  skin: 3, hair: 'calvo', hairColor: 0, hat: 'paja', extra: 'escarbadientes', bg: 2, body: 'camisa', cloth: 1,
});

// Cuyo
const sofia = rival('sofia', 'Sofía Molina', 'Corcho', 2, ['apurado'], {
  skin: 1, hair: 'largo', hairColor: 2, hat: 'ninguno', extra: 'aros', bg: 1, face: 'femenino', body: 'camisa', cloth: 1,
});
const raul = rival('raul', 'Raúl Videla', 'El Zonda', 2.5, ['apurado', 'gastador'], {
  skin: 2, hair: 'bob', hairColor: 1, hat: 'gorra', extra: 'bigote', bg: 4, body: 'chaleco', cloth: 0,
});
const carmen = rival('carmen', 'Carmen Ortiz', 'Miga', 3, ['apilador'], {
  skin: 2, hair: 'rodete', hairColor: 1, hat: 'ninguno', extra: 'ninguno', bg: 0, face: 'femenino', body: 'delantal', cloth: 0,
});
const gustavo = rival('gustavo', 'Gustavo Morales', 'El Afinado', 3, ['nervioso'], {
  skin: 1, hair: 'largo', hairColor: 0, hat: 'ninguno', extra: 'bigote', bg: 3, body: 'camisa', cloth: 2,
});
const ines = rival('ines', 'Inés Páez', 'La Compuerta', 3, ['guardador'], {
  skin: 3, hair: 'bob', hairColor: 0, hat: 'paja', extra: 'ninguno', bg: 3, face: 'femenino', body: 'camisa', cloth: 0,
});
const dario = rival('dario', 'Darío Quiroga', 'Sigiloso', 3.5, ['cazador'], {
  skin: 2, hair: 'engominado', hairColor: 1, hat: 'boina', extra: 'ninguno', bg: 2, body: 'camisa', cloth: 3,
});
const elvira = rival('elvira', 'Elvira Guzmán', 'Jaque Mate', 4, ['guardador'], {
  skin: 0, hair: 'bob', hairColor: 4, hat: 'ninguno', extra: 'anteojos', bg: 5, face: 'femenino', body: 'camisa', cloth: 5,
});
const americo = rival('americo', 'Don Américo Luna', 'Roble', 5, ['apilador', 'cazador'], {
  skin: 1, hair: 'calvo', hairColor: 0, hat: 'boina', extra: 'bigote', bg: 1, body: 'delantal', cloth: 5,
});

// Noroeste
const facundo = rival('facundo', 'Facundo Paz', 'Papel Picado', 2, ['gastador'], {
  skin: 3, hair: 'largo', hairColor: 0, hat: 'gorro', extra: 'ninguno', bg: 4, body: 'camisa', cloth: 2,
});
const rosa = rival('rosa', 'Rosa Mamani', 'La Humita', 2.5, ['apilador'], {
  skin: 3, hair: 'largo', hairColor: 0, hat: 'paja', extra: 'aros', bg: 3, face: 'femenino', body: 'cardigan', cloth: 5,
});
const julio = rival('julio', 'Julio Juárez', 'El Bombo', 2.5, ['nervioso', 'apurado'], {
  skin: 4, hair: 'ondas', hairColor: 0, hat: 'ninguno', extra: 'panuelo', bg: 0, body: 'camisa', cloth: 1,
});
const amalia = rival('amalia', 'Amalia Ríos', 'Ovillo', 3, ['guardador'], {
  skin: 2, hair: 'largo', hairColor: 4, hat: 'ninguno', extra: 'ninguno', bg: 1, face: 'femenino', body: 'cardigan', cloth: 0,
});
const sergio = rival('sergio', 'Sergio Nieva', 'Carozo', 3, [], {
  skin: 2, hair: 'calvo', hairColor: 0, hat: 'ninguno', extra: 'escarbadientes', bg: 2, body: 'chaleco', cloth: 1,
});
const lidia = rival('lidia', 'Lidia Toledo', 'La Limonera', 3.5, ['cazador'], {
  skin: 4, hair: 'rodete', hairColor: 0, hat: 'vincha', extra: 'ninguno', bg: 2, face: 'femenino', body: 'buzo', cloth: 3,
});
const ernesto = rival('ernesto', 'Ernesto Cruz', 'Silbato', 3.5, ['apilador', 'guardador'], {
  skin: 3, hair: 'engominado', hairColor: 4, hat: 'gorra', extra: 'bigote', bg: 5, body: 'chaleco', cloth: 2,
});

// Patagonia
const bruno = rival('bruno', 'Bruno Weber', 'Avalancha', 2, ['apurado'], {
  skin: 0, hair: 'ondas', hairColor: 3, hat: 'gorro', extra: 'anteojos', bg: 3, body: 'buzo', cloth: 2,
});
const olga = rival('olga', 'Olga Jones', 'La Tetera', 2.5, ['guardador', 'nervioso'], {
  skin: 0, hair: 'ondas', hairColor: 4, hat: 'ninguno', extra: 'aros', bg: 1, face: 'femenino', body: 'cardigan', cloth: 4,
});
const martin = rival('martin', 'Martín Soria', 'Periscopio', 3, ['cazador'], {
  skin: 1, hair: 'bob', hairColor: 1, hat: 'gorro', extra: 'ninguno', bg: 3, body: 'buzo', cloth: 3,
});
const susana = rival('susana', 'Susana Bravo', 'Frambuesa', 3, ['gastador'], {
  skin: 1, hair: 'largo', hairColor: 5, hat: 'paja', extra: 'ninguno', bg: 2, face: 'femenino', body: 'delantal', cloth: 2,
});
const hector = rival('hector', 'Héctor Miranda', 'El Desvelado', 3.5, ['guardador'], {
  skin: 0, hair: 'engominado', hairColor: 4, hat: 'gorra', extra: 'bigote', bg: 5, body: 'cardigan', cloth: 0,
});
const paula = rival('paula', 'Paula Ojeda', 'Centolla', 3.5, ['apilador'], {
  skin: 2, hair: 'bob', hairColor: 2, hat: 'gorro', extra: 'ninguno', bg: 4, face: 'femenino', body: 'buzo', cloth: 0,
});
const victor = rival('victor', 'Víctor Antonelli', 'El Cartero', 4, ['cazador'], {
  skin: 1, hair: 'engominado', hairColor: 1, hat: 'ninguno', extra: 'panuelo', bg: 0, body: 'chaleco', cloth: 1,
});

// Malvinas: some are half English, or say they are.
const kevin = rival('kevin', 'Kevin González', 'Mai Frend', 2, ['apurado'], {
  skin: 2, hair: 'ondas', hairColor: 2, hat: 'gorra', extra: 'panuelo', bg: 1, body: 'buzo', cloth: 5,
});
const dorothy = rival('dorothy', 'Dorothy Pérez', 'La Institutriz', 2.5, ['guardador'], {
  skin: 0, hair: 'rodete', hairColor: 3, hat: 'ninguno', extra: 'anteojos', bg: 2, face: 'femenino', body: 'camisa', cloth: 1,
});
const wilson = rival('wilson', 'Wilson Cardozo', 'El Termo', 3, ['apilador'], {
  skin: 3, hair: 'bob', hairColor: 0, hat: 'gorro', extra: 'bigote', bg: 3, body: 'cardigan', cloth: 3,
});
const marisol = rival('marisol', 'Marisol Huerta', 'Al Tiro', 3, ['apurado', 'gastador'], {
  skin: 2, hair: 'ondas', hairColor: 0, hat: 'vincha', extra: 'aros', bg: 4, face: 'femenino', body: 'delantal', cloth: 4,
});
const nigel = rival('nigel', 'Nigel Fernández', 'Paraguas', 3.5, ['cazador', 'nervioso'], {
  skin: 0, hair: 'engominado', hairColor: 3, hat: 'ninguno', extra: 'anteojos', bg: 5, body: 'chaleco', cloth: 3,
});
const peggy = rival('peggy', 'Peggy Sánchez', 'La Madeja', 3.5, ['apilador', 'guardador'], {
  skin: 1, hair: 'largo', hairColor: 3, hat: 'gorro', extra: 'aros', bg: 0, face: 'femenino', body: 'cardigan', cloth: 1,
});
const archibaldo = rival('archibaldo', 'Archibaldo Smith', 'El Mayordomo', 4, ['guardador', 'cazador'], {
  skin: 1, hair: 'engominado', hairColor: 4, hat: 'ninguno', extra: 'bigote', bg: 2, body: 'mozo', cloth: 1,
});
const reginaldo = rival('reginaldo', 'Sir Reginaldo López', 'Milord', 5, ['cazador', 'apilador'], {
  skin: 0, hair: 'bob', hairColor: 4, hat: 'bombin', extra: 'bigote', bg: 1, body: 'chaleco', cloth: 1,
});

/** The five Rivales of the Partida suelta, one per level, from easiest to hardest. */
export const RIVALS: RivalProfile[] = [cami, beba, rufino, nelida, aurelio];

/** The cast of a Región: the seven of its Tabla, in the order they are played, and its Campeón. */
export interface Cast {
  table: RivalProfile[];
  champion: RivalProfile;
}
export const BUENOS_AIRES: Cast = { table: [cami, pocho, beba, walter, chola, tito, nelly], champion: rufino };
export const PAMPA_CENTRO: Cast = { table: [maxi, delia, nahuel, mirta, jorge, elsa, ruben], champion: irma };
export const LITORAL: Cast = { table: [lucas, teresa, ramon, norma, hugo, graciela, oscar], champion: eusebio };
export const CUYO: Cast = { table: [sofia, raul, carmen, gustavo, ines, dario, elvira], champion: americo };
export const NOROESTE: Cast = { table: [facundo, rosa, julio, amalia, sergio, lidia, ernesto], champion: nelida };
export const PATAGONIA: Cast = { table: [bruno, olga, martin, susana, hector, paula, victor], champion: aurelio };
export const MALVINAS: Cast = { table: [kevin, dorothy, wilson, marisol, nigel, peggy, archibaldo], champion: reginaldo };

export const ALL_RIVALS: RivalProfile[] = [
  ...new Set([...RIVALS, ...[BUENOS_AIRES, PAMPA_CENTRO, LITORAL, CUYO, NOROESTE, PATAGONIA, MALVINAS].flatMap((c) => [...c.table, c.champion])]),
];
export const rivalOf = (id: RivalId): RivalProfile => ALL_RIVALS.find((r) => r.id === id)!;
