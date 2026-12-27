# Diseño

Todo lo visual del juego, en un solo lugar, listo para llevar a Figma.

## Qué hay

- `figma/cartas.svg`: las 48 cartas, el comodín, el reverso y el mazo.
- `figma/componentes.svg`: colores, tipografías, botones, placas, palos y power ups.
- `figma/carta-*.svg`: algunas cartas sueltas.
- `pantallas/`: capturas (JPG) de inicio, rivales, preparación, mesa, catálogo de power ups, personalización y tutorial, en escritorio (1440 × 810) y celular (390 × 844).
- `figma/avatares.svg`: los avatares de los rivales y todas las piezas del generador (peinados, sombreros, accesorios, pieles y fondos). Sale de `src/avatar/avatar.ts`.

## Cartas en Pixelorama

Las cartas del juego se dibujan en `cartas-pixel/pixelorama/`, un proyecto por grupo:

- `oro.pxo`, `copa.pxo`, `espada.pxo`, `basto.pxo`: doce cuadros, uno por carta, del as al rey.
- `comodin.pxo`: un cuadro. `dorsos.pxo`: rojo, verde y violeta. `numeros.pxo`: los dígitos del 0 al 9.

Capas de una carta: `Dibujo` y `Sombra` se editan; `Cara` y `Numero` vienen bloqueadas.

Después de guardar en Pixelorama, `npm run cartas:importar` pasa los cambios al juego (`src/ui/pixel/deck.ts`) y
rehace `cartas-pixel/galeria.html`, donde se ven todas las cartas juntas.

- Cada carta es independiente: retocar una moneda del 4 no cambia las del 5.
- La cara tiene que ser igual en los doce cuadros de un palo. Si no, el importador avisa y no escribe nada.
- Los números se cambian en `numeros.pxo`; los que se ven en cada carta son una guía.
- No se admiten píxeles semitransparentes. Un color fuera de la paleta se acepta y se informa.
- Una capa oculta no se importa.

## Cómo llevarlo a Figma

1. Abrir el archivo de Figma.
2. Arrastrar `cartas.svg`, `componentes.svg` y `avatares.svg` al lienzo. Entran como vectores y textos editables,
   con cada carta en su propio grupo (`Carta Oro 7`, `Carta Comodín`, etc.).
3. Arrastrar las capturas de `pantallas/` como referencia para armar los marcos.

Las tipografías son Limelight (títulos) y Josefin Sans (números y textos). Las dos están en Google
Fonts, así que Figma las reconoce sin instalar nada.

## Temas y tapetes

Cada tema cambia el fondo, los títulos y las líneas que se apoyan en él; los paneles, las cartas y
los botones no cambian. Los valores están en `src/lib/look.ts`.

| Tema | Fondo (centro, medio, borde) | Texto sobre el fondo |
| --- | --- | --- |
| Esmeralda (por defecto) | `#1e4b47` `#143330` `#0c211f` | `#efe9d6` |
| Medianoche | `#24356b` `#162147` `#0b1128` | `#efe9d6` |
| Borgoña | `#6b2233` `#451421` `#240a11` | `#f3ead8` |
| Ónix | `#1c1c1c` `#0d0d0d` `#000000` | `#ffffff` |
| Marfil (claro) | `#fbf6e6` `#efe6cc` `#dccfa9` | `#2d2a23` |

El tapete es la superficie de la mesa durante la partida: paño, madera, mármol o ninguno. Los tres
están dibujados con degradados y ruido en `src/ui/Table.svelte`, sin imágenes.

## Animaciones

| Qué pasa | Cómo se mueve | Duración |
| --- | --- | --- |
| Pasar el mouse por una carta de la mano | Sube, crece un 5 % y se inclina hacia el puntero; le corre un brillo | 0,16 a 0,2 s |
| Cartas de la mano en reposo | Flotan apenas, cada una a su ritmo | ciclo de 4,2 s |
| Elegir una carta (toque o teclas 1 a 4) | Sube con rebote y se ilumina el borde | 0,24 s |
| Arrastrar una carta | Crece un 12 %, se ladea según la velocidad y se endereza al frenar; los montones se iluminan | mientras dura |
| Soltar fuera de un montón o jugada inválida | Vuelve a su lugar con rebote; si era inválida, además tiembla | 0,3 s |
| Jugar una carta | Vuela de la mano al montón y cae con rebote; el montón suelta una onda | 0,15 a 0,3 s + 0,36 s |
| Reponer una carta | Sale del mazo, vuela a la mano y gira para mostrarse; el número del mazo late | 0,32 s |
| Reparto inicial | Las cuatro cartas salen del mazo de a una | 70 ms entre cada una |
| Chin | La mesa se sacude, el cartel entra de golpe y los montones vuelan al mazo de quien se los lleva | 0,5 s + 0,38 s |
| Usar un power up | El ícono estalla y se apaga; el aviso entra con rebote | 0,4 s |
| Señal del tutorial (arrastrar) | Un punto dorado va de la carta a su destino y vuelve a empezar; con "reducir movimiento" queda quieto sobre el destino | ciclo de 2,2 s |
| Señal del tutorial (tocar) | El punto late sobre lo que hay que tocar | ciclo de 1,3 s |
| Pista del tutorial | Aparece bajo el texto del Conserje cuando la jugada no es la pedida, y se va sola | 4,2 s |
| Botones | Suben y crecen al pasar el mouse; se aplastan al apretar | 0,2 s |
| Cambio de pantalla | Los bloques suben de a uno | 0,42 s, 70 ms entre cada uno |
| Inicio | Las letras del título caen de a una y el abanico de cartas se abre | 0,6 s + 0,8 s |

El rebote es siempre la misma curva: `cubic-bezier(0.3, 1.6, 0.5, 1)` (`--spring` en `src/app.css`).
Con "reducir movimiento" activado en el sistema, las animaciones se apagan.
