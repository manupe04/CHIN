# La Vuelta: Buenos Aires

Objective: first delivery of La Vuelta, the offline tour of Argentine Regiones: Buenos Aires complete, so the owner can test it with friends on `develop`.
Branch: `feature/la-vuelta`, from `main` (4579719). Delivery strategy: `exception-ok` (assumption: one branch holds the round, as in the earlier features; one commit per work unit). Test runner: `npm test`, `npm run check`, `npm run build`.
Vocabulary: `GLOSSARY.md`. Core rules of the Partida and the Partida clásica do not change.

## Specs

- **S1** Tabla. Eight Jugadores: the person and 7 Rivales, one Partida against each. Owner: "Sí a todo" to "3 por ganar, 0 por perder" and "1 punto si a vos te quedaban 10 cartas o menos"; "Los empates en la Tabla se definen por la Partida entre ambos". Partidas between Rivales are simulated, one round (fecha) at a time.
- **S2** A lost Partida stays lost inside its Torneo. "Cerrar la app a mitad de una Partida la deja pendiente, sin contarla como derrota."
- **S3** Final. Finishing first opens the Final against the Campeón. "Si perdés la final, reintentás solo la final." Not finishing first means playing the Torneo again. Winning the Final wins the Región.
- **S4** Buenos Aires is played with 1 Baraja, Reposición automática and Power ups. Cami and Beba are in its Tabla; Don Rufino is its Campeón.
- **S5** Five levels. Owner: "1 estrella, 2 estrellas, 3.5 estrellas, 4 estrellas y 5 estrellas". Cami 1, Beba 2, Don Rufino 3.5, Nélida Quispe "la Contadora" 4, Aurelio Paine "el Callado" 5. The 4 and the 5 play with more head, not only faster. All five are in the Partida suelta from the start; the other Rivales join it once beaten in La Vuelta.
- **S6** Estilos: about six, combinable, on top of the level.
- **S7** Map. Owner: "me encanta el diseño del mapa"; "los iconos que agregaste al mapa, yo no los pondria directamente, ni los candados"; "me gustaria que aparezca el avatar de cada rival en algun lado". Closed Regiones in shadow. Arrows on the board also change the Región. Source: `design/pixel/sources/map/la-vuelta-map.pxo`.
- **S8** Home. The main button is La Vuelta, with the next Partida in view; Partida suelta is second.
- **S9** First time: the Tutorial (can be skipped), a Partida against Cami, then La Vuelta.
- **S10** Story. Each Rival has a short introduction and a line for winning and one for losing; the Mozo opens and closes the Región. Short, skippable, in Spanish and English.
- **S11** Prizes, only visual: Avatar pieces, a Dorso and an object in the Bodegón.
- **S12** Progress is saved on the device. Accounts (Google) come later, before the online; playing never needs one.

Out of scope: the other five Regiones, the Desafío del día, accounts, online.

## Tasks

- [x] T0  Glossary, map source and this document. S7. inline 46afbf5
- [x] T1  Rivales: levels, Estilos, thinking, Buenos Aires cast. S4 S5 S6. inline c8babd4
- [x] T2  Torneo rules: fixture, simulated results, Tabla, Final. S1 S2 S3. inline c8babd4
- [x] T3  Saved progress and session. S2 S3 S12. inline 9eb159c
- [x] T4  Copy of the Rivales and La Vuelta. S10. inline c8babd4, 9eb159c
- [x] T5  Screens: La Vuelta, duel, result, story, Home, Partida suelta. S7 S8 S9 S10. inline 75fdbf0
- [x] T6  Prizes. S11. inline d2e66de
- [x] T7  Visual pass on the supported sizes, seam check. all 75fdbf0, d2e66de

## Log

- **L1** (2026-12-28) Original request: "quiero implementar mejoras y agregar nuevos cambios en la app, quiero que me entrevistes para que puedas darme ideas y en base a eso vayamos armando una app mejor. Ya la base del juego esta. Guarda en la memoria o glossary que tienes que usar las skills de better-*, anti-ai-slop e immpecable para la creacion de los diseños y/o wireframes, luego hacerlos en pixelorama para tener el backup a nivel de pixel art y que yo lo pueda editar eso." Interview of 37 questions, closed with "Sí a todo, arranquemos con Buenos Aires".
- **L2** Baseline at 4579719: 606 tests pass, 0 type errors.
- **L3** Prizes reuse art that existed unused: the green Dorso (`px-back-verde`) and `design/pixel/sources/wall/frame-obelisco.pxo`. Only the Avatar piece is new.
- **L4** Rival ids `valentin`, `roxy`, `alistair` stay: saved Historiales use them.
- **L5** Checks at d2e66de: 646 tests pass, 0 type errors, the build finishes. One run of the suite, at the same time as a build and two browsers, hit the 5 s limit in the first test of `vuelta.test.ts`; alone it takes 149 ms and the next full run passed.
- **L6** Played in the browser with a bot in the person's seat and a fast clock: seven rounds of the Torneo with one narrow loss (+1), a lost Final and its retry offered, a won Final, the Mozo's closing and the prizes. Leaving halfway keeps the Partida pending.
- **L7** Captures: the map, story and prizes at 667x320, 844x390 (en), 1536x729 and 1920x970 (en), with no overflow. Not tried on a real phone.
- **L8** Next: push and pull request to `develop`, both decided by the owner; then the other five Regiones.
- **L9** An independent verifier (S1-S12) found one regression: "Cambiar de Rival" was missing from the result of a Partida suelta until La Vuelta was opened. Now only the Partida after the tutorial leads to La Vuelta; both paths checked in the browser. 646 tests pass, 0 type errors, the build finishes.
- **L10** Open for the owner: leaving from the pause menu also keeps a Partida of the Torneo pending, so a losing one can be played again. S2 only names closing the app.
