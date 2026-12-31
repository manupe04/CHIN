# Avatar redesign

Objective: redraw every Avatar at 64 x 64 in Pixelorama, semi-realistic, with a much bigger catalogue of pieces, and give La Vuelta a collectible.
Branch: `feature/avatares-pixel-art`, from `main` (ca1f1ea). Delivery strategy: `ask-on-risk`. Test runner: `npm test`, `npm run check`, `npm run build`.
Vocabulary: `GLOSSARY.md` (Avatar, Rostro, Campera de La Vuelta, Parche).

## Specs

- **S1** Size. Avatares go from 32 x 32 to 64 x 64, and still read at the small size of the table on a phone.
- **S2** Style. Semi-realistic: human proportions, warm light from one side, volume in 4 or 5 tones, coloured outline, palette of the Bodegón.
- **S3** Regiones. Owner: "me gustaria que los personajes los crees tambien en base a las regiones en donde estan [...] que sean similes a rasgos de personas que puedas encontrar en esa region". Each Región shows a mix of people, guided by the city, surname, age and trade of each Rival. Trade and climate show in clothes and skin; no typical costumes. Faces are not named by origin and all are offered to the person.
- **S4** Scope: the 48 Rivales, the Mozo and the Parroquiano. Each Rival keeps their identity.
- **S5** Rostro: 12 whole faces, six feminine and six masculine, two young, two adult and two older in each group. Owner: "que fueran todos rostros reconocibles de mayores de edad (+18) tanto femeninos como masculinos".
- **S6** The single Extra splits into Anteojos, Barba y bigote, and Accesorio, which can be combined.
- **S7** The person can choose clothes and their colour. The Mozo's jacket stays his.
- **S8** Saved Avatares are kept: every old piece becomes its new version, and prizes already won are kept.
- **S9** Catalogue: 12 Rostros, 10 skins, 10 hair colours, 10 cloth colours, and
  - Pelo (16): calvo, rapado, engominado, corto con raya, jopo, rulos cortos, afro, entradas, carré, ondas, rodete, largo lacio, largo con rulos, trenza, dos trenzas, cola de caballo.
  - Sombrero (12, plus the 6 prizes): boina, gorra, gorro de lana, vincha, paja, visera, pañuelo en la cabeza, piluso, gorra de colectivero, casco de moto, sombrero de ala ancha, flor en el pelo.
  - Anteojos (6): redondos, cuadrados, ojo de gato, de sol, aviador, de leer en la punta de la nariz.
  - Barba y bigote (8): bigote fino, bigotón, manubrio, barba de días, candado, barba corta, barba larga, patillas.
  - Accesorio (10): aros, argollas, pañuelo al cuello, escarbadientes, bufanda, collar, cadenita, auriculares, lápiz en la oreja, curita.
  - Ropa (10): camisa, buzo, cardigan, chaleco, delantal, remera, camiseta a rayas, pulóver, campera de jean, poncho.
  - Fondo (12, plus 6 prizes): the six of today, azulejos, estantería, ventana de noche, pizarrón, empapelado, fileteado.
  No brands, clubs or real crests.
- **S10** Prizes. Winning a Región also gives a landscape Fondo: Obelisco, molino, Cataratas, Aconcagua, cerro de colores, faro. The hat, the Dorso and the picture stay.
- **S11** Campera de La Vuelta. Owner: "como si fuera el guante del infinito de thanos de avengers que tiene 6 gemas". The first Torneo gives the jacket; each Torneo sews its Parche: Obelisco, molino, yacaré, racimo, cardón, ballena. With all six, collar and zips turn gold. The prize screen shows the new Parche and the missing ones as empty silhouettes. Whoever already won Regiones gets theirs without playing again.
- **S12** Personalización: eight tabs, Rostro, Pelo, Barba, Sombrero, Accesorios, Ropa, Fondo, Dorso. Colours are a row of swatches inside their tab. If the options do not fit, only that panel scrolls; the portrait is always in view.
- **S14** The Malvinas, seventh Región (merged from `feature/logros-y-malvinas`), follow the same rules: 8 more Rivales (56), the Bombín at 64 x 64, the Fondo of the islands and a seventh Parche, the penguin. Assumption: S10 and S11 now read seven where they said six.
- **S13** First, three samples in Pixelorama (Rosa Mamani, Oscar Krause and the Parroquiano), shown big and at table size. Stop there until the owner approves.

## Tasks

- [x] T1  Three samples. S1 S2 S3 S13. inline 126d451, approved in L4
- [x] T2  Pieces in Pixelorama and their export. S2 S5 S9 S10 (art). inline, extended in 3e39a24
- [x] T3  Recipe, layers and migration of saved Avatares. S1 S6 S7 S8. inline 1ceedf9
- [x] T4  The 56 Rivales, the Mozo and the Parroquiano. S3 S4 S14. inline 1ceedf9
- [x] T5  Campera de La Vuelta, Parches and landscape Fondos. S10 S11 S14. inline 3e39a24 1ceedf9
- [x] T6  Personalización. S7 S12. inline 1ceedf9

## Log

- **L1** 2026-12-30, owner: "Crea un nuevo workspace con base en main, para poder rediseñar a los avatares en pixel art. La idea es que los dibujes un poco mejor de lo que estan, mejorando la forma, realizmo, trasos, etc. Para eso usa Pixelorama. Lo que quiero además, es que agregas más accesorios, tipos de rostro, de piel, de pelo, fondos, etc."
- **L2** 2026-12-30: three rounds of questions settled the specs above. Owner closed them with "Sí a todo, arrancá con los tres retratos de muestra".
- **L3** 2026-12-30: T1 drawn, waiting for the owner's approval. Sources in `design/pixel/sources/avatars/samples/`, one layer per piece; comparison in `design/pixel/shots/avatar-samples.png`. The saved files were read back and match the drawings. Against today: Rosa and the Parroquiano have lighter skin, Rosa has no neckerchief, Oscar's beret is blue instead of brown and he has no tie. At the table's 32 CSS px the 64 grid is exact on 2x screens, uneven on 3x and loses detail on 1x.
- **L4** 2026-12-31, owner: "Sí, apruebo el estilo, hacé las 100 piezas".
- **L5** T2: 99 pieces in eight `.pxo` (12 Rostros, 16 Pelos, 12 + 6 Sombreros, 6 Anteojos, 8 Barbas, 10 Accesorios, 10 Ropas and the jacket of the Mozo, 12 + 6 Fondos) and 10 colours each of skin, hair and cloth. `npm run avatares` reads them back; its 127 layers match the drawings pixel by pixel. Sheet: `design/pixel/shots/avatar-catalogue.png`. The game still loads the old `pieces.svg`: T3 connects `pieces.json`, and then the old `hat-*.pxo` and `npm run premios` for hats go away.
- **L6** 2026-12-30, owner sent back the list of what was missing: "1. Conectar las piezas al juego y convertir los Avatares ya guardados. 2. Rearmar los 48 Rivales, el Mozo y el Parroquiano según su Región. 3. Dibujar la Campera de La Vuelta con sus seis Parches. 4. Rehacer la pantalla de Personalización."
- **L7** Decisions. `feature/logros-y-malvinas` was merged here (no conflicts) because it adds a seventh Región with its own Rivales and hat. A saved Avatar carried `v: 2` (replaced in L9); without it, it is translated once by meaning (Bob to Carré, the Extra to its own place, the shirt keeps the colour it had). The Parches are never saved in the Avatar: they come from the Regiones won, so whoever already won some has them. The portrait is a canvas: at sizes where an art pixel is a fraction under 3 screen pixels the browser blends it, so the eyes do not go missing on the table. Only a Campeón has the landscape of the Región behind. The old 32 x 32 art (`pieces.svg`, `hat-*.pxo`, the fixed portraits) is gone; `npm run premios` exports only the pictures.
- **L8** 2026-12-31 checks: 890 of 890 tests, svelte-check with 0 errors and 0 warnings, build without errors, and the export gives the same files from the `.pxo`. One test of `vuelta.test.ts` timed out once while svelte-check ran at the same time; alone it takes 0.5 s and the whole suite passes.
- **L9** 2026-12-31, independent check of S1 to S14: no blockers; 606,528 old recipes translated without a mismatch. Fixed from its notes: production and `/dev/` share the saved data, and the older version would have broken a new Avatar, so the new one is saved as `avatar64` and the old one stays untouched, without `v`; old skins 2 to 5 go to the nearest tone; the catalogue sheet hid two pieces. Afterwards 890 of 890 tests, svelte-check and build pass, and the code of 0a8ce7f and this one took turns over the same saved data without losing either Avatar.
- **L10** 2026-12-31, native review of 0a8ce7f..ef4e039 in three slices, the generated art left out for its size: data and recipe, screens and Rivales, tools and docs, all approved without blockers. Owner: "Sí, corregí esos cuatro puntos y armá el PR". Fixed: the felt of a Parche is now what its comment says, the guide names the `parches` list, a test covers the Parches that reach the Avatar, and an unused text is gone.
- **L11** 2026-12-31, owner, on `feature/avatares-accesorios` from `develop`: "Utilizando esta paletas de colores, quiero que rediseñes lo que seria el accesorio del palito y lo hagas un cigarillo", "La rosa, quiero que la cambies, porque no queda bien puesta en la cabeza/rostro de ningun personaje", "Los parches hacelos de nuevo en resolucion de 64x64, quedaron muy chicos y no se entienden nada, los de la campera tampoco, no se si es buena idea hacer una campera o algo mas que quede mejor, capaz que algun color o algo representativo". Done: `escarbadientes` is now `cigarrillo` (a saved one is translated), the rose sits over the ear, the Parches are 64 x 64 in two layers, and the Campera wears a band of colour per Parche instead of small drawings. The star of the full Campera is gone; collar and zip still turn gold. The prize screen shows the new Parche large, beside the seven.
- **L12** 2026-12-31, owner: "Estuve cambiando algunos fondos, cabezas de personas, etc para que se vean mejor, pudes actualizar todo lo que tenga que ver con avatares y demas, para que use los nuevos". The owner's drawings came from the uncommitted `.pxo` of the worktree `feature-avatares-pixel-art`: `rostros`, `pelo`, `barba`, `anteojos` and `fondos` whole, and from `accesorios` the cadenita, auriculares, lapiz and curita; the cigarette of L11 stays in place of their toothpick. Sheets of the catalogue and the Rivales drawn again.
- **L13** 2026-12-31, owner, about the options of Personalización: "Esta seccion se ve mal en computadora y en celular, se corta las partes, ponlo bien para todos los dispositivos". Every option shows the whole 64 x 64 Avatar now: 128 px on a computer or tablet, 64 px on a phone, and 96 px for clothes where the height allows it.
