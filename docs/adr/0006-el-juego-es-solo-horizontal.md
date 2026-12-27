# El juego es solo horizontal

El layout fluido (ADR 0005) empezaba por el celular en vertical y tenía además variantes para el celular acostado, y ninguna de las dos quedaba bien del todo. Decidimos que CHIN CHIN se juega siempre con la pantalla en horizontal: celular, tablet, navegador y, más adelante, la aplicación de escritorio. Con la pantalla parada se muestra un pedido de girarla (`Rotate.svelte`) y la Partida en curso queda en pausa.

## Consecuencias

- Una web no puede girar ni bloquear la pantalla de un iPhone, por eso el pedido. El manifiesto pide la orientación horizontal cuando el juego se instala en la pantalla de inicio.
- Hay dos tamaños de layout: el celular acostado (`max-height: 560px`), donde lo escaso es el alto, y el resto. No se escriben reglas para vertical.
- Cada pantalla se revisa desde 667×320 hasta 1920×970, en los dos idiomas y con el recorte de la cámara a los costados.
