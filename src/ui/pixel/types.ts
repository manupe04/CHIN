/** Un dibujo: filas del mismo largo, un carácter por píxel, cada carácter una llave de la paleta. */
export type Grid = readonly string[];

/** Un dibujo ubicado en la carta: su esquina de arriba a la izquierda, en píxeles de la carta. */
export interface PiecePlacement {
  id: string;
  x: number;
  y: number;
}
