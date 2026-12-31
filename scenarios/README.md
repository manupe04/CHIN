# Escenarios de reglas

Cada archivo `.json` de esta carpeta es una lista de escenarios que cualquier implementación
del motor debe cumplir, sin importar el lenguaje (ver `docs/adr/0001`).

Un escenario tiene:

- `name`: qué regla verifica.
- `options`: `{ "powerUps": bool, "refill": "auto" | "manual" }`. La cantidad de barajas
  (`decks`, 1 a 3) es opcional y solo importa al repartir; los escenarios arrancan con la mesa
  ya armada, así que no la usan.
- `setup`: la mesa inicial, ya en juego en `t = 0`.
  - `players`: dos jugadores con `hand` (4 posiciones, `null` para un hueco), `deck` (el tope
    es el último) y opcionalmente `under` (por posición, las cartas apiladas debajo de la visible),
    `powers` y `shield` (el Escudo del Mozo recién puesto).
  - `piles`: los dos montones (el tope es el último).
- `commands`: comandos en orden, con `t` en milisegundos y `p` el jugador (0 o 1).
- `expect`: lo que debe cumplirse al final. Todos los campos son opcionales.
  - `events`: tipos de evento emitidos, en orden (`reject:<motivo>` para los rechazos).
    Los eventos `stall` solo se comparan si el escenario espera alguno.
  - `tops`: carta de arriba de cada montón.
  - `stacks`: cuántas cartas hay en cada posición de cada mano.
  - `turnedSizes`: de cada montón, las cartas que quedan boca abajo después de darlo vuelta.
    `pileSizes` cuenta solo las que están boca arriba.
  - `hands`, `deckSizes`, `pileSizes`, `phase`, `winner`, `shields`.
  - `mirages`: por jugador, si está sufriendo un Espejismo.
  - `powersLeft`: por jugador, los power ups que le quedan sin gastar, en orden.

Notación de cartas: valor más inicial del palo (`7o` oro, `7c` copa, `7e` espada, `7b` basto) y
`J` para el comodín.

Tiempos del motor: pausa de Chin 1500 ms, bloqueo 3000 ms, Cerrojo y Niebla 3000 ms,
Espejismo 2000 ms, Escudo del Mozo 15000 ms, Ojo del Croupier 10000 ms.
