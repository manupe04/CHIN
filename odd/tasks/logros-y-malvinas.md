# Power ups to choose, Logros and the Islas Malvinas

Objective: five changes the owner asked for after playing: a cleaner card of each power up, a Escudo with a limit, power ups that can be chosen, a section of Logros and a seventh Región in La Vuelta.
Branch: `feature/logros-y-malvinas`. Delivery strategy: `exception-ok`, as in `the-other-regions.md`. Test runner: `npm test`, `npm run check`, `npm run build`.

## Specs

- **S1** "Este texto abajo de los powerups, quiero que lo saques, claramente no suma nada a la informacion de la carta": the line "Ataque. Perjudica al Rival." under the name goes, for the eight power ups and in both languages. The tag of the list still tells the kind.
- **S2** "El powerup del escudo quiero que le pongas un cooldown de 15 segundos, que no sea infinito [...] pero que se pueda seguir rompiendo con la estocada y eso": the Escudo del Mozo lasts 15 seconds. An Estocada or a Chin still ends it before. Its icon on the table counts down like the others.
- **S3** "Quiero que a partir de ahora el usuario pueda elegir los powerups para poder jugar, pero que tambien este la opcion de que se elijan aleatoriamente." In the Partida suelta and in La Vuelta. Assumptions: up to three; those left out are dealt at random; none chosen is all at random, as until now; the Rival always gets theirs at random; what was chosen is remembered.
- **S4** "Me gustaria añadir una seccion de trofeos o medallas o logros por jugar en offline y posteriormente en online, una seccion de logros, como logros ocultos." A section of Logros, some hidden until they are won. Offline now; there is no online yet.
- **S5** "quiero agregar una nueva seccion para "La Vuelta" la cual sea jugar en las islas malvinas": assumption, a seventh Región after Patagonia, with everything the others have: cast, Mozo, Bodegón, prizes, place in the map.
- **S6** "ademas de crear personajes castellanos o parodias de latinos, puedas agregar algunos que sean medios ingleses y que jueguen con esa idea, tanto las historias como demas".
- **S7** Assumption: the humour comes from customs and from mixing both languages. Nothing about the war, its fallen or real people, and no flags or crests.

## Tasks

- [x] T1  Power up card. S1. inline. Commit: `feat(powers)`
- [x] T2  Escudo of 15 seconds. S2. inline. Commit: `feat(powers)`
- [x] T3  Choosing the power ups. S3. inline. Commit: `feat(powers)`
- [x] T4  Logros: rules, saving, screen and notice. S4. inline. Commit: `feat(logros)`
- [x] T5  Malvinas: cast, copy, map and prizes. S5 S6 S7. inline. Commit: `feat(vuelta)`
- [x] T6  Art of the Bodegón of Malvinas. S5 S7. delegated (parallel drawing). Commit: `feat(vuelta)`
- [x] T7  Art of the Logros and of the prizes. S4 S5 S7. delegated (parallel drawing). Commit: `feat(vuelta), feat(logros)`

## Log

- **L1** (2026-12-30) Original request: "Cambios:

  - [Image #1] Este texto abajo de los powerups, quiero que lo saques, claramente no suma nada a la informacion de la carta, se deduce jugando.
  - El powerup del escudo quiero que le pongas un cooldown de 15 segundos, que no sea infinito, ya que sino no tiene sentido que sea infinito, pero que se pueda seguir rompiendo con la estocada y eso.
  - Quiero que a partir de ahora el usuario pueda elegir los powerups para poder jugar, pero que tambien este la opcion de que se elijan aleatoriamente.
  - Me gustaria añadir una seccion de trofeos o medallas o logros por jugar en offline y posteriormente en online, una seccion de logros, como logros ocultos.
  - Aparte, quiero agregar una nueva seccion para "La Vuelta" la cual sea jugar en las islas malvinas. Para ello quiero que tambien, ademas de crear personajes castellanos o parodias de latinos, puedas agregar algunos que sean medios ingleses y que jueguen con esa idea, tanto las historias como demas."

  The image shows "Ataque. Perjudica al Rival.".
- **L2** Baseline at ca1f1ea: 816 tests, 0 type errors. With the type check running at the same time 5 tests failed; those files pass on their own.
- **L3** T2 and T3: six tests written first and seen failing, then passing. The bot keeps its Escudo until the Montones have six cards, or it would waste the 15 seconds.
- **L4** T4: 20 Logros, 8 of them hidden. Those already earned by an older save are given without a notice. Saved in this device only.
- **L5** T5: Malvinas opens after Patagonia, so a save with the six Regiones won finds a new one. 56 Rivales in all. Prizes: a bowler hat, the light blue Dorso and the picture of a penguin.
- **L6** Seen in the build at seven sizes, from 667 x 320 to 1920 x 970. It showed and fixed: Empezar pushed off the screen beside Cambiar, the map screen 8 px too tall on the shortest phone, and the thirteenth hat falling off Personalización.
- **L7** Checks: 878 tests pass, 0 type errors, the build finishes. Not tried on a real phone.
- **L8** `test:` two tests went past their 5 seconds when the whole suite ran. One made an assertion per pixel and now makes one for all the cards; the other exports the art for real and has 30 seconds. After that `npm test` passes whole: 878.
- **L9** Native assessment of the branch: medium, `under_budget`, no review due.
- **L10** (2026-12-31) "quiero que vuelvas a hacer la forma de las malvinas para el mapa [...] no tiene ni la silueta para nada", with an outline of the islands as reference. Redrawn by hand from it at 64 px wide instead of 34: Gran Malvina, Soledad with Lafonia, the strait between them and five smaller islands. Three waves went to make room. 878 tests pass; seen at 1366x650, 844x390 and 740x304.
- **L11** (2026-12-31) "Como las hiciste, estan muy grandes, las achicaria un poco de tamaño": the same outline a quarter smaller, 48 px wide. 878 tests pass.
- **L12** 2026-12-31, owner: "Quiero que rediseñes minuciosamente los logros, se ven muy berretas, es decir falsos o mal hechos. La estrella esta muy mal hecha por ejemplo, las barajas tambien. Utiliza Pixelorama para cambiarlos y delega la actividad en subagentes." The 21 caps are drawn again at 48 x 48, each with its layers in Pixelorama. The handshake became a passport with stamps, and a Logro still to be won is shown in grey. Five subagents drew 19 motifs; the parent drew the cap, the star, the question mark and the final cards, and sent ten back. Sheet: `design/pixel/shots/logros.png`. Seen in the game at 640x320, 844x390, 1180x820 and 1440x900.
