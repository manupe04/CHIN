# CHIN CHIN: design reference

How the interface in `src/` is built. The HTML pages in this folder, `tokens.css` and `README.md` are the first
mockups, drawn on a fixed canvas. Where they differ from this file or from `src/`, `src/` wins.

## Identity

- Name: CHIN CHIN. World: a Buenos Aires bodegón at night: wine walls, a tin counter over petrol and
  bone tiles, brass frames, a checkered tablecloth, warm lamp, chalkboards, painted signs. Brown wood belongs to the match
  table only, so that nothing outside a Partida looks like it.
- Tagline: "¿Cerramos números, varón?".
- One theme, pixel art. Vocabulary comes from `GLOSSARY.md`.

## Fluid layout

See `docs/adr/0005-layout-fluido-en-vez-de-lienzo-fijo-escalado.md`. No canvas and no scaling of the page: layout uses
the whole width, phone first, and on desktop the content grows to a maximum width and is centred.

- The phone layout is the default, from 360 x 640.
- `(min-width: 768px)`: wide layout.
- `(orientation: landscape) and (max-height: 560px)`: short landscape, two columns.
- `(min-width: 900px) and (min-height: 880px)`: big screen, art at 2x.
- Laptops are shorter than that (1920x1080 at 125% leaves about 1536x729): the bar scene raises `--art` to 2 on its own root
  from 1100x640, the table and the catalogue from 900x640. Always check 1536x729 and 474x642.

Add a breakpoint only when the content needs it. Check every screen on a small phone, a large phone and a desktop, in
Spanish and English.

## Screen parts

**Shell** (`src/ui/scene/Shell.svelte`) is the root of every screen. It fills the viewport and respects the safe areas.
The page never scrolls; the shell body does, and the `foot` snippet stays put.

- `label`: accessible name of the screen.
- `background`: `plain` (default: flat plaster, sparse dots, dimmed edges) or `bar`.
- `width`: `narrow` (30rem) or `wide` (64rem), for `plain` screens.
- `onback`: draws the back button.

**BackButton** (`src/ui/atoms/BackButton.svelte`): always top-left, always "Volver" / "Back". Screens do not draw
their own. Home and the first-run welcome have none. On a `bar` screen it lies on the wall, which reaches the top edge.

**BarScene** (`src/ui/scene/BarScene.svelte`): the bodegón seen from the customers' side: wall, Mozo, counter and red
stools. It is two halves: the room with the Mozo, and the choices. Home has the choices at the left and the logo over the
Mozo; `split` (Options and the tutorial) has the room at the left. The Mozo has one size and height on all of them.
Depth comes from scale, value and overlap: cabinet (`--far`, veiled, always taller than the Mozo), Mozo with a shadow on
it, drinks on the counter (`--piece`, one factor larger than the cabinet), stools. It never scrolls. It appears only on those screens, inside `<Shell background="bar">`. Every other screen uses the
plain background; the table draws its own surface.

**MenuBoard** (`src/ui/scene/MenuBoard.svelte`): the framed chalkboard with a title and buttons. It is the menu of Home,
of Options and of the end of the tutorial.

**BackBar** (`src/ui/scene/BackBar.svelte`): the cabinet behind the Mozo, in order: the picture of the
cup, the pennant of Argentina, whisky, fernet, rum over his head, one of each mixer (soda, cola, juice), gin and sparkling wine at the top, clean glasses in the middle, vermouth and bitter at the bottom.
What is alike stands together. Glasses here are empty (`*-empty`); the full ones are only
on the counter. Each shelf is two strings of letters, one for each side of the Mozo.

## Art size

`--art` is the only factor images grow by: 1, or 2 on big screens. Size art as its native size times the factor,
with `image-rendering: pixelated`:

```css
width: calc(56px * var(--art));
height: calc(72px * var(--art));
```

The logo of Home grows by `--logo` (`BarScene`): 1.25 to 2 on phones, 2 to 4 elsewhere.
Never size art with `%`, `vw` or `scale()`. The Mozo uses his own whole factor (2, or 3 on big screens). Cards are
72 x 100 (`.stand`, `--card-w`, `--card-h`). The table is the exception: it draws each card at a whole multiple and
lays it in perspective with `matrix3d` (`src/ui/table/layout.ts`).

## Tokens

Colour by role: `--wall-*` wine for walls and panels, `--teal-*` petrol enamel for buttons, `--brass-*` (as `--c-frame`)
for frames, thumbs and scrollbars, `--slate-*` for boards and rows of a list, `--red-*` for the primary action, `--gold-*`
for selected and focus, `--wood-*` for the match table, skin and hair.

In `src/styles/tokens.css`. Components read role tokens (`--c-*`), not hex values.

- Type, in rem: `--fs-small`, `--fs-body`, `--fs-lead`, `--fs-h2`, `--fs-h1`, `--fs-display`, `--fs-title`,
  `--fs-btn-lg`, `--fs-tagline`, each text size with a unitless `--lh-*` except the last two.
  Display font Jersey 10 (`--font-display`), text font VT323 (`--font-text`).
- Space: `--s-1` to `--s-64` (CSS px), `--gutter`.
- Controls: `--h-ctl` 48px, `--h-ctl-lg` 56px. Touch targets are 44px or more.
- Colour: `--c-text`, `--c-text-muted`, `--c-dim`, `--c-glow`. Power up kinds: `--c-ataque` red, `--c-defensa` blue,
  `--c-ventaja` gold.

Component classes (`.sign`, `.panel`, `.panel--chalk`, `.seg`, `.input`, `.tag`, `.stand`, `.filete`) are in
`src/styles/pixel.css` and work inside a shell. Inside a shell `box-sizing` is `content-box`.

## Rules for any screen

- No lines behind text.
- State is never colour alone: add a word, an icon or a check.
- Focus is always visible.
- Motion respects `prefers-reduced-motion`.
- Ambient motion (`src/ui/motion/`: `Rising`, `Glint`, `Motes`) moves on whole art pixels with `steps()`, is never
  over text and never competes with the cards.

## Art: sources and exports

| What | Source | What the game loads |
| --- | --- | --- |
| Logo (240 x 84) | `design/pixel/sources/brand/` | `src/assets/pixel/brand/` |
| Wall pieces | `design/pixel/sources/wall/` | `src/assets/pixel/scenery/wall/` |
| CHIN button, toast and spilled glass of a wrong Chin | `design/pixel/sources/table/` | `src/assets/pixel/scenery/table/` |
| Cards, suits, figures, card back | code in `src/ui/pixel/` | the same code |
| Stool (48 x 60), Mozo of the bar (96 x 136) | `design/pixel/sources/bar/` | `src/assets/pixel/scenery/` |
| Bottles (58 tall, 20 to 26 wide; `cola` 20 x 52, `orange-juice` carton 28 x 54) | `design/pixel/sources/bottles/` | `src/assets/pixel/scenery/bottles/` |
| Glasses: `flute` 14 x 46, `whisky` 24 x 24, `fernet-cola` 20 x 36, `wine` 20 x 38; empty, `flute-empty`, `whisky-empty`, `tall-empty`, `wine-empty` | `design/pixel/sources/glasses/` | `src/assets/pixel/scenery/glasses/` |
| Power ups: icons, frame, effects | `design/pixel/sources/powerups/` | `src/assets/pixel/powerups/`, written by `npm run powerups` |
| Bodegón of each Región but Buenos Aires, eleven pieces: sizes in `src/ui/scene/bodegones.ts` | `design/pixel/sources/bodegones/<región>/` | `src/assets/pixel/bodegones/<región>/`, written by `npm run bodegones` |
| Map of La Vuelta | `design/pixel/sources/map/la-vuelta-map.pxo` | `src/assets/pixel/map/`, written by `npm run mapa` |
| Pieces of the Avatares (64 x 64), one frame each | `design/pixel/sources/avatars/<category>.pxo` | `src/assets/pixel/avatars/pieces.json`, written by `npm run avatares` |
| Parches of La Vuelta (64 x 64), one frame each, with the cloth in `pano` and the drawing in `motivo` | `design/pixel/sources/avatars/parches.pxo` | `src/assets/pixel/avatars/parches.png`, with their empty silhouettes, written by `npm run avatares` |
| Pictures won in La Vuelta (56 x 72): `frame-obelisco`, `frame-molino`, `frame-cataratas`, `frame-aconcagua`, `frame-cerro`, `frame-faro`, `frame-islas` | `design/pixel/sources/wall/` | `src/assets/pixel/scenery/wall/`, written by `npm run premios` |
| Logros (48 x 48), one cap each and `oculto` for the hidden ones; the layer `tapita` is the cap, gold and green, or silver and blue for the hidden ones once won | `design/pixel/sources/logros/` | `src/assets/pixel/logros/`, written by `npm run logros` |
| Dorsos, one frame per colour | `design/cartas-pixel/pixelorama/dorsos.pxo` | `src/ui/pixel/deck.ts`, written by `npm run cartas:importar` |
| Power up badges (`marks.svg`), props, lamp | the SVG itself, edited by hand | `src/assets/pixel/` |
| Light on the edges during a Chin (72 x 72, slices of 24) | `design/pixel/sources/table/chin-edge.pxo`, one frame each | `scenery/table/chin-edge-bad.png` (red, the person takes the Montones), `-good.png` (gold, the Rival does), `-saved.png` (blue, an Escudo stopped it) |

Wall pieces, native size: `frame-diez` and `frame-copa` 56 x 72; `pennant-1` to `pennant-4` and `pennant-argentina`
32 x 48; `board-frame` 24 x 24, stretched in slices of 8. The bar shows `frame-copa` and `pennant-argentina`, and
the picture of each Región once it is won. Only as `.pxo`: `frame-fileteado`, `menu-board`, `flag`, `clock`.

Frames and pennants show no recognisable face, real crest or name.

## Pixelorama workflow

For new or retouched art. Art that is not being touched stays as it is.

1. Draw at native size, with the colours of `tokens.css` section 3, on a transparent background.
2. Save the `.pxo` under `design/pixel/sources/<group>/`.
3. Export a PNG at 1x to the matching folder in `src/assets/pixel/`.
4. If the size changed, update it where the piece is placed (`PIECES` in `BackBar.svelte` for the shelves).

### Bodegones of the Regiones

Open a file of `design/pixel/sources/bodegones/<región>/`, change it, save it and run `npm run bodegones` (or
`npm run bodegones -- cuyo` for one). `--preview out.png` shows the pieces and a sketch of the scene without exporting.
The canvas stays the size it is; `wall` and `counter` are tiles, with no empty pixels. The colours of the walls are in
`BODEGONES`, and they also reach the Tabla, the duel, the Partida and the result of that Torneo.

### Avatares

Open a file of `design/pixel/sources/avatars/`, change it, save it and run `npm run avatares`. Files: `rostros`, `pelo`,
`sombreros`, `anteojos`, `barba`, `accesorios`, `ropa`, `fondos`, `campera`, `parches`. Each frame is a piece and its tag is its name; a new one
also goes in the `order` of `catalogue.json`, except those of `parches`, which go in its `parches` list. The locked layer `guia` is a head to draw over and is never exported.
`npm run avatares -- --preview out.png` draws all the pieces and mixed Avatares on a sheet. A new piece also needs its id in
`src/avatar/avatar.ts` and its name in `src/lib/i18n.svelte.ts`; the tests say which one is missing. `campera` is the jacket
and its gold version, then a band per Región in the colour of its Parche: at that size a drawing cannot be read, and a colour can.

- Light comes from the top left. The head stays where it is, so every piece fits every other.
- Skin, hair and cloth are drawn only in the reference ramp of `catalogue.json` (skin 3, hair 2, cloth 4, from 0): those
  pixels change colour with the person's choice. Any other colour stays as drawn.
- A hat hides the hair above it, unless `hatsOverHair` names it. Accessories in `neckAccessories` go under the face.

### Map of La Vuelta

Open `la-vuelta-map.pxo`, change it, save it and run `npm run mapa`. Every Región is written open, closed and chosen.
The map carries no icons or padlocks: a closed Región is only darker.

### Power ups

Open a file of `design/pixel/sources/powerups/` in Pixelorama, change it, save it and run `npm run powerups`. Drawings,
number of frames and times reach the game with no code change; `npm run dev` shows them after a reload. The command
names what it refuses (canvas, missing tag, half transparent pixels, blend modes) and warns about colours outside
`tokens.css` and effects that run long.

| File | Canvas | Tags |
| --- | --- | --- |
| `<id>.pxo` | 32 x 32 | `ready` still; `pick` when chosen or used, 250 to 400 ms; `spent` still; `back` when it returns, 400 to 700 ms, ending on `ready` |
| `<id>-fx.pxo` | 64 x 64 over a card, 160 x 64 over the whole Mano (96 x 64 also works) | `use`, 450 to 700 ms, centred on what it hits. `escudo-fx` also has `block`; `estocada-fx` also has `hit`, the frame inside `use` where the sword lands and the cards jump |
| `frame.pxo` | 44 x 44, icon at (6, 6) | `ataque`, `defensa`, `ventaja`, `spent`. Cut as a nine-slice of 6 px edges that repeat every 8 px |
| `status.pxo` | 44 x 44, icon at (6, 6) | The ring of a power up that is acting (`src/ui/table/StatusIcon.svelte`): `defensa`, `ventaja` and `ataque`, each from whole to empty, any number of frames |

An effect has 900 ms at most: 200 for the icon to cross the table and 700 of drawing. The game draws all of it at
whole multiples and shows only `ready` and `spent` under "reduce motion".

## Open for the owner

- The bottles follow the shape and colours of real drinks, but their labels only say what the drink is (FERNET, ROSSO,
  BITTER, SODA, WHISKY, COLA, JUGO, GIN, RON, BRUT), with no brand name or logo. Legal review is the owner's call.
