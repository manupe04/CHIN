---
status: proposed
---

# Backend online en Laravel Rust, con el motor portado y validado por escenarios


Cuando el juego pase a ser online hará falta un servidor que arbitre quién llegó primero, además de cuentas, historial y emparejamiento. Decidimos hacerlo con Laravel Rust: una sala de partida en memoria que recibe los comandos por WebSocket y corre el motor como autoridad, y el framework para todo lo demás. El motor se porta de TypeScript a Rust y se valida contra los mismos escenarios del ADR 0001.

Se consideró Go (port más directo, una goroutine por sala) y un servidor en TypeScript reutilizando el motor tal cual (cero duplicación de reglas). Se eligió Rust por preferencia del autor del proyecto, que quiere trabajar con ese lenguaje, y porque abre la opción de compilar el motor a WebAssembly para que el navegador y el servidor compartan una sola implementación.

## Consequences

- Hasta que exista el port, las reglas están escritas una sola vez, en TypeScript.
- Al empezar la etapa online hay que confirmar en la documentación de Laravel Rust que se puede montar un WebSocket propio con estado en memoria; lo que se revisó solo describe "broadcasting" de eventos del servidor al navegador a través de una cola, que no alcanza para arbitrar una carrera.
- Queda por decidir en esa etapa si el navegador pasa a usar el motor Rust por WebAssembly o conserva el de TypeScript para predecir.
- Ordenar por llegada al servidor favorece al jugador con menor latencia; la compensación por marcas de tiempo y el ping visible de cada jugador se diseñan en esa etapa.
