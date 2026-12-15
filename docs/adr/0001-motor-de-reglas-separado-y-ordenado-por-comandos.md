# Motor de reglas separado, determinista y ordenado por comandos

Chin es un juego de velocidad sin turnos: dos jugadores pueden intentar la misma jugada casi a la vez y solo uno puede ganarla. Decidimos que todas las reglas vivan en un motor puro, sin interfaz ni reloj propio, que recibe comandos con marca de tiempo (jugar carta, reponer, cantar Chin, usar power up) y los resuelve en orden estricto de llegada: el primero válido se aplica y el segundo se rechaza. La interfaz y los rivales controlados por la máquina solo emiten comandos y dibujan el estado resultante; nunca modifican la mesa por su cuenta.

Lo elegimos frente a poner las reglas dentro de los componentes de pantalla porque es lo único que permite pasar a online sin reescribir el juego: el mismo flujo de comandos puede arbitrarse en un servidor, con el cliente prediciendo su jugada y revirtiéndola si perdió la carrera.

## Consequences

- El motor se escribe en TypeScript para la primera versión, que no tiene servidor.
- Las reglas se verifican con escenarios en un formato neutro (estado inicial, comandos, resultado esperado) que no dependen de TypeScript, para poder validar con ellos un port a otro lenguaje.
- El azar del motor sale de una semilla, de modo que una partida se puede reproducir a partir de su semilla y su lista de comandos.
