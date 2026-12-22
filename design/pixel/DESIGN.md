# CHIN CHIN: design handoff

Read this first, then `README.md` (foundation rules, scene, screenshots) and `index.html` (every mockup, one click each).
The mockups are static HTML under `design/pixel/`. They are the spec: when this document and a page disagree, say so in the
review, do not guess. Nothing here touches `src/`.

## 1. Identity

- Name: **CHIN CHIN**. World: a Buenos Aires bodegón at night, dark wood, warm lamp, chalkboard menus, painted signs.
- Tagline: **¿Cerramos números, varón?** (chalkboard under the title on the home screen).
- One identity, one theme, no switcher.
- Dropped: "Grand Hotel", art deco, the 3D table, the theme picker and the felt picker (for now).
- The table is 2D pixel art with a perspective hint (README "Perspective scene", "Cards in perspective").

## 2. Rules that shape every component

**Density.** One art pixel (ap) = `--px` = 1 CSS px on phone, 2 CSS px from 900 px wide. Chrome, text and cards use the same
value. Every size is `calc(var(--px) * k)` or `--s-*`. Consequences for the implementer:

- No `%`, `vw`, `rem` or fluid type for art. A component never scales between breakpoints; it jumps from N=1 to N=2.
- A card is 72 x 100 ap. Four fit a 390 px phone, so cards never get a 2x phone variant.
- Body text is VT323 16 px on phone. That is small; the "Texto Grande" setting (section 6) is the escape hatch.
- Touch targets are the exception: heights in multiples of 24 CSS px (`--h-ctl` 48 / 72), never under 44.
- No `border-radius`, blur, soft shadow, `transform: scale`, rotation or gradient shading. Depth = 1 ap outline with
  notched corners (`--pix-outline`), bevel lines, one hard offset shadow.

**Palette roles** (README "Palette roles"): room wall, wood ramp for panels, chalkboard slate + chalk for text boards,
gold = selected / highlight / focus, red = primary action, ink = outline and shadow. Components read `--c-*` role tokens;
ramp tokens (`--wood-*`) only for new skins. Power up kind colours: Ataque red, Defensa blue, Ventaja gold.

**Type.** Jersey 10 for display (`.t-title .t-display .t-h1 .t-h2`), VT323 for text (`.t-body .t-lead`). Only those sizes,
mixed case, never all caps. State is never colour alone: pair with a word, icon, check or the arrow marker.

**Scene system.** `.scene > .scene__frame > .scene__room + .scene__table`, content placed with `.at` (`--x`, `--y` in ap).
Canvas is fixed: phone 390 x 844 ap, desktop 720 x 450 ap. See README for room/table split per screen.

## 3. Component inventory

"Defined in" = where the CSS lives today. `tokens.css` is the shared source; `page` means a block inside that page's `<style>`.
Sections 17-19 of `tokens.css` were added in this handoff (copies kept in pages, see section 7).

### Atoms

| Component | Defined in | States | Used by |
|---|---|---|---|
| Button `.btn` `--primary` `--secondary` `--lg` `--block` | tokens.css s7 | hover, active, focus-visible, disabled | all |
| Danger button `.btn--danger` | page (customize, options, settings; identical) | same | customize, settings dialog |
| Mute button `.btn--mute` | page (settings) | on / off | settings |
| Chin button `.tb-chin` | page (table, table-states; identical) | active, disabled | table |
| Pause button `.tb-pause` | page (table, table-states) | as button | table |
| Tag `.tag` `--gold --red --green --blue --plain` | tokens.css s11 | static | prep, rivals, powerups, table |
| Table plate `.tb-tag` (tag on wood) | page (table, table-states) | static | table |
| Avatar frame `.avatar` `--sm 32 --md 48 --lg 64 --xl 96`, `--empty` | tokens.css s12 | static | rivals, prep, result, table, customize |
| Avatar hero `.avatar--hero` (128 ap) | tokens.css s18 (also page: customize, options, settings) | static | customize, options, settings |
| Power up frame `.pu` `--sm --md --lg`, kind `--ataque --defensa --ventaja` | tokens.css s13 | see states below | powerups, prep, table |
| Power up states `.is-armed .is-spent .is-recovered .is-off` | tokens.css s17 (also page x7) | armed, spent, recovered, off | table, table-states, powerups-icons |
| Star `.star` + rating row `.rival__stars` | tokens.css s19 (also page: avatars, prep, result, rivals) | static | rivals, prep, result, avatars |
| Text input `.input` + `.field__label .field__hint` | tokens.css s10 | invalid (`aria-invalid`), focus, disabled | prep, customize |
| Segmented control `.seg` / `.seg__opt` | tokens.css s9 | selected (gold + check), focus | prep, settings, customize |
| Switch `.switch` | page (settings) | on/off | settings |
| Slider `.vol` / `.slider` | page (settings) | value, muted | settings |
| Toast `.toast` `--ok --warn --error --info` | tokens.css s14 | four kinds | table-states |
| Inline error `.err`, note `.note` | page (rivals, prep, result; identical) | static | prep |
| Sign `.sign` (title lettering) | page, **8 diverging copies** | `--gold`, `--xl`, `--cold` | all non-home screens |
| Painted divider `.filete` | tokens.css s15 | static | home, others |
| Pixel icon `.px-icon`, `.ico`, `.tb-glass` (beer glass) | page / inline SVG symbols | static | table, buttons |
| Card `.stand` + `<img>` (frontal, ground shadow, `--peek`, `--l`) | tokens.css s16 | playable `.is-playable` (page), peek | home, table |
| Card back / Mazo `.tb-mazo`, Mazo tag | page (table, table-states) | hint `.is-hint`, focus | table |
| Pile `.tb-pile` (top card + 3 dimmed) | page (table, table-states) | static | table |
| Empty hand slot `.tb-gap` | page (table, table-states) | static | table |

### Molecules

| Component | Defined in | States | Used by |
|---|---|---|---|
| Setting row `.set` (fieldset: label, control, hint, value) | page (customize, settings with a wood rule; prep, result, rivals as bare `display:block`) | -- | customize, settings, prep |
| Rival row `.rv` (portrait, name, nickname, stars, level, record, Desafiar) | page (rivals) and `.rival` in avatars | record / "Sin partidas" | rivals |
| Versus board (two portraits + "contra") | page (prep `.versus`, result `.rs-portrait`) | -- | prep, result |
| Power up list row `.prow` (icon, name, kind tag, one line) | page (powerups, prep, **different CSS**) | selected `.prow__go--on` | powerups, prep |
| Power up slot with state word `.tb-pw` + `.tb-st` (Listo / Armado / Usado) | page (table, table-states) | listo, armado, usado | table |
| Mozo speech (portrait + chalk box) `.say`, `.opt__say`, `.mozo__say`, `.rs-say`, `.coach` | page, 5 variants | -- | tutorial, options, result, avatars |
| Option row `.opt__row` (name, description, chevron) | page (options) | none mocked | options |
| Avatar part tile `.tile` (54 ap picker) | page (customize); a different `.tile` in avatars | selected (check), none | customize |
| Stat table `.cuenta`, history `.hist` | page (result) | win / loss | result |
| Confirm dialog `.dlg` (settings) and pause menu `.tb-menu` (table-states) | page, two separate blocks | focus on safe option | settings, table |
| Save bar `.savebar` | page (customize) | "Sin guardar" / saved | customize |
| Rules card `.sheet` + index `.index` | page (rules) | anchor targets | rules |

### Organisms

| Component | Defined in | Used by |
|---|---|---|
| Scene frame (room + table layers) | tokens.css s16 | home, table, stage |
| Long scene (page taller than the canvas: `.page--long`, `.long__top`, `.long__front`) | page, 3 identical copies (rivals, prep, result) | rivals, prep, result |
| Options-family scene (`.shot`, `.wall`, `.shelf`, `.counter`, `.base`, `.prop`) | page, 3 copies (customize, options, settings) | same |
| Bar scene (`.bar`, `.backbar`) | page (rules, tutorial) | rules, tutorial |
| Table HUD (rival power ups, Pausa, rival row, piles, Chin, hand, Mazo, own slots) | page `.p-*` + `.tb-*`, 2 copies (table, table-states) | table |
| Table overlays: countdown, Chin banner `.tb-banner`, Bloqueo `.tb-count`, toast, veil `.tb-veil`, smoke `.tb-cloud`, pause menu | page (table-states) | table-states |
| Tutor coach bubble `.coach` + pointer `.ptr` + ring `.ring` | page (tutorial) | tutorial |
| Catalogue (list + detail with three-step storyboard `.pdetail`) | page (powerups) | powerups |
| Avatar builder (preview + category tabs + tile grid) | page (customize) | customize |
| Preparation form (name, Power ups, Reposición, Barajas + dealt power ups + Empezar) | page (prep) | prep |

## 4. Screens

Phone is the main target (390 ap wide); every screen below also has a desktop frame from 900 px. Page title / file are in
`design/pixel/`. `src/ui/App.svelte` renders every screen except the table and the avatar builder, with a `screen` state
(`home`, `rivals`, `prep`, `table`, `tutorial`, `result`, `powers`, `options`, `settings`, `custom`, `rules`).

- **Home** (`home.html`, shots `home-*`). Title sign, filete, tagline chalkboard, fan of five cards, three buttons: Jugar (red,
  large), Power ups, Opciones. Phone: buttons stacked (Jugar full width, the two others side by side). Desktop: one row.
  Maps to the `home` block of `App.svelte` (`.hero`, `.fan`, `nav.stack`, `Btn`, `Card`).
- **Rivals** (`rivals.html`). Sign "¿Contra quién jugás?", chalk plaque "De menos a más difícil.", one `.rv` row per Rival
  with Desafiar, button Volver al inicio. Phone: long scroll over the long scene, plaque "De menos a más difícil." Desktop: three columns on one 900 px screen (a fourth Rival needs a 2 x 2 grid). Maps to `rivals`
  block (`.list`, `.portrait`, `.who`, `.stars`, `.rec`, `Avatar`). Mocked with three Rivals; see decision 1.
- **Preparation** (`prep.html`). Versus board, then the form (name, Power ups, Reposición, Barajas) and, on a chalkboard,
  the three power ups dealt. Empezar (primary), Volver a los Rivales. Phone: single column; desktop: form left, dealt
  power ups + buttons right. States mocked: normal, empty name, name too long, Partida clásica (power up area replaced by one
  sentence). Maps to `prep` block (`.versus`, `.field`, `.seg`, `.hint`, `.dealt`, `.dealtcard`, `PowerIcon`).
- **Table** (`table.html`, `table-states.html`). Stage layout: top HUD (rival power ups left, Pausa right), Rival row on the far
  edge (avatar, four peeking card backs, Mazo), two Montones in the middle, Chin button (below on phone, right on desktop),
  own hand of four, own Mazo, own power up slots with state words. Mocked states (table-states): initial countdown, Chin bien
  cantado, Chin mal cantado, power up used against you (toast + Cerrojo tag), Bloqueo, Humo del Salón, pause menu, abandon
  confirm, Partida clásica (no power ups). Maps to `Table.svelte` (2081 lines: `.plate foe/mine`, `.hand`, `.deck`, `.pile`,
  `.chinbtn`, `.pausebtn`, `.powers`, `.slot`, `.toast`, `.banner`, `.veil`, `.fogbank`, `.menu`) plus `Card.svelte`,
  `PowerIcon.svelte`, `Avatar.svelte`, `Sprites.svelte`. Split `Table.svelte` while building the atoms.
- **Result** (`result.html`). Sign "¡Victoria!" / "Derrota", the Rival's portrait with a speech box (Beba reacts), the
  "cuenta de la Partida" (time, Chines bien/mal cantados, Power ups usados, Cartas utilizadas), history with the Rival,
  Revancha, Cambiar de Rival, Inicio. Maps to `result` block (`.versus`, `dl`, `dd.display`, `Btn`).
- **Power up catalogue** (`powerups.html`, icons in `powerups-icons.html`). Intro panel, list of the eight power ups, a detail
  sheet per power up (Qué hace, Cuándo usarlo, Lo frena, Dura, three-step storyboard), Anterior / Siguiente / Lista / Inicio.
  Phone: list then detail as two views. Desktop: list and detail side by side. Maps to `powers` block (`.catalog`, `.powerlist`,
  `.prow`, `.sheet`, `.kindline`, `.short`, `.foot`) and `PowerIcon.svelte`. No search field in the mock (decision 3).
- **Tutorial** (`tutorial.html`). A welcome (Mozo offers it), three lesson frames with a coach bubble and pointer (La Jugada,
  El Chin, resolved step), and the end screen (what you learned, Jugar una Partida, Aprender Power ups, Repetir, Inicio).
  Pages carry annotation text ("Marco 1", "El puntero está abajo") that is documentation, not product copy.
  Maps to `tutorial` block of `App.svelte` (`.concierge`, `.say`) and `Tutor.svelte`; text from `src/game/tutorial-text.json`.
- **Rules** (`rules.html`). Title, index of six sections, a cream "carta de reglas" with the rules, recap strip, Volver.
  Phone: one long scroll with anchors. Maps to `rules` block (`.rulescroll`). Copy is still the old text (section 9, gap 9).
- **Options** (`options.html`). Chalkboard menu: Personalización, Ajustes, Reglas, Tutorial, Volver, with the Mozo beside it.
  Maps to `options` block of `App.svelte`.
- **Settings** (`settings.html`). Volumen + Silenciar, Idioma, Tamaño del texto (Normal / Grande), Movimiento, No depender del
  color (with a live before/after), Historial with Borrar Historial and a confirm dialog. Changes save on their own. Maps to
  the `settings` block of `App.svelte` and the appearance part of `Customize.svelte` (which today mixes profile and
  appearance). Split: profile goes to `customize`, appearance to `settings`.
- **Customization** (`customize.html`, `avatars.html`). Name (with Sorprendeme, 16 letters), portrait mode (Armar Avatar / Usar mi
  foto), pickers for Piel, Peinado, Tinte, Sombrero, Accesorio, Fondo, a "Sin guardar" bar with Cancelar / Guardar. Photo mode
  shows the cropped 32 x 32 result. Maps to `Customize.svelte` (470 lines) and `src/avatar/avatar.ts`. `avatars.html` is the
  art sheet (Rivals, Mozo, Parroquiano, all pieces, six layers), not a screen.
- **Foundation / stage / power up sheet** (`foundation.html`, `stage.html`, `powerups-icons.html`). Reference sheets, no
  product screen.

## 5. Vocabulary and copy changes

Apply in `src/lib/i18n.svelte.ts` (es and en), `src/game/tutorial-text.json`, `src/ui/conserje.ts` (rename to `mozo.ts`,
export `MOZO`) and `GLOSSARY.md`.

| Old | New |
|---|---|
| Chin Grand Hotel | CHIN CHIN |
| Conserje | Mozo |
| Huésped (`guest`, avatar seed `'huesped'`) | Parroquiano |
| ¿Primera vez en el hotel? | ¿Primera vez en el bodegón? |
| Escudo del Conserje | Escudo del Mozo |
| Niebla del Lobby | Humo del Salón |
| Ojo del Croupier | proposed Ojo del Timbero (decision 2; mocks still show the old name) |
| Servicio Express | proposed Campanazo (decision 2; mocks still show the old name) |
| Pause menu Reanudar / Salir | Continuar / Reglas / Abandonar la Partida; confirm "Seguir jugando" / "Abandonar" (decision 5) |
| Tagline (none) | ¿Cerramos números, varón? |

Rivals keep their difficulty; ids stay stable, only name, portrait and blurb change:

| Old id / name | Stars | New name, nickname |
|---|---|---|
| `valentin` Valentin Vane | 1.5 | Cami Peralta, "la Pibita" |
| `roxy` Roxy Lux | 2.5 | Beba Ledesma, "la Veloz" |
| `alistair` Alistair Stirling | 3.5 | Don Rufino Sosa, "el Eterno" |
| (new, pending) | 4.5 | Cacho Domínguez, "el Patrón" (decision 1) |

Avatar pieces: same count per category (six), new art. The mock names are positional, so old and new line up by index:

| Category | Old ids (`avatar.ts`) | New names (same order) |
|---|---|---|
| Hair | calvo, engominado, bob, ondas, rodete, largo | Calvo, Engominado, Carré, Ondas, Rodete, Largo (ids can stay) |
| Hat | ninguno, galera, fedora, cloche, vincha, botones | Ninguno, Boina, Gorra, Gorro de lana, Vincha, Sombrero de paja |
| Extra | ninguno, monoculo, anteojos, bigote, collar, boquilla | Ninguno, Anteojos, Bigote, Pañuelo al cuello, Aros, Escarbadientes |
| Skin, hair colour | 6 each | 6 each; hair colours Negro, Castaño, Colorado, Rubio, Canoso, Bordó |
| Backdrop | teal, wine, blue, gold, teal2, purple | Pared, Vino, Verde botella, Azul sifón, Mostaza, Pizarra |

The art SVG ids in `avatars.html` are English (`hat-beret`, `extra-neckerchief`). Pick the code ids once and use them in the recipe, the
picker labels and the art lookup. Positional migration of saved recipes would turn an old Bigote (index 3) into a Pañuelo. Map by
meaning instead (section 6).

Rewritten tutorial lines (in `tutorial.html`, Mozo's voice):

- Welcome: "Pasá, sentate. Soy el Mozo y vi mil Partidas: en un par de minutos te enseño a jugar CHIN CHIN."
- Welcome title: "¿Primera vez en el bodegón?"; subline "6 lecciones, un par de minutos. Salís cuando quieras."
- La Jugada: "Acá gana el más rápido. Tirá una carta un número más o menos que la de arriba: el once sobre el diez."
- El Chin: "Dos montones con el mismo número: cantá ¡Chin! antes que tu Rival. Ahí hay dos doces, ¡cantalo!"
- Chin resolved: "¡Chin! Tu Rival se lleva los dos montones. Ojo: si lo cantás cuando no coinciden, te los llevás vos."
- End: "Ya sabés jugar. Gana quien se queda sin cartas primero. La mesa es tuya, parroquiano."

Only these lines are rewritten in the mock; the other lessons (circular, comodín, apilar, reposición, power ups) still need the Mozo voice.
Other mock copy that is new and not in the code: result lines "Beba dice ..." (Rival reactions), power up one-liners
(section 7, gap 2), the "Movimiento" and "Silenciar" labels.

## 6. Engineering follow-ups

1. **Storage key.** `src/lib/storage.ts:26` uses `chin-grand-hotel:<part>` (`settings`, history, photo). Rename to `chin-chin`
   and migrate: read the old key once, write the new one, keep the old as a fallback for one release. The `package.json` name
   `chin-grand-hotel` follows.
2. **Saved avatar recipes** hold old piece ids (`galera`, `fedora`, `cloche`, `botones`, `monoculo`, `anteojos`, `collar`,
   `boquilla`) and index-based colours. Add a recipe migration at load: hats galera to boina, fedora to gorra, cloche to
   gorro, vincha to vincha, botones to paja; extras monoculo and anteojos to anteojos, bigote to bigote, collar to pañuelo,
   boquilla to escarbadientes. Test it in `avatar.test.ts`. Backdrop and colour indices change meaning (new palette), so
   accept a visible colour shift.
3. **Own picture.** `PHOTO_SIDE = 256` in `src/lib/photo.ts`; the design crops to centre and reduces to 32 x 32, like a built
   Avatar. Stored photos are 256; downscale at load or ask to re-upload. Render with `image-rendering: pixelated`.
4. **Number size option** (`t.numSize`, `look.ts`): removed (the cards branch drops it). Remove from `Customize.svelte`, i18n,
   storage defaults; ignore the stored field. **Text size** becomes Normal / Grande (grows text and buttons, never the cards).
   Theme and felt pickers also disappear from `Customize.svelte`.
5. **Scenery weight.** `assets/scenery/` is 5.2 MB over 15 SVGs; the biggest are 0.7-1.0 MB (`scene-*-table.svg`). They are
   pixel rectangles generated by `tools/scene.mjs`. Cut options: render each layer to a PNG at 1x (390 x 452 phone, 720 x 236
   desktop) with `image-rendering: pixelated` (a few tens of kB per layer after palette quantization); or merge same-colour
   runs into longer paths in the generator. Keep the SVGs as source, ship the PNGs. Do not hand-edit either.
6. **Fixed canvas.** The phone scene is 844 ap tall, centred, black bands outside. Shorter phones (under 844 px high) scroll
   the frame; taller ones show a dark band top and bottom. Decide: anchor the table to the bottom and let the wall stretch
   with a repeating wainscot tile, or keep the band. Do not scale the art.
7. **Generators outside the repo.** Only `design/pixel/tools/` is in the repo (`scene.mjs`, `objects.mjs`, `pix.mjs`,
   `build.sh`, `shot.sh`, `phone.sh`). The generators for avatars, power up icons and the cards-in-assets render lived in agent scratch
   directories and are not here. The SVGs in `assets/avatars` and `assets/powerups` are therefore final, hand-maintained
   artifacts. Re-create or archive the generators before changing that art.
8. **Asset names** still use old words (`assets/powerups/niebla*.svg`, `servicio*.svg`, `ojo*.svg`). Rename with the power ups.
9. **Unify before Svelte.** Move shared page-local CSS into atoms first (section 7), then delete the copies.

## 7. Defined more than once

Diverging copies (decide a winner, then unify):

- `.sign`, title lettering: `customize.html`, `options.html`, `settings.html` (display size, tall 8-step red shadow, positioned by
  `--sign-y`); `prep.html`, `result.html`, `rivals.html` (h1 size, shorter shadow, `--ex` colour hook, `.sign--gold/--xl/--cold`);
  `rules.html`, `tutorial.html` (display size, 3-step shadow); `home.html` `.home__sign` (title size, tall shadow). **Not merged
  into tokens.css** because the shadows differ.
- `.set` and `.seg--full .seg__opt`: `customize.html`, `settings.html` (fieldset with wood rule, own padding) against `prep.html`,
  `result.html`, `rivals.html` (`display: block`, `white-space: nowrap` on options).
- `.prow` / `.prow__fx`: `powerups.html` (grid, chevron, 88 ap min height, bone text) against `prep.html` (flex, chalk text).
- `.tile` / `.tiles`: `avatars.html` (3-column caption grid) against `customize.html` (54 ap picker buttons, 6 columns).
- `.plaque`: `rules.html` (sets font) against `tutorial.html` (inherits); `home.html` `.home__plaque` and `rivals.html` `.rv-plaque`
  repeat the same chalkboard.
- `.rule`: in `tutorial.html` it is a divider, in `rules.html` it is a rules article. Same name, different thing.
- `.mozo` (`avatars.html` flex row, `tutorial.html` column), `.rivals` (`avatars.html`, `rivals.html`), `.legend`
  (`powerups-icons.html`, `rules.html`), `.shot` (`powerups.html` sprite frame; `options/customize/settings.html` scene wrapper),
  `.sheet*` (`foundation.html`, `powerups-icons.html`, `rules.html`), `.states` (`prep.html`, `settings.html`), `.page`
  (five pages, three meanings), `:root` scene variables (customize, options, settings).
- `table-states.html` now differs from `table.html`: this handoff moved the Rival hand and Mazo and the own power up group in
  `table.html` only. Update the copy in `table-states.html` when the table is built.

Identical copies (duplicated, safe to unify):

- `.pu` kind mark and states in 7 pages (powerups-icons, powerups, prep, result, rivals, table, table-states). **Merged** into
  `tokens.css` section 17.
- Avatar palette hooks `.sk0-5 .hc0-5 .cl0-5 .bg0-5`, six extra colours and `.avatar--hero`: avatars, customize, options, settings.
  **Merged** into section 18.
- `.star`, `.rival__nick/stars/score`: avatars, prep, result, rivals. **Merged** into section 19.
- `.btn--danger`, `.err`, `.note`, `.tag-row`, `.counter`, `.scrim`, `.wall`, `.shelf`, `.base`, `.prop`, `.frame-label`, `.ico`,
  long-scene classes: three pages each. Not merged (out of the requested scope).
- `.p-*` and `.tb-*` table block: `table.html` and `table-states.html`.

## 8. Decisions waiting for the owner

1. **Fourth Rival "Cacho Domínguez" ("el Patrón", 4.5 stars).** The game has three Rivals; `avatars.html` and `assets/avatars/rival-cacho.svg`
   draw a fourth, `rivals.html`, `prep.html` and `result.html` show three. Yes: add a `RivalProfile` with tougher timings
   (`bot.ts`), update the list, the Result and balance tests. No: delete the Cacho art and the "Cuatro vecinos" copy in `avatars.html`.
2. **Renames "Ojo del Croupier" to "Ojo del Timbero" and "Servicio Express" to "Campanazo".** Yes: more local, but two more
   i18n strings, tutorial and asset renames. No: both keep a hotel/casino ring (Croupier, Express) inside a bodegón. The mocks
   still show the old names.
3. **No search or filter in the catalogue.** The code has `searchPower` ("Buscar power up"). Mock drops it: eight items fit one
   list. Keeping it costs a field and an empty state on a screen that scrolls less than one phone page; dropping it removes code.
4. **Classic Partida removes the power up slots** (`table-states.html` item 9) instead of showing empty ones. Removing frees
   space and avoids a slot that looks broken; showing them keeps the layout stable between modes. `powerups-icons.html` also proposes
   `.is-off` (empty dashed slot). One of the two is dead: pick one.
5. **Pause menu wording**: Continuar / Reglas / Abandonar la Partida, confirm "¿Abandonar la Partida?" with Seguir jugando as the
   default. Code says Reanudar / Salir. "Reglas" in the pause menu is new.
6. **Customization saves on a Guardar button** (with Cancelar and "Sin guardar") instead of on every change. Button = no accidental
   edits, one more tap. Settings still save on change.
7. **Settings additions nobody asked for**: "Movimiento" (Del sistema / Reducido / Completo), "Silenciar" next to the volume, a confirm
   dialog for Borrar Historial. None exists in code. Keep or drop each; "Movimiento" needs a new stored option.
8. **Own picture at 32 x 32** instead of 256: consistent with the pixel Avatars, loses detail. A photo cannot be restored after saving.
9. **Rival blurbs and nicknames** ("la Pibita", "la Veloz", "el Eterno") and the Rival reaction lines on Result are invented copy.
10. **Tagline punctuation** "¿Cerramos números, varón?" (plural and question marks chosen from a dictated phrase, S17).
11. **Body text at 16 px on phone** (density rule). It reads small. Option: raise body to 2T (32 px) only in the long text screens,
    at the price of breaking "one density".
12. **Parody drink names** (Fernet Bronca, Cerveza Chamuyo, Birra Mufa, Malbec Don Fulano, Vermut Palermo, Sifón Chispa) are placeholders;
    legal review is the owner's call.

## 9. Known gaps and inconsistencies

1. **No Comodín art.** `assets/cards/` has eight cards and the back only. `rules.html` draws a stand-in (`.joker`);
   `design/figma/carta-comodin.svg` is the old art deco joker. The tutorial and rules both talk about the Comodín.
2. **Power up one-liners.** `prep.html` showed the old short lines and `powerups.html` the corrected ones; `prep.html` now matches
   `powerups.html`. The in-game `short` strings (`i18n.svelte.ts` 329-364) still hold the old texts ("El rival recibe un montón
   central"). Replace them with the `powerups.html` lines; also fix capitalisation (Rival, Montón, Mano).
3. **Focus states** are defined in `tokens.css` but rendered in a shot only for `.btn` and `.input` (`foundation.html`). None for `.seg`,
   `.pu`, `.tb-card`, `.tb-mazo`, `.prow`, `.tile`, `.opt__row`.
4. **Long phone screens drop the perspective table** and use a strip: rivals about 1100 px, prep 2300, result 2420, settings 3400,
   customize 2190, tutorial and rules over 4600 (phone shots at 2x). Only home, table and stage show the full table.
5. **Desktop pages at 2x** exceed 900 px high except home, options, rivals, table and stage (`prep-desktop.png` 1900, `result` 1800, `customize` 3400, `settings` 3300, `tutorial` 5200, `rules` 8300). The fixed 720 x 450 canvas holds only for those five.
6. **Two Partida clásica treatments**: `.is-off` in `powerups-icons.html` against "slots removed" in `table-states.html` (decision 4).
7. **Mock annotations inside pages** ("Marco 1.", "Foco inicial: Conservar", lesson notes in `tutorial.html`) are documentation. Do not ship them.
8. **Rival count** differs between `avatars.html` (four) and `rivals.html` (three).
9. **Rules copy** keeps lowercase "rival", "mazo", "montones" and the old text; the other screens follow `GLOSSARY.md` (Rival, Mazo, Montón).
10. **Phone portrait size.** `.avatar--md` (48) is not used because 32 x 32 art needs an integer scale (1, 2, 3x: sm, lg, xl).
    Mind it when adding a new Avatar spot.
11. **Table states and table diverge** (see section 7) and the Rival hand in `table-states.html` still overlaps 48 ap.
12. **Scenery props** (ashtray, notebook, glass) are baked into the table SVG, so a label can land on one. Desktop Armado is
    cleared by moving the slots down; moving a label means checking the prop positions in `tools/scene.mjs`.
13. **Reduced motion**: only `home.html` animates (deal). Motion for table overlays is described, not mocked.
14. **No second language**: all mocks are Spanish; the `en` strings in `i18n.svelte.ts` still say "Concierge", "Lobby Fog", "Croupier's Eye".
