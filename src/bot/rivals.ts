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
  | 'nelly';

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
  /** What the bodegón calls them. */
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
const walter = rival('walter', 'Walter Gómez', 'El Acopio', 2, ['apilador'], {
  skin: 2, hair: 'engominado', hairColor: 0, hat: 'gorro', extra: 'escarbadientes', bg: 4, body: 'buzo', cloth: 2,
});
const chola = rival('chola', 'Chola Ibarra', 'La Lince', 2.5, ['cazador'], {
  skin: 4, hair: 'largo', hairColor: 0, hat: 'vincha', extra: 'aros', bg: 2, face: 'femenino', body: 'delantal', cloth: 3,
});
const tito = rival('tito', 'Tito Barreiro', 'El Amarrete', 2.5, ['guardador', 'nervioso'], {
  skin: 1, hair: 'calvo', hairColor: 0, hat: 'ninguno', extra: 'bigote', bg: 3, body: 'camisa', cloth: 1,
});
const nelly = rival('nelly', 'Nelly Funes', 'La Relojera', 3, ['apilador', 'cazador'], {
  skin: 0, hair: 'rodete', hairColor: 4, hat: 'ninguno', extra: 'anteojos', bg: 1, face: 'femenino', body: 'cardigan', cloth: 0,
});

/** The five Rivales of the Partida suelta, one per level, from easiest to hardest. */
export const RIVALS: RivalProfile[] = [cami, beba, rufino, nelida, aurelio];

/** The seven of the Tabla of Buenos Aires, in the order they are played, and its Campeón. */
export const BUENOS_AIRES = { table: [cami, pocho, beba, walter, chola, tito, nelly], champion: rufino };

/** The Campeones of the last two Regiones, who can be played in the Partida suelta before their Región is. */
export const NOROESTE_CHAMPION = nelida;
export const PATAGONIA_CHAMPION = aurelio;

export const ALL_RIVALS: RivalProfile[] = [...new Set([...RIVALS, ...BUENOS_AIRES.table])];
export const rivalOf = (id: RivalId): RivalProfile => ALL_RIVALS.find((r) => r.id === id)!;
