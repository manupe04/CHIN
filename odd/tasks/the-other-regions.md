# The other five Regiones, and a Partida suelta for 48 Rivales

Objective: make the five Regiones that are missing, each with its own cast, after changing how a Rival is picked in the Partida suelta.
Branch: `feature/la-vuelta`. Delivery strategy: `exception-ok`, as in `la-vuelta-buenos-aires.md`. Test runner: `npm test`, `npm run check`, `npm run build`.

## Specs

- **S1** Picker of the Partida suelta. Owner: "hay que rediseñar como se va a ver la pantalla de desafio individual por rival, ya que el formato carrusel no es bueno para cuando ghay muchos personajes para desafiar". Approved proposal (L2): the six Regiones as tabs; under them the eight Rivales of the chosen one (seven of the Tabla, in order, and the Campeón), all in view without scrolling.
- **S2** Tapping a Rival opens their profile, with "Desafiar" in it, as before.
- **S3** A Rival who can not be challenged yet is shown darkened with the note "La Vuelta". Their profile can be read and says that they have to be beaten there first.
- **S4** Nélida belongs to Noroeste and Aurelio to Patagonia, as Campeones. The five Rivales of the Partida suelta stay available from the start.
- **S5** The screen opens at the Región the person is at in La Vuelta; coming back from a profile, at the one of that Rival.
- **S6** The five Regiones, eight Rivales each (L8): 48 in total, 38 of them new. Owner: "Me gustaría que pongas lo mismo que capaz para todos, ocho o por ahí varíes un poco más".
- **S7** The background of each Rival in the picker is the chalkboard of the menu of Home: "Yo pondría como si fuera el pizarrón que está en los botones del principio para elegir".
- **S8** Nicknames: "que no siempre sea tipo el fernetero, la flojera, el rayo, sino que sea tipo, no sé, rayo, puntual". None that may offend.
- **S9** Levels: "que siga una especie de distribución normal", with "jugadores de 5 estrellas, 4 estrellas en casi todos". Each one keeps a level and a way of playing.
- **S10** Nicknames with and without "El" or "La", in balance: "utiliza una especie de distribucion normal para ello, para que no queden muchos con esos apodos, ni muy pocos" (L12).
- **S11** Prizes of each Región: "Sí, seguí con los premios de cada región". The same three as Buenos Aires: a hat, a Dorso and a picture for the Bodegón.

## Tasks

- [x] T1  Picker by Región. S1 S2 S3 S4 S5. inline e702aff
- [x] T2  Pampa y Centro. S6 S8 S9. inline aad93d5
- [x] T3  Litoral. S6 S8 S9. inline aad93d5
- [x] T4  Cuyo. S6 S8 S9. inline aad93d5
- [x] T5  Noroeste. S4 S6 S8 S9. inline aad93d5
- [x] T6  Patagonia. S4 S6 S8 S9. inline aad93d5
- [x] T7  Chalkboards in the picker. S7. inline aad93d5
- [x] T8  Balance of the nicknames. S10. inline e6c54ee
- [x] T9  Prizes of the five Regiones. S11. inline 1cab432

## Log

- **L1** (2026-12-29) Original request: "Vamos a crear las regiones que faltan, como esto implica crear mas personajes por region, hay que rediseñar como se va a ver la pantalla de desafio individual por rival, ya que el formato carrusel no es bueno para cuando ghay muchos personajes para desafiar"
- **L2** (2026-12-29) The proposal in S1 to S6, shown with a sketch, was answered: "Me cierra, asi que vamos".
- **L3** Baseline at aa2ddc5: 668 tests pass, 0 type errors.
- **L4** Test-first for the rules: the 4 new tests (Rivales of each Región, who can be challenged) failed before the code existed. At e702aff: 672 tests pass, 0 type errors, the build finishes. Two earlier runs of the suite passed the 5 s limit in one test of `pixel.test.ts`, untouched here; alone and in the last full run it passes.
- **L5** Measured in Chromium over a clean build, in both languages, with no scrolling or clipping: 667x320, 667x375, 740x304, 780x360, 832x360, 852x393, 932x430, 1024x600, 1366x650, 1280x900 and 1920x970. A dev server left open served the new markup with old styles, so captures are taken over a build. Not tried on a real phone.
- **L6** No new art in T1, so there is no `.pxo`: portraits, stars and tabs already existed.
- **L7** Settled in T5: Nélida and Doña Irma are "Campeona" (`champion` in their copy).
- **L8** (2026-12-29) Answer to the cast of Pampa y Centro: "Bien, para este caso lo que yo haría es que. Me gusta como está diseñada la forma. Yo pondría como si fuera el pizarrón que está en los botones del principio para elegir. Bueno, el background de cada uno de los personajes que está en el desafío tipo individual los pondría así. Luego ya te digo que puedes empezar a crear los personajes. Intenta de variar un poco con los nombres, como que no siempre sea tipo el fernetero, la flojera, el rayo, sino que sea tipo, no sé, rayo, puntual. Pongan un apodo, no sé, el turco. O por ejemplo cabeza o negro o algo así. Bueno, capaz evitemos esas palabras porque no, tipo negro, porque puede ser bastante ofensiva y hay gente que se enoja. Pero bueno, nada, cambiar esas cosas. Luego te permito que creas justamente los personajes para el resto de los torneos. Puede variar en la cantidad de jugadores, como no. No sé, en el norte puedes poner más, menos jugadores. Me gustaría que pongas lo mismo que capaz para todos, ocho o por ahí varíes un poco más. Así que fíjate y puedes empezar a crearlo. Y bueno, respeta eso del nivel, cómo se juega. Variar un poco, pones jugadores de 5 estrellas, 4 estrellas en casi todos. O sea, pon jugadores también más o menos de 2 estrellas, 3 estrellas, más o menos tipo como que siga una especie de distribución normal, ¿no? Que haya jugadores que no haya jugadores malos, haya jugadores más o menos normales y jugadores tipo de 5 estrellas. Eh y listo." It replaces the approval Región by Región of the first S6.
- **L9** Eight everywhere: the Tabla is a round robin of seven rounds, and eight is what the picker and the Tabla show without scrolling. Levels: 1 (1), 1.5 (3), 2 (7), 2.5 (9), 3 (12), 3.5 (8), 4 (5), 5 (3). Buenos Aires stays as it was, the easy one to start with.
- **L10** Assumption: every Región is played with 1 Baraja, Reposición automática and Power ups, as Buenos Aires. Not made, for the owner to decide: a Bodegón of its own for each new Región, and different rules. The prizes came in T9.
- **L11** At aad93d5: 800 tests pass, 0 type errors, the build finishes. 8 tests failed before the casts existed. The Torneo of every Región can still be won after a loss (test). Measured over a build in both languages: the picker at the eleven sizes of L5, the 48 profiles at 667x320, 832x360 and 1280x900, and the stories. Not tried on a real phone.
- **L12** (2026-12-29) "Sí, seguí con los premios de cada región. Lo de los apodos, varia en la forma de escribirlos, ahora veo que usaste solo sustantivos sin el adjetivo adelante "El" o "La", para mi deberias de variar, utiliza una especie de distribucion normal para ello, para que no queden muchos con esos apodos, ni muy pocos"
- **L13** 24 of the 48 nicknames carry an article, from 3 to 5 of 8 in each Región; a test holds it. It includes Buenos Aires, where all 8 had it.
- **L14** Prizes (hat, Dorso, picture). Pampa y Centro: chambergo, mostaza, molino. Litoral: tocado de comparsa, turquesa, Cataratas. Cuyo: corona de la Vendimia, violeta, Aconcagua. Noroeste: gorro norteño, terracota, cerro. Patagonia: gorro de corderito, azul, faro. Personalización offers only what was won. The newest picture hangs beside the Mozo; the older ones show where the screen is wide enough.
- **L15** RED before GREEN in both tasks. 803 tests pass and 0 type errors. Measured over a build: the won story of the six Regiones, the hats and the Dorsos at 667x320, 740x304, 832x360, 932x430, 1024x600, 1366x650 and 1920x970; the picker and the 48 profiles again at 667x320, 740x304 and 1024x600. Not tried on a real phone.
