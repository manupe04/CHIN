# Phone fit, Región first and the profile of the Rivales

Objective: apply what the owner found when testing La Vuelta on phones, and define the profile of the Rivales.
Branch: `feature/la-vuelta`. Delivery strategy: `exception-ok`, as in `la-vuelta-buenos-aires.md`. Test runner: `npm test`, `npm run check`, `npm run build`.

## Specs

- **S1** Welcome of the tutorial. Owner, about "7 lessons: 6 basic ones and 1 optional on power ups. Leave whenever you like.": "Esta parte del texto hay que sacarla, esta de mas. Dejar solo la parte de arriba."
- **S2** "Hay que ajustar correctamente, para todos los tipos de dsipositivos como se ve el juego". On a Samsung Galaxy A55 (reproduced at 832x360) it must look as good as on an iPhone 16 (852x393): nothing on top of the title, and no poorer version of a screen for a few pixels of height. Checked from 667x320 to 932x430, and on a computer, in both languages.
- **S3** La Vuelta. "primero elegir la region y luego ver la tabla"; the reason is "Siento que asi esta todo muy chiquito". Two screens: the Regiones, then the Tabla of the chosen one. This replaces the arrows on the board (S7 of `la-vuelta-buenos-aires.md`).
- **S4** Profile. "Hay que poner un apartado para ver digamos el "perfil" de cada rival ficticio creado, estaria bueno poder crear alguno, debatamos con grill-with-docs que deberia de poner para que quede bien y tampoco sea super largo." It covers the 10 Rivales that exist; a person never creates one (L6). Content in L7. It opens by tapping the Rival: in the Tabla (row, next Rival or Campeón) and in the Partida suelta, where "Desafiar" is inside the profile. All of them can be read from the start.

## Tasks

- [x] T1  Welcome text and phone fit. S1 S2. inline 2f5a209
- [x] T2  Región first, then the Tabla. S3. inline 7bbd328
- [x] T3  Interview about the profile, then the profile itself. S4. inline f0be48e

## Log

- **L1** (2026-12-29) Original request: "Cambios a realizar: - Esta parte del texto hay que sacarla, esta de mas [Image #1] . Dejar solo la parte de arriba. - Hay que ajustar correctamente, para todos los tipos de dsipositivos como se ve el juego, asi se ve por ejemplo en un Samsung Galaxy A55 [Image #2] No se ve tan bien como se ve en un iPhone 16 [Image #3]. Hay que ver como se ajusta eso en general. - Siento que lo mejor en esta parte, primero es eleji la seccion, y luego ver la tabla [Image #4] Siento que asi esta todo muy chiquito, por ende primero elegir la region y luego ver la tabla siento que puede quedar incluso mejor - Hay que poner un apartado para ver digamos el "perfil" de cada rival ficticio creado, estaria bueno poder crear alguno, debatamos con grill-with-docs que deberia de poner para que quede bien y tampoco sea super largo. Estuve probando y la verdad que se ve muy bien, pero hay que aplicar esos cambios que te digo."
- **L2** Baseline at 44a7408: 646 tests pass, 0 type errors.
- **L3** Cause of S2: several screens drop to a poorer layout under 380 px of height (a few at 360), and an A55 is right under that line while an iPhone 16 is over it. On the welcome, the name tag of the Mozo covers the title by 7 px at 360 and by 3 px at 393.
- **L4** The threshold went down from 380 to 350 px of height. The Tabla shows its eight rows without scrolling from 360 px up; lower than that it scrolls. No RED test: these are layout changes and the project has no browser runner, so they were measured in Chromium (overflow, clipping and the gap under the title) and looked at.
- **L5** Checks at 7bbd328: 645 tests pass (one covered the removed text), 0 type errors, the build finishes. Captures at 667x320, 667x375, 740x304, 780x360, 832x360, 852x393, 932x430, 1024x600, 1366x650, 1280x900 and 1920x970, not every screen at every size. Route walked in the browser: Home, map, story, Tabla, duel and back. Not tried on a real phone.
- **L6** (2026-12-29) Interview about S4, first answer: "Sí, escribamos el perfil de los 10 rivales que ya existen. El usuario nunca los va a poder crear, no tiene sentido". So S4 is the profile of the 10 existing Rivales, to be read; a person creating a Rival is out, for good. Next: what the profile says, then where it opens from.
- **L7** (2026-12-29) Second answer, to the profile of Tito shown as an example: "Sí, me cierra así, dejalo tal cual. Lo unico que si, el apodo de los rivales trata de que sea en capitalizacion, es decir que no quede "el Amarrete" sino que quede "El Amarrete" o "Amarrete"." The profile has: portrait, name, nickname, stars; trade, age and neighbourhood in one line; "Su historia", two sentences at most; "Cómo juega", the text that exists; "Punto débil", one sentence that is true to how that Rival plays in the code; "Contra vos", the record. It fits a phone without scrolling. The example of Tito is approved as written: "Kiosquero, 58 años, de Villa Crespo"; "Atiende el mismo kiosco hace veinte años y todavía anota los fiados en un cuaderno. Viene al bodegón porque jugar no cuesta nada."; "Sacale ventaja temprano: cuando va perdiendo se pone lento y se le escapan más Chines." Next: where it opens from.
- **L8** (2026-12-29) Third answer: "Sí, vamos con eso, abrilo tocando al rival". The interview is closed.
- **L9** The weak points were written from `src/bot/bot.ts` and the levels in `src/bot/rivals.ts`; changing how a Rival plays means reading theirs again. Test-first: 22 of the 23 profile tests failed before the copy existed.
- **L10** Checks at f0be48e: all tests pass, 0 type errors, the build finishes. The ten profiles fit without scrolling at 832x360 and 667x320 (es) and 740x304 (en). Navigation walked by touch in the browser. Not tried on a real phone. The other nine profiles are waiting for the owner's read.
- **L11** (2026-12-29) About the profile: "Me gusta como quedo, pero eso que usa asi de dos veces seguidas el doble punto, no queda para nada bien. habria que usar coma o punto y coma. Luego de los dos puntos no van mayusculas, se arranca con minusculas". Story, how they play and weak point have no colon of their own (a test checks it), and what follows a label starts in lower case. It replaces the colon in the approved text of Tito (L7).
