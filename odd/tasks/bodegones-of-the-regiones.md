# A Bodegón for each Región

Objective: each of the five Regiones after Buenos Aires gets a Bodegón of its own, drawn as `.pxo` that the owner can edit in Pixelorama.
Branch: `feature/la-vuelta`. Delivery strategy: `exception-ok`, as in `the-other-regions.md`. Test runner: `npm test`, `npm run check`, `npm run build`.

## Specs

- **S1** "hacé un Bodegón propio para cada región": Pampa y Centro, Litoral, Cuyo, Noroeste and Patagonia. The one of Buenos Aires stays as it is.
- **S2** "Utiliza pixelorama, no te olvides": every piece has its `.pxo` in `design/pixel/sources/bodegones/<región>/`, with named layers, and `npm run bodegones` writes the PNGs.
- **S3** "delega en subagentes la creacion para cada uno o lo que veas necesario": one drawing agent for each Región, each in its own folder; the parent owns the code and git.
- **S4** Assumption: the Bodegón is seen when the Mozo opens and closes the Región, with the picture of its prize once won. Its wall colours follow the person through the Tabla, the duel, the Partida and the result of that Torneo. Home stays in Buenos Aires.
- **S5** Assumption: the same Mozo attends all of them (`GLOSSARY.md`: he goes along with the person).

## The kit (for whoever draws)

Eleven pieces for each Región. Names and sizes are in `KIT`, `src/ui/scene/bodegones.ts`.

| Piece | Canvas | What to mind |
| --- | --- | --- |
| `wall` | 48 x 48 | Tile, no empty pixels, repeats both ways with no seam. Quiet: only tones close to the second colour of `wall` in `BODEGONES`, no strong lines, since a title is written over it |
| `counter` | 48 x 64 | Tile sideways, no empty pixels. Row 0 outline; rows 1 to 11 the top, seen from a little above, where bottles stand (light, quiet); rows 12 to 15 its edge and shadow; from 16 down the front. Often only the first 28 to 45 rows are seen |
| `stool` | 48 x 60 | Same place and proportions as `design/pixel/sources/bar/stool.pxo`; in the game only the seat, the first 20 rows, is seen |
| `centre` | 56 x 72 | The big thing of the cabinet. It fills the canvas and stands on the last row |
| `banner` | 32 x 48 | Hangs from row 0. It sways cut in three (rows 0 to 14, 14 to 32, 32 to 48) moved 1 or 2 pixels sideways, so nothing thin and straight should cross rows 14 and 32 |
| `shelf-a` `shelf-b` `shelf-c` | 26 x 58 | Things of the shelf, different in silhouette and colour, 20 to 26 wide, standing on the last row |
| `bottle` | 26 x 58 | The bottle or jug on the counter |
| `drink` | 24 x 40 | What is drunk, served, on the last row |
| `snack` | 40 x 30 | What is eaten, on the last row |

Style: the one of `sources/bottles`, `sources/bar` and `sources/wall`. One pixel outline of `#1a100c`, light from the top left, three to five flat tones for each material, dithering only in large areas, no antialiasing and no half transparent pixels, colours of `src/styles/tokens.css` section 3 where they serve. No brands, logos, real people or crests. No sacred or indigenous symbols used as decoration; ordinary crafts are fine.

| Región | Place | Wall | Counter and stool | Centre | Banner | Shelf a, b, c | Bottle, drink, snack |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `pampa-centro` | An old pulpería by the road | Worn plaster with a few bare bricks | Painted boards, green, with iron rings; seat of cowhide | A criolla guitar on its stand | A coiled lasso with a horseshoe | Jar of dulce de leche; ginebra in a clay bottle; enamel coffee pot | A bottle of sidra; a glass of fernet with foam; board of salame, cheese and bread |
| `litoral` | A quincho by the river | Upright canes | Red stone slabs under a lapacho top; seat of woven palm | A chamamé accordion | A carved wooden surubí on a rope, over a small net | Bag of yerba; thermos; jar of honey | Glass jug of tereré with mint; guampa with its bombilla; basket of chipá |
| `cuyo` | The cellar of a winery | Rounded cellar stones | Barrel staves with iron hoops; seat of a barrel lid | A big barrel with its tap | A bunch of grapes with vine leaves | Demijohn in wicker; olive oil; jar of olives | White wine; penguin jug, the pingüino; plate of empanadas |
| `noroeste` | A peña in the hills | Adobe with straw | Adobe with a woven striped runner over the edge; seat with woven stripes | A bombo legüero | A string of drying red peppers | Clay jug; a charango; jar of cayote in syrup | Torrontés; clay cup; tamales in their husk |
| `patagonia` | A general store by the sea | Upright corrugated metal sheets | River stones under a zinc top; seat of sheepskin | A salamandra stove, lit | A ship's lantern | Tea tin; raspberry jam; small calafate liqueur | Craft beer; a cup of tea on its saucer; slice of Welsh cake on a plate |

## Tasks

- [x] T1  Kit, colours, exporter and preview. S2. inline 91d79f4
- [x] T2  Pampa y Centro. S1 S2. delegated (parallel drawing) 46d0510
- [x] T3  Litoral. S1 S2. delegated 46d0510
- [x] T4  Cuyo. S1 S2. delegated 46d0510
- [x] T5  Noroeste. S1 S2. delegated 46d0510
- [x] T6  Patagonia. S1 S2. delegated 46d0510
- [x] T7  The scene and the colours in the game. S4 S5. inline 46d0510

## Log

- **L1** (2026-12-29) Original request, answering "¿Querés que lo próximo sea darle a cada una su propio Bodegón?": "Sí, hacé un Bodegón propio para cada región. Utiliza pixelorama, no te olvides, delega en subagentes la creacion para cada uno o lo que veas necesario"
- **L2** The one open Pixelorama was in use by another session, with its own files open, and its commands act on the active canvas. So the agents write Pixelorama projects with `design/pixel/tools/pxo.mjs`, which does not touch that window.
- **L3** Five drawing agents (Sonnet, medium), 55 pieces. The parent looked at every one and redrew the guampa of the Litoral, which looked like a boot.
- **L4** The other session had saved nothing in Pixelorama for two and a half hours, so one piece of each Región was opened there: all five open with their named layers. The other 50 come out of the same writer and were not opened one by one. The window was left as it was.
- **L5** RED before GREEN for the kit and the colours. 811 tests pass, 0 type errors, the build finishes. In a run with three browsers open, 4 tests failed; those files pass alone. Seen over a build, in Spanish: the opening and the closing of the six Regiones at 667x320, 740x304, 832x360, 932x430, 1024x600, 1366x650 and 1920x970, and the Tabla, duel and Partida of some. Under 740 px wide the drink stays out, for lack of room. Not tried on a real phone.
- **L6** (2026-12-30) After seeing them: of the picada, "se ve medio rara la verdad"; of the mate, "esta como descentrado"; of the tap of the barrel, "tenes que hacerla mirando de frente, pero el resto lo veo bien". The three were redrawn on the same canvas. 811 tests pass, 0 type errors, the build finishes. Seen in the sketch of the exporter, not in the running game.
