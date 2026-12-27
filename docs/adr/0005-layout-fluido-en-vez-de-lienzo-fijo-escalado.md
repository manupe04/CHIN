# Layout fluido en vez de lienzo fijo escalado

El primer rediseño en pixel art dibujaba cada pantalla en un lienzo de tamaño fijo (390×844 en vertical, 720×450 en horizontal) y lo escalaba entero para entrar en la ventana. Eso garantizaba que cada pantalla fuera idéntica al boceto, pero dejaba el juego encasillado entre bandas, achicaba los botones en celulares chicos y rompía los textos más largos del inglés. Decidimos abandonar el lienzo: las pantallas se arman con layout fluido que ocupa todo el ancho, primero para celular, y en escritorio el contenido crece hasta un ancho máximo y queda centrado. El pixel art se dibuja siempre en múltiplos enteros de su tamaño, para que no se deforme.

## Consecuencias

- Una pantalla ya no es un dibujo único: la escena se compone de piezas sueltas (pared, estantes, cuadros, Mozo) que se acomodan según el ancho.
- Los tamaños se expresan en unidades de CSS y no en píxeles de arte; el texto y los botones mantienen su tamaño real en cualquier pantalla.
- No hay una sola captura que pruebe una pantalla: cada una se revisa al menos en celular chico, celular grande y escritorio, y en los dos idiomas.
