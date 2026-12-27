# Power ups in pixel art, animated and editable in Pixelorama

Objective: redesign the eight power ups and their animations (chosen, used, spent, recovered) in the project's pixel art, with Pixelorama files as the source.
Branch: `feature/power-ups-pixel-art`, with `feature/landscape-layout` (9a55347) merged in at c72694e. Delivery strategy: `exception-ok` (assumption: same rule as the earlier rounds). Test runner: `npm test`, `npm run check`, `npm run build`.

## Specs

- **S1** User: "cambiar el diseño de los power ups como sus animaciones al momento de ser seleccionados, usados y demas". Icons and frame are redrawn; there is an animation for chosen, used, spent and recovered.
- **S2** User: "que adoptes el estilo de pixel art que estamos usando en todo el poryecto, para eso puedes fijarte en los ADR". Follow `design/pixel/DESIGN.md`, ADR 0005 (whole multiples only) and the palette of `src/styles/tokens.css`. The traditional deck and the CHIN button are the quality bar.
- **S3** User: "utiliza las skills de better-*, anti-ai-slop e immpecable en cada caso que las necesites".
- **S4** User: "delega cada actividad en subagentes, en opus 5.6 medium effort".
- **S5** User: "lo pases a un archivo de pixelorama ya que ahi tengo las cosas hechas de pixel art y puedo editar las cosa sino me gustan". The `.pxo` is the only source: editing one and running `npm run powerups` updates the game, timing included.

## Contract

**Sources**, in `design/pixel/sources/powerups/`, Pixelorama 1.2.5 format (`pxo_version` 8), named layers, animation tags, a duration per frame:

| File | Canvas | Tags |
| --- | --- | --- |
| `<id>.pxo` | 32 x 32 | `ready` 1 frame, still. `pick` 4 to 6 frames, 250 to 400 ms: chosen or pressed, ends where `ready` begins. `spent` 1 frame: the object used up, told by its drawing. `back` 4 to 6 frames, 400 to 700 ms: it returns after a Chin, ends on `ready`. |
| `<id>-fx.pxo` | 64 x 64 (160 x 64 when it covers the Mano: `niebla`, `cerrojo`, `barajar`) | `use` 6 to 10 frames, 450 to 700 ms, centred on what it hits. `escudo-fx` also has `block`; `estocada-fx` marks its contact with `hit`. |
| `frame.pxo` | 44 x 44, art well 32 x 32 at (6, 6) | `ataque`, `defensa`, `ventaja`, `spent`, 1 frame each. The kind is told by shape as well as colour. Cut as a nine-slice with 6 px edges, so edges tile. |

ids: `estocada escudo ojo cerrojo servicio niebla espejismo barajar`.

**Exporter** `design/pixel/tools/powerups.mjs` (node, no dependencies), `npm run powerups`: reads every `.pxo` of the folder, flattens visible layers, writes `src/assets/pixel/powerups/<file>.png` (frames side by side, 1x) and `src/assets/pixel/powerups/art.json`: `{ "<file>": { "w", "h", "ms": [per frame], "tags": { "<tag>": [first, last] } } }`, 0-based and inclusive. Same input, same bytes. A test fails when the exports are older than the sources in content.

**Art rules.** Native size, palette of `tokens.css` only, opaque pixels or empty ones (no half alpha), 1 px `--ink-0` outline, light from the top left, no gradients, blur, glow or rotated pixels, no isolated specks. Readable at 32 CSS px. Each effect tells what the power up does and leaves card values readable after it.

**Motion rules.** Held frames, `steps()`. Nothing moves while idle: this is a game of speed. Use is 900 ms at most, trip included, and never delays input. Reduced motion shows the still frame of each state. The Rival's Espejismo never shows an effect.

| Power up | Object | Effect on the table |
| --- | --- | --- |
| estocada | the sword of the deck's Ace of Espadas, red ribbon | lunges into the Montón, impact, cards jump |
| escudo | the Mozo's shield: tin, with his bow tie | `use`: raised and catches the light. `block`: takes the hit, sparks |
| ojo | the Timbero's eye, a gold coin for iris | opens, looks at one Montón and the other |
| cerrojo | brass padlock | chains cross the Mano, the lock snaps shut |
| servicio | counter bell | is struck, rings, cards fly out |
| niebla | cigarette in the ashtray | smoke rolls over the Mano |
| espejismo | a card and its wavering double | the double peels off and settles as a lie |
| barajar | three cards changing places | the cards cross over each other |

Objects and tag set are the parent's proposal (assumption); the owner edits them in Pixelorama.

**Files other work is changing** (uncommitted on `feature/landscape-layout`), not to be edited here: `Customize.svelte`, `scene/BarScene.svelte`, `scene/Shell.svelte`, `screens/{Home,Options,Powers,Prep,Result,Rules,Tutorial}.svelte`, `screens/powers/{PowerDetail,PowerList,SearchBar}.svelte`, `lib/i18n.svelte.ts`. `PowerIcon` keeps its props, so they need no change.

## Tasks

- [x] **T1** (S1, S2, S5) Exporter with its test, all eight current icons seeded as `.pxo`, and the pilot: `frame`, `estocada`, `estocada-fx`. Route: delegated, Opus 5.6 medium (S4). Accepted: 14 exporter tests, 553 in total, check 0 errors; `design/pixel/shots/powerups/pilot.png`. Committed with this line.
- [x] **T2** (S1, S2, S5) Art, icon and effect: T2a `cerrojo`, `escudo`; T2b `ojo`, `servicio`. Route: delegated, two artists in parallel (disjoint files).
- [x] **T3** (S1, S2, S5) Art of `niebla`, `espejismo`, `barajar`, icon and effect. Route: delegated, parallel with T2. One correction round by the parent: `barajar` and `espejismo` redrawn.
- [x] **T4** (S1, S2) Runtime: `PowerIcon` and `PowerFx` play the strips from `art.json`; pick, used, spent and recovered on the table; old SVG icons and `fx-*` strips removed. Route: delegated, parallel with T2.
- [x] **T5** (S2, S3) Review with impeccable and better-*, fixes, screenshots, files opened in Pixelorama, docs. Route: delegated review, parent seam check.

## Log

- **L1** (2026-12-27, owner, verbatim) "La idea es cambiar el diseño de los power ups como sus animaciones al momento de ser seleccionados, usados y demas. La idea es que adoptes el estilo de pixel art que estamos usando en todo el poryecto, para eso puedes fijarte en los ADR que hicimos de desicion para pasar los mismos que estan creados a pixel art. Para crear el diseño nuevo, utiliza las skills de better-*, anti-ai-slop e immpecable en cada caso que las necesites. Obviamente delega cada actividad en subagentes, en opus 5.6 medium effort. El mismo quiero que lo pases a un archivo de pixelorama ya que ahi tengo las cosas hechas de pixel art y puedo editar las cosa sino me gustan"
- **L2** (2026-12-27, parent) The branch lacked 17 commits of the landscape and colour rounds. Merged `feature/landscape-layout`; one conflict in `Table.svelte`, resolved to this branch's effect system. Check 0 errors, 539 tests, build ok.
- **L3** (2026-12-27, parent) Pilot style, to be copied: 1 px `ink-0` outline, light from the top left, 3 or 4 flat tones per material (steel blue 100/300/500/900, metal gold 100/500/600/700, cloth red 100/500/700/900, glints `bone-100`), exact 45 degree diagonals moved by whole pixels. `pick` 320 ms: pull back 1 px, bright push, held star, light runs down the object. `spent`: broken, limp, unlit, one or two steps down its ramp. `back` 540 ms: colour returns, parts join in a flash, glint, `ready`. Effect 550 ms: anticipation 80+90, contact 40, burst 90, follow-through. Frame: Ataque spikes, Defensa smooth with rivets, Ventaja beads, spent bare slate; edges repeat every 8 px.
- **L4** (2026-12-27, parent) T2 and T3 accepted from the contact sheets, committed with this line. Only `estocada` turns 180 degrees for the Rival: upside down the bell reads as a bowl and the eye loses its brow.
- **L5** (2026-12-27, parent) T4 committed at 873943d. Independent review: S1, S2 and S5 held back by two blockers, both fixed in one batch: the smoke was cut by the 96 px canvas (now 160 x 64), and the Estocada's hit was a frame number in code (now the tag `hit`). Also: shield seen on a blocked Chin, countdown tags above the effects, one motion in Barajar, shorter Ojo (550 ms), exporter warns over 700 ms. After it: 587 tests, check 0 errors, build ok.
- **L6** (2026-12-27, parent) Left alone: the glint of the Rival's Espejismo (a rule told in its help text); `derived_inert` warning in dev and focus lost after using a power up by keyboard (both at the baseline). Not verified: a real phone, Safari, Firefox, a screen reader.
Risk: item 6 (layering and animation triggers have no DOM test; checked in a headless browser at three sizes).
