import type { PipSuit } from './palette';

/** Un dibujo: filas del mismo largo, un carácter por píxel, cada carácter una llave de la paleta. */
export type Grid = readonly string[];

/** Giro de un dibujo en pasos de un cuarto de vuelta, en sentido horario. */
export type Turn = 0 | 90 | 180 | 270;

export const PIP_VALUES = [2, 3, 4, 5, 6, 7, 8, 9] as const;
export type PipValue = (typeof PIP_VALUES)[number];

export const FIGURE_RANKS = [10, 11, 12] as const;
export type FigureRank = (typeof FIGURE_RANKS)[number];

/** Dónde va un dibujo del palo en la carta. */
export interface PipPlacement {
  /** Nombre del dibujo dentro de `pips`. */
  pip: string;
  /** Esquina de arriba a la izquierda, en píxeles de la carta, de la caja que ocupa ya girado. */
  x: number;
  y: number;
  turn?: Turn;
}

/** Todo lo que dibuja un palo en las cartas del 1 al 9. */
export interface SuitArt {
  /** El as: un solo dibujo grande, que la carta centra. */
  ace: Grid;
  /** Los dibujos que se repiten del 2 al 9, por nombre. Puede haber varios tamaños o variantes. */
  pips: Record<string, Grid>;
  /** Para cada valor, tantos dibujos como el valor indica. */
  arrangements: Record<PipValue, PipPlacement[]>;
}

/** Una figura (sota, caballo o rey) dibujada para cada palo. La carta la centra. */
export type FigureArt = Record<PipSuit, Grid>;
