# The other five Regiones, and a Partida suelta for 48 Rivales

Objective: make the five Regiones that are missing, each with its own cast, after changing how a Rival is picked in the Partida suelta.
Branch: `feature/la-vuelta`. Delivery strategy: `exception-ok`, as in `la-vuelta-buenos-aires.md`. Test runner: `npm test`, `npm run check`, `npm run build`.

## Specs

- **S1** Picker of the Partida suelta. Owner: "hay que rediseñar como se va a ver la pantalla de desafio individual por rival, ya que el formato carrusel no es bueno para cuando ghay muchos personajes para desafiar". Approved proposal (L2): the six Regiones as tabs; under them the eight Rivales of the chosen one (seven of the Tabla, in order, and the Campeón), all in view without scrolling.
- **S2** Tapping a Rival opens their profile, with "Desafiar" in it, as before.
- **S3** A Rival who can not be challenged yet is shown darkened with the note "La Vuelta". Their profile can be read and says that they have to be beaten there first.
- **S4** Nélida belongs to Noroeste and Aurelio to Patagonia, as Campeones. The five Rivales of the Partida suelta stay available from the start.
- **S5** The screen opens at the Región the person is at in La Vuelta; coming back from a profile, at the one of that Rival.
- **S6** The Regiones are made one at a time and in order: Pampa y Centro, Litoral, Cuyo, Noroeste, Patagonia. The owner approves the eight characters of each one before they are drawn and programmed. 48 Rivales in total, 38 of them new.

## Tasks

- [x] T1  Picker by Región. S1 S2 S3 S4 S5. inline e702aff
- [ ] T2  Pampa y Centro. S6. Waiting for its cast to be approved.
- [ ] T3  Litoral. S6.
- [ ] T4  Cuyo. S6.
- [ ] T5  Noroeste. S4 S6.
- [ ] T6  Patagonia. S4 S6.

## Log

- **L1** (2026-12-29) Original request: "Vamos a crear las regiones que faltan, como esto implica crear mas personajes por region, hay que rediseñar como se va a ver la pantalla de desafio individual por rival, ya que el formato carrusel no es bueno para cuando ghay muchos personajes para desafiar"
- **L2** (2026-12-29) The proposal in S1 to S6, shown with a sketch, was answered: "Me cierra, asi que vamos".
- **L3** Baseline at aa2ddc5: 668 tests pass, 0 type errors.
- **L4** Test-first for the rules: the 4 new tests (Rivales of each Región, who can be challenged) failed before the code existed. At e702aff: 672 tests pass, 0 type errors, the build finishes. Two earlier runs of the suite passed the 5 s limit in one test of `pixel.test.ts`, untouched here; alone and in the last full run it passes.
- **L5** Measured in Chromium over a clean build, in both languages, with no scrolling or clipping: 667x320, 667x375, 740x304, 780x360, 832x360, 852x393, 932x430, 1024x600, 1366x650, 1280x900 and 1920x970. A dev server left open served the new markup with old styles, so captures are taken over a build. Not tried on a real phone.
- **L6** No new art in T1, so there is no `.pxo`: portraits, stars and tabs already existed.
- **L7** To settle in T5: Nélida shows "Campeón", the term of the glossary, and not "Campeona".
