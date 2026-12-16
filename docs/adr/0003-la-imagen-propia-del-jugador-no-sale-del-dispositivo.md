---
status: accepted
---

# La imagen propia del Jugador no sale del dispositivo

La persona puede reemplazar su Avatar generado por una imagen propia. Decidimos que esa imagen se recorte, se achique y se guarde solo en su dispositivo, y que cuando exista el juego online (ADR 0002) al otro Jugador se le muestre siempre el Avatar generado, nunca la imagen. Así el servidor no almacena ni reparte imágenes subidas por la gente, y no hace falta moderarlas.

Se consideró subir la imagen al servidor para que el otro Jugador la vea. Se descartó porque obliga a moderar contenido, a guardar datos personales y a resolver denuncias, un costo desproporcionado para un juego de cartas.

## Consequences

- Todo Jugador conserva siempre un Avatar generado, aunque use una imagen: es lo que ven los demás.
- La imagen no viaja entre dispositivos; quien cambia de dispositivo vuelve a elegirla.
