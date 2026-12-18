# Bodegón 3D table

Objective: a real-time Three.js table view for the bodegón Ambientación that coexists with the current SVG table; engine rules and tests untouched.
Branch: `feature/ambientacion-bodegon`. Delivery strategy: `ask-on-risk` (chain strategy pending; ask before the first PR, forecast is well over 400 lines).
Test runner: `npm test` (vitest), type check `npm run check` (svelte-check). View layer has no tests today.

## Specs

- **S1** The user chose "Dentro del juego web" and "Sí, escena 3D": the Blender bodegón art is shown as a live 3D scene inside the web game, as a new table view that coexists with the current one. Assumption: selected through a new Ambientación option (`GLOSSARY.md`), default stays the current hotel look.
- **S2** A full Partida is playable end to end in the 3D view against a Rival: countdown, Jugada, Apilar, Reposición (automatic and manual), Chin, Chin mal cantado, Bloqueo, the three Power ups, pause, exit and game over. Same keyboard shortcuts as the current table.
- **S3** Card faces: "no quiero que ponga caballo, rey y demás"; "cuando sea un 11 que tenga 2 puntitos, cuando sea un rey que tenga una corona, cuando sea un 10 que tenga un rombito arriba"; "quitar lo que es el símbolo debajo del número para cada carta"; "Me gusta que esté tipo en las puntas de las cartas"; "ponerle algún tipo de color, además de blanco, que sea tipo blanco y negro, capaz, como para que haga contraste". Assumption: black is used for frames and details on light paper, not fully black cards.
- **S4** Power ups: "Necesito que tengan un poquito más de profundidad. Lo mismo que los efectos cuando el power-up es activado." Ataque = red bottle cap, Defensa = brass and blue shield badge, Ventaja = mustard diamond key fob, each with an activation effect per type. Niebla icon: "Necesito que se haga figura con una figurita más redondeada por adentro".
- **S5** CHIN button: "el botón de CHIN quedó muy simple. Me habías pasado un modelo antes que tenía como una figura más representativa, un bodegón".
- **S6** The Tutorial keeps working in the 3D view (cues point at Mano slots, Montones, Mazo, Chin and Power ups).
- **S7** The scene uses the assets from `blender/chin-bodegon.blend` (table, props, background, power ups), exported for real-time use.

## Tasks

- [x] **T1** (S1) Ambientación axis in `Look` + picker in Personalización + `App.svelte` mounts the 3D table for bodegón. Route: delegated (user asked for cheaper subagents for generation work). Risk: item 5 (adds the `three` dependency).
- [x] **T2** (S1, S3) `Table3D` scene driven by `session.view`: table, Tapete, Manos with Apilar stacks, Mazos, Montones, card faces per S3, camera, lighting. Route: delegated, same writer as T1.
- [x] **T3** (S2) Inputs and HUD in the 3D view: pointer pick and drag, keyboard, Chin, Power ups, Mazo, pause, exit, countdown, Bloqueo, notices, game over. Route: delegated, same writer.
- [ ] **T4** (S2, S4) Motion: card play, Reposición, Apilar and Llevarse los montones animations from snapshot diffs; Power up activation effects per type. Route: pending.
- [ ] **T5** (S6) Tutorial anchors for the canvas view. Route: pending.
- [ ] **T6** (S3, S4, S5) Blender art fixes: card faces, niebla icon, CHIN button. Route: delegated (Blender subagent).
- [ ] **T7** (S7) Bake materials, export glTF, load in `Table3D`. Route: pending.

## Log

- **L1** (2026-12-17) Original request: "Quiero que empieces a diseñar el juego en 3D, pero usando Blender. [...] empieces básicamente haciendo tanto la mesa como las cartas. Busca que se vean bien [...] El diseño de las cartas [...] así bien de bodegón, como en el estilo argentino [...] Además, lo mismo con los power-ups. Quiero que los diseñes de nuevo, porque la verdad que los que estaban hechos estaban muy feos, estaban como muy básicos. Necesito que tengan un poquito más de profundidad. Lo mismo que los efectos cuando el power-up es activado."
- **L2** (2026-12-17) First Blender pass built: `blender/chin-bodegon.blend`, scripts in `blender/scripts/`, renders in `blender/renders/`. Second pass in progress (background, Defensa and Ventaja effects, glass, icons, raised Mano).
- **L3** (2026-12-17) User feedback on the first pass: quotes recorded in S3, S4, S5; also "el resto de la mesa la verdad que lo veo bastante bien, simplemente me gustaría ponerlo en acción".
- **L4** (2026-12-17) Asked whether "en acción" meant a Blender animation or the web game: "Dentro del juego web". Offered pre-rendered images versus live Three.js scene: "Sí, escena 3D".
- **L5** (2026-12-17) Seam map: the view reads only `session.view`, `session.now`, `chin`, `rejected`, `notice`, `regain`, `result`; inputs go through `session.send(Order)` and `session.pause()`. Card movement is inferred today by Svelte crossfade on `card.id`, so the 3D view diffs snapshots. No Ambientación axis exists in `src/lib/look.ts`; table mounts at `src/ui/App.svelte:236`. `Tutor.svelte` targets DOM selectors. Prototype `mockups/bodegon-webgl.html` (Three r160) has reusable geometry, texture, lighting and tween code.
- **L6** (2026-12-17) T1-T3 written by a delegated writer. Observed by the parent: `npm test` 10 files, 108 tests passed; changed files stay inside the allowed surface; in the browser with the bodegón Ambientación a Partida starts, countdown runs, keyboard Jugada and Apilar work (×2 badge), Reposición refills, Esc pauses, a tap selects a card, Q activates Cerrojo with its cage and notice, no console errors. Writer reported `npm run check` 0 errors and `npm run build` OK (lazy `Table3D` chunk 611 kB). RED observed only for the `ambient` field (4 of 5 failing before); helper tests were written alongside the code. Not yet observed: Chin, drag, manual Reposición, game over, narrow screens. Decision by the writer, pending user confirmation: the Tutorial keeps using the SVG table even with bodegón selected until T5. `three` 0.187.0 added as devDependency.
