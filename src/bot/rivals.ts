import { portrait, type AvatarRecipe } from '../avatar/avatar';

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
  /** The portrait, picked by hand from the avatar pieces: age, trade and climate of where they live. A Campeón has the landscape of the Región behind. */
  avatar: AvatarRecipe;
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
  avatar: Parameters<typeof portrait>[0],
): RivalProfile => ({ id, name, nick, stars, styles, avatar: portrait(avatar), ...LEVELS[stars] });

const cami = rival('valentin', 'Cami Peralta', 'La Pibita', 1, ['nervioso'], {
  face: 'fresca', skin: 1, hair: 'carre', hairColor: 2, body: 'buzo', cloth: 3, bg: 'pizarra', hat: 'gorra',
});
const beba = rival('roxy', 'Beba Ledesma', 'La Veloz', 2, ['apurado'], {
  face: 'decidida', skin: 3, hair: 'ondas', hairColor: 3, body: 'cardigan', cloth: 4, bg: 'mostaza', extra: 'argollas',
});
const rufino = rival('alistair', 'Don Rufino Sosa', 'El Eterno', 3.5, [], {
  face: 'bonachon', skin: 1, hair: 'engominado', hairColor: 7, body: 'chaleco', cloth: 2, bg: 'obelisco', hat: 'colectivero', glasses: 'redondos', beard: 'bigote_fino',
});
const nelida = rival('nelida', 'Nélida Quispe', 'La Contadora', 4, ['cazador'], {
  face: 'serena', skin: 5, hair: 'rodete', hairColor: 0, body: 'cardigan', cloth: 3, bg: 'cerro', glasses: 'cuadrados', extra: 'lapiz',
});
const aurelio = rival('aurelio', 'Aurelio Paine', 'El Callado', 5, ['guardador'], {
  face: 'curtido', skin: 5, hair: 'largo_lacio', hairColor: 7, body: 'poncho', cloth: 5, bg: 'faro', hat: 'vincha', extra: 'panuelo',
});
const pocho = rival('pocho', 'Pocho Lema', 'El Manirroto', 1.5, ['gastador'], {
  face: 'sonador', skin: 1, hair: 'jopo', hairColor: 4, body: 'chaleco', cloth: 4, bg: 'pared', hat: 'paja', glasses: 'aviador', extra: 'panuelo',
});
const walter = rival('walter', 'Walter Gómez', 'Acopio', 2, ['apilador'], {
  face: 'recio', skin: 4, hair: 'raya', hairColor: 0, body: 'buzo', cloth: 6, bg: 'mostaza', hat: 'gorro', beard: 'barba_de_dias', extra: 'escarbadientes',
});
const chola = rival('chola', 'Chola Ibarra', 'Lince', 2.5, ['cazador'], {
  face: 'dulce', skin: 6, hair: 'largo_rulos', hairColor: 0, body: 'delantal', cloth: 3, bg: 'azulejos', hat: 'panuelo_cabeza', extra: 'argollas',
});
const tito = rival('tito', 'Tito Barreiro', 'Amarrete', 2.5, ['guardador', 'nervioso'], {
  face: 'bonachon', skin: 2, hair: 'calvo', hairColor: 6, body: 'camisa', cloth: 1, bg: 'estanteria', beard: 'bigoton',
});
const nelly = rival('nelly', 'Nelly Funes', 'La Relojera', 3, ['apilador', 'cazador'], {
  face: 'sabia', skin: 0, hair: 'rodete', hairColor: 7, body: 'cardigan', cloth: 0, bg: 'empapelado', glasses: 'de_leer', extra: 'cadenita',
});

// Pampa Centro
const maxi = rival('maxi', 'Maxi Ludueña', 'Fernando', 1.5, ['gastador'], {
  face: 'risueno', skin: 2, hair: 'engominado', hairColor: 0, body: 'camisa', cloth: 9, bg: 'vino', beard: 'candado',
});
const delia = rival('delia', 'Delia Roldán', 'Maicena', 2, ['apilador'], {
  face: 'dulce', skin: 1, hair: 'ondas', hairColor: 7, body: 'delantal', cloth: 1, bg: 'mostaza', extra: 'aros',
});
const nahuel = rival('nahuel', 'Nahuel Cabral', 'Rayo', 2.5, ['apurado'], {
  face: 'sonador', skin: 4, hair: 'raya', hairColor: 0, body: 'buzo', cloth: 2, bg: 'azul', hat: 'casco_moto',
});
const mirta = rival('mirta', 'Mirta Fuhr', 'La Madrugadora', 2.5, ['guardador'], {
  face: 'decidida', skin: 1, hair: 'carre', hairColor: 4, body: 'chaleco', cloth: 3, bg: 'verde', hat: 'boina', extra: 'panuelo',
});
const jorge = rival('jorge', 'Jorge Bustos', 'Tunga Tunga', 3, ['apurado', 'gastador'], {
  face: 'clasico', skin: 5, hair: 'rulos_cortos', hairColor: 0, body: 'camisa', cloth: 3, bg: 'vino', beard: 'bigoton', glasses: 'de_sol', extra: 'cadenita',
});
const elsa = rival('elsa', 'Elsa Kloster', 'La Puntual', 3, ['cazador', 'guardador'], {
  face: 'sabia', skin: 2, hair: 'carre', hairColor: 7, body: 'chaleco', cloth: 0, bg: 'pizarra', glasses: 'cuadrados', extra: 'collar',
});
const ruben = rival('ruben', 'Rubén Ferreyra', 'El Baqueano', 3.5, ['apilador', 'cazador'], {
  face: 'curtido', skin: 5, hair: 'ondas', hairColor: 2, body: 'camisa', cloth: 4, bg: 'verde', hat: 'ala_ancha', beard: 'barba_corta',
});
const irma = rival('irma', 'Doña Irma Pereyra', 'La Patrona', 4, ['cazador'], {
  face: 'sabia', skin: 1, hair: 'rodete', hairColor: 7, body: 'chaleco', cloth: 2, bg: 'molino', extra: 'aros',
});

// Litoral
const lucas = rival('lucas', 'Lucas Benítez', 'Tereré', 1.5, ['nervioso'], {
  face: 'risueno', skin: 3, hair: 'rulos_cortos', hairColor: 1, body: 'buzo', cloth: 4, bg: 'verde', extra: 'auriculares',
});
const teresa = rival('teresa', 'Teresa Acosta', 'La Chipacera', 2, ['gastador'], {
  face: 'dulce', skin: 4, hair: 'rodete', hairColor: 0, body: 'delantal', cloth: 2, bg: 'azulejos', extra: 'panuelo',
});
const ramon = rival('ramon', 'Ramón Duarte', 'Surubí', 2.5, ['guardador'], {
  face: 'recio', skin: 6, hair: 'rapado', hairColor: 0, body: 'buzo', cloth: 0, bg: 'azul', hat: 'piluso', beard: 'bigoton',
});
const norma = rival('norma', 'Norma Godoy', 'La Lentejuela', 3, ['apurado', 'gastador'], {
  face: 'decidida', skin: 3, hair: 'ondas', hairColor: 8, body: 'cardigan', cloth: 7, bg: 'fileteado', hat: 'flor', extra: 'argollas',
});
const hugo = rival('hugo', 'Hugo Zárate', 'El Fuelle', 3, ['apilador'], {
  face: 'bonachon', skin: 1, hair: 'engominado', hairColor: 6, body: 'chaleco', cloth: 5, bg: 'pared', beard: 'patillas', extra: 'panuelo',
});
const graciela = rival('graciela', 'Graciela Vera', 'Doña Siesta', 3.5, ['cazador', 'guardador'], {
  face: 'dulce', skin: 6, hair: 'carre', hairColor: 6, body: 'cardigan', cloth: 1, bg: 'estanteria', glasses: 'de_leer',
});
const oscar = rival('oscar', 'Oscar Krause', 'Yerba Mala', 4, ['apilador'], {
  face: 'curtido', skin: 0, hair: 'raya', hairColor: 4, body: 'chaleco', cloth: 4, bg: 'pizarra', hat: 'boina', beard: 'bigoton',
});
const eusebio = rival('eusebio', 'Don Eusebio Romero', 'El Yacaré', 5, ['cazador'], {
  face: 'curtido', skin: 7, hair: 'calvo', hairColor: 7, body: 'camisa', cloth: 1, bg: 'cataratas', hat: 'paja', beard: 'barba_de_dias', extra: 'escarbadientes',
});

// Cuyo
const sofia = rival('sofia', 'Sofía Molina', 'Corcho', 2, ['apurado'], {
  face: 'fresca', skin: 1, hair: 'largo_lacio', hairColor: 3, body: 'camisa', cloth: 1, bg: 'vino', extra: 'aros',
});
const raul = rival('raul', 'Raúl Videla', 'El Zonda', 2.5, ['apurado', 'gastador'], {
  face: 'recio', skin: 3, hair: 'raya', hairColor: 2, body: 'chaleco', cloth: 0, bg: 'mostaza', hat: 'gorra', beard: 'bigoton',
});
const carmen = rival('carmen', 'Carmen Ortiz', 'Miga', 3, ['apilador'], {
  face: 'dulce', skin: 3, hair: 'rodete', hairColor: 2, body: 'delantal', cloth: 0, bg: 'pared',
});
const gustavo = rival('gustavo', 'Gustavo Morales', 'El Afinado', 3, ['nervioso'], {
  face: 'clasico', skin: 2, hair: 'largo_rulos', hairColor: 0, body: 'camisa', cloth: 2, bg: 'fileteado', beard: 'manubrio',
});
const ines = rival('ines', 'Inés Páez', 'La Compuerta', 3, ['guardador'], {
  face: 'serena', skin: 4, hair: 'carre', hairColor: 1, body: 'camisa', cloth: 0, bg: 'azul', hat: 'paja',
});
const dario = rival('dario', 'Darío Quiroga', 'Sigiloso', 3.5, ['cazador'], {
  face: 'clasico', skin: 3, hair: 'raya', hairColor: 1, body: 'camisa', cloth: 3, bg: 'verde', hat: 'ala_ancha', beard: 'barba_de_dias',
});
const elvira = rival('elvira', 'Elvira Guzmán', 'Jaque Mate', 4, ['guardador'], {
  face: 'sabia', skin: 0, hair: 'carre', hairColor: 7, body: 'pulover', cloth: 5, bg: 'pizarron', glasses: 'redondos',
});
const americo = rival('americo', 'Don Américo Luna', 'Roble', 5, ['apilador', 'cazador'], {
  face: 'curtido', skin: 1, hair: 'calvo', hairColor: 7, body: 'delantal', cloth: 8, bg: 'aconcagua', hat: 'boina', beard: 'barba_larga',
});

// Noroeste
const facundo = rival('facundo', 'Facundo Paz', 'Papel Picado', 2, ['gastador'], {
  face: 'risueno', skin: 5, hair: 'largo_lacio', hairColor: 0, body: 'remera', cloth: 2, bg: 'mostaza', hat: 'gorro',
});
const rosa = rival('rosa', 'Rosa Mamani', 'La Humita', 2.5, ['apilador'], {
  face: 'dulce', skin: 5, hair: 'dos_trenzas', hairColor: 0, body: 'cardigan', cloth: 5, bg: 'azul', hat: 'paja', extra: 'aros',
});
const julio = rival('julio', 'Julio Juárez', 'El Bombo', 2.5, ['nervioso', 'apurado'], {
  face: 'bonachon', skin: 6, hair: 'rulos_cortos', hairColor: 6, body: 'camisa', cloth: 1, bg: 'pared', extra: 'panuelo',
});
const amalia = rival('amalia', 'Amalia Ríos', 'Ovillo', 3, ['guardador'], {
  face: 'sabia', skin: 4, hair: 'trenza', hairColor: 7, body: 'pulover', cloth: 0, bg: 'empapelado',
});
const sergio = rival('sergio', 'Sergio Nieva', 'Carozo', 3, [], {
  face: 'recio', skin: 3, hair: 'calvo', hairColor: 1, body: 'chaleco', cloth: 1, bg: 'verde', beard: 'barba_corta', extra: 'escarbadientes',
});
const lidia = rival('lidia', 'Lidia Toledo', 'La Limonera', 3.5, ['cazador'], {
  face: 'decidida', skin: 6, hair: 'rodete', hairColor: 0, body: 'buzo', cloth: 3, bg: 'verde', hat: 'vincha',
});
const ernesto = rival('ernesto', 'Ernesto Cruz', 'Silbato', 3.5, ['apilador', 'guardador'], {
  face: 'bonachon', skin: 5, hair: 'engominado', hairColor: 7, body: 'chaleco', cloth: 2, bg: 'pizarra', hat: 'gorra', beard: 'bigoton',
});

// Patagonia
const bruno = rival('bruno', 'Bruno Weber', 'Avalancha', 2, ['apurado'], {
  face: 'sonador', skin: 0, hair: 'jopo', hairColor: 4, body: 'buzo', cloth: 2, bg: 'azul', hat: 'gorro', glasses: 'de_sol',
});
const olga = rival('olga', 'Olga Jones', 'La Tetera', 2.5, ['guardador', 'nervioso'], {
  face: 'dulce', skin: 0, hair: 'ondas', hairColor: 7, body: 'cardigan', cloth: 4, bg: 'empapelado', extra: 'collar',
});
const martin = rival('martin', 'Martín Soria', 'Periscopio', 3, ['cazador'], {
  face: 'clasico', skin: 2, hair: 'raya', hairColor: 2, body: 'pulover', cloth: 3, bg: 'azul', hat: 'gorro', beard: 'barba_corta',
});
const susana = rival('susana', 'Susana Bravo', 'Frambuesa', 3, ['gastador'], {
  face: 'serena', skin: 1, hair: 'trenza', hairColor: 8, body: 'delantal', cloth: 2, bg: 'verde', hat: 'paja',
});
const hector = rival('hector', 'Héctor Miranda', 'El Desvelado', 3.5, ['guardador'], {
  face: 'curtido', skin: 1, hair: 'engominado', hairColor: 6, body: 'cardigan', cloth: 0, bg: 'ventana', hat: 'gorra', beard: 'barba_larga',
});
const paula = rival('paula', 'Paula Ojeda', 'Centolla', 3.5, ['apilador'], {
  face: 'decidida', skin: 3, hair: 'cola', hairColor: 3, body: 'rayas', cloth: 0, bg: 'mostaza',
});
const victor = rival('victor', 'Víctor Antonelli', 'El Cartero', 4, ['cazador'], {
  face: 'bonachon', skin: 2, hair: 'engominado', hairColor: 2, body: 'campera_jean', cloth: 1, bg: 'ventana', beard: 'bigote_fino', glasses: 'aviador', extra: 'bufanda',
});

// Malvinas: some are half English, or say they are.
const kevin = rival('kevin', 'Kevin González', 'Mai Frend', 2, ['apurado'], {
  face: 'sonador', skin: 3, hair: 'jopo', hairColor: 3, body: 'buzo', cloth: 5, bg: 'vino', hat: 'gorra', extra: 'bufanda',
});
const dorothy = rival('dorothy', 'Dorothy Pérez', 'La Institutriz', 2.5, ['guardador'], {
  face: 'sabia', skin: 1, hair: 'rodete', hairColor: 5, body: 'camisa', cloth: 1, bg: 'verde', glasses: 'redondos', extra: 'cadenita',
});
const wilson = rival('wilson', 'Wilson Cardozo', 'El Termo', 3, ['apilador'], {
  face: 'clasico', skin: 4, hair: 'raya', hairColor: 0, body: 'cardigan', cloth: 3, bg: 'azul', hat: 'gorro', beard: 'barba_corta',
});
const marisol = rival('marisol', 'Marisol Huerta', 'Al Tiro', 3, ['apurado', 'gastador'], {
  face: 'picara', skin: 4, hair: 'ondas', hairColor: 0, body: 'delantal', cloth: 4, bg: 'azulejos', hat: 'vincha', extra: 'argollas',
});
const nigel = rival('nigel', 'Nigel Fernández', 'Paraguas', 3.5, ['cazador', 'nervioso'], {
  face: 'bonachon', skin: 0, hair: 'entradas', hairColor: 4, body: 'chaleco', cloth: 3, bg: 'pizarra', glasses: 'cuadrados',
});
const peggy = rival('peggy', 'Peggy Sánchez', 'La Madeja', 3.5, ['apilador', 'guardador'], {
  face: 'serena', skin: 1, hair: 'largo_rulos', hairColor: 3, body: 'pulover', cloth: 1, bg: 'pared', hat: 'gorro', extra: 'aros',
});
const archibaldo = rival('archibaldo', 'Archibaldo Smith', 'El Mayordomo', 4, ['guardador', 'cazador'], {
  face: 'curtido', skin: 0, hair: 'entradas', hairColor: 7, body: 'mozo', cloth: 1, bg: 'verde', beard: 'patillas',
});
const reginaldo = rival('reginaldo', 'Sir Reginaldo López', 'Milord', 5, ['cazador', 'apilador'], {
  face: 'bonachon', skin: 0, hair: 'raya', hairColor: 7, body: 'chaleco', cloth: 2, bg: 'islas', hat: 'bombin', beard: 'manubrio',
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
