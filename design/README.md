# Diseño

Todo lo visual del juego, en un solo lugar, listo para llevar a Figma.

## Qué hay

- `figma-plugin/`: un plugin de Figma que arma todo el sistema de diseño en un archivo, editable.
- `figma/cartas.svg`: las 48 cartas, el comodín, el reverso y el mazo.
- `figma/componentes.svg`: colores, tipografías, botones, placas, palos y power ups.
- `figma/carta-*.svg`: algunas cartas sueltas.
- `pantallas/`: capturas (JPG, al doble de resolución) de las 13 pantallas y estados del juego, en escritorio
  (1440 × 810) y celular (390 × 844): inicio, power ups, detalle de power up, opciones, ajustes, reglas,
  rivales, preparación, cuenta regresiva, mesa, pausa, confirmar salida y Chin.

## Cómo llevarlo a Figma

El plugin arma el archivo entero con piezas de Figma de verdad (variables, estilos y componentes), no con
imágenes pegadas. Se corre una vez, desde la app de escritorio de Figma:

1. Abrir el archivo de Figma donde va el diseño (puede estar vacío).
2. Menú **Plugins → Development → Import plugin from manifest…** y elegir `design/figma-plugin/manifest.json`.
3. Menú **Plugins → Development → CHIN Grand Hotel · Armar diseño**.
4. En la ventana del plugin, elegir todos los JPG de `design/pantallas` (es opcional) y tocar **Armar todo**.

Volver a correrlo rehace todo: borra lo que hay en las páginas que arma y vuelve a crearlo.

Qué queda en el archivo:

| Página | Contenido |
| --- | --- |
| Portada | Logo, abanico de cartas e índice |
| Fundamentos | Colección de variables "CHIN · Colores" (34 colores), estilos de degradé, sombras, estilos de texto de escritorio y celular, medidas |
| Cartas | Piezas (marco, reverso, filetes, marcas, 9 palos) y las cartas: un componente por palo con la variante "Valor" (1 a 12), más comodín, reverso, mazo (con la cantidad como propiedad) y lugar vacío. Cambiar una pieza cambia todas las cartas |
| Componentes | Botón (tamaño × estado, con el texto como propiedad), botón Chin, placas, pausa, tecla, los 8 power ups, ficha de power up, panel, campo de texto, selector, deslizador, avatar, estrellas, ficha de rival y fondo de pantalla |
| Pantallas · Escritorio / Celular | Un marco por pantalla, con la captura de fondo para dibujar encima |
| Animaciones | La tabla de movimientos de abajo |

Las tipografías son Limelight (títulos) y Josefin Sans (números y textos). Las dos están en Google
Fonts, así que Figma las reconoce sin instalar nada.

Para llevar solo los dibujos sin plugin, alcanza con arrastrar `cartas.svg` y `componentes.svg` al lienzo:
entran como vectores y textos editables, con cada carta en su propio grupo.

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
| Botones | Suben y crecen al pasar el mouse; se aplastan al apretar | 0,2 s |
| Cambio de pantalla | Los bloques suben de a uno | 0,42 s, 70 ms entre cada uno |
| Inicio | Las letras del título caen de a una y el abanico de cartas se abre | 0,6 s + 0,8 s |

El rebote es siempre la misma curva: `cubic-bezier(0.3, 1.6, 0.5, 1)` (`--spring` en `src/app.css`).
Con "reducir movimiento" activado en el sistema, las animaciones se apagan.
