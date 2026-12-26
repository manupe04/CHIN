# Landscape layout

Objective: the game is played with the screen lying down, on phones and tablets first, and still well on a computer. Every screen fits and reads well there.
Branch: `feature/landscape-layout`, from `feature/pixel-art-polish`. Delivery strategy: `exception-ok` (assumption: same rule as the earlier rounds). Test runner: `npm test`, `npm run check`, `npm run build`.
Cause of the broken screens: at the height of a phone lying down (320 to 430 px) the back button took a band of its own, the title another, and type and controls never went down a size.

## Specs

- **S1** Landscape only. User: "tanto en navegador como en mobile, en realidad específicamente para mobile, el juego se va a jugar con la pantalla en horizontal. No quiero que se juegue en vertical". An upright screen shows a request to turn it, and a Partida in course waits paused.
- **S2** Phones, tablets and web. User: "Porque lo quiero adaptar bien para que se pueda utilizar en esos dispositivos. Tanto en iPad, que se vea bien en iPad, como se vea bien en el celular."; "Aunque en web se ve bastante bien, quiero que lo adaptes bien para mobile."
- **S3** Screens. User: "muchas de las pantallas hay que ajustarlas. Más que nada la del menú, la de los power ups, la parte de ajustes, la de cuando la partida termina con victoria o derrota."; "revisar todas las pantallas y cámbialas justamente para que se adapte muy bien a lo que son dispositivos móviles, tablets y celulares".
- **S4** Empty positions of the table. User: "cuando no te quedas sin cartas [...] La parte del contorno o donde iría la carta, está como muy pegado y se ve mal. Debería aparte también seguir ese recorte ahí donde iría el slot de la carta. Debería ir con el mismo punto de fuga que la mesa."
- **S5** Power ups on the table. User: "Lo mismo que los botones [...] de los power-ups. Deberían estar un poco más centrados en la parte de. alineados con las cartas y demás." Assumption: the column stands beside the cards, not against the screen edge, and is centred on the height of the table's rows.
- **S6** Room between the rows. User: "las cartas del chin. Y. Y el botón del chin, quiero que la bajes un poquitito porque hay muy poco espacio entre las cartas y las cartas del rival con las cartas del medio y las cartas nuestras. Entonces siento que se puede ajustar un poco mejor para que quede a la misma altura todo y no dé la impresión que esté tan pegado." The gap Rival-Montones and the gap Montones-Mano look the same, and neither looks tight.
- **S7** Process. User: "utiliza sub agentes para eso y las [...] skills perdón de BTR UI, de Impeccable, Anti-A Slope, etc."

## Contract between units

- Sizes, Spanish and English: phones 667x320, 667x375, 740x360, 844x340, 844x390, 932x430; tablets 1024x698, 1133x744, 1180x750, 1366x954; computer 1536x729, 1920x970. Phones also with a notch (59 px at both sides, 21 px below).
- Nothing overlaps or is cut. A screen does not scroll, except a list or a long text inside its own panel, with a cue. Primary actions always in view. Controls at least 44 px.
- Two sizes of layout: `@media (max-height: 560px)` (a phone) and everything else. Portrait rules are dead code: remove them from the files you own.
- `Shell` has `title` (heading on the row of the back button) and `top` (own content for that row). `tokens.css`, `pixel.css`, `Shell.svelte`, `Btn.svelte`, `App.svelte` and `i18n.svelte.ts` are read-only: report the need.
- Pixel art grows only by whole factors. The look (colours, frames, fonts, copy) stays.

## Tasks

- [x] **T1** (S1, S2) Foundation: compact type and controls, one header row in `Shell`, `Rotate.svelte`, web manifest with landscape orientation and icons. Route: inline, every other unit stands on it.
- [ ] **T2** (S4, S5, S6) Table: `Table.svelte`, `table/*`, `Tutor.svelte`, `tutor/*`, `screens/Play.svelte`. Route: delegated.
- [ ] **T3** (S2, S3) Bar scene: `scene/BarScene.svelte`, `scene/fan.ts`, `screens/Home.svelte`, `Options.svelte`, `Tutorial.svelte`, `atoms/Say.svelte`. Route: delegated.
- [ ] **T4** (S2, S3) Reading screens: `screens/Powers.svelte`, `screens/powers/*`, `screens/Rules.svelte`, `screens/learning/*`. Route: delegated.
- [ ] **T5** (S2, S3) Forms and match screens: `Settings`, `Custom`, `Customize.svelte`, `Rivals`, `Prep`, `Result`, `atoms/Versus`, `Seg`, `Range`, `Panel`, `Portrait`, `Stars`. Route: delegated.
- [ ] **T6** Seam check: full suite, build, every screen at every size, both languages.

Writer reason for T2-T5: independent units launched together, and the owner asked for subagents (S7).

## Log

- **L1** (2026-12-26, owner, verbatim, dictated, with ten screenshots at about 940x430: Home, power ups, Options, Ajustes, Rules, end of the tutorial, Rivals, preparation, table with one card left, victory) "Vamos a hacer un gran cambio en la app y a partir de ahora, tanto en navegador como en mobile, en realidad específicamente para mobile, el juego se va a jugar con la pantalla en horizontal. No quiero que se juegue en vertical ya que siento que se pierde mucho la. es mm como la responsividad que tiene la app Entonces quiero que se vea bien en mobile y bueno, también en web. Aunque en web se ve bastante bien, quiero que lo adaptes bien para mobile. Porque la verdad que cuando doblo la pandemia cuando giro la pantalla, más que nada la parte del menú y la parte de los power ups y demás se rompe. Ahora te paso un par de imágenes para que veas. Porque lo quiero adaptar bien para que se pueda utilizar en esos dispositivos. Tanto en iPad, que se vea bien en iPad, como se vea bien en el celular. Y bueno, eventualmente esto va a ser un juego que va a ser después aplicación de escritorio. Así que hay que primero adaptarlo bien ahí. Como podés ver, muchas de las pantallas hay que ajustarlas. Más que nada la del menú, la de los power ups, la parte de ajustes, la de cuando la partida termina con victoria o derrota. La parte, cuando no te quedas sin cartas, por ejemplo, en lo que es la partida. La parte del contorno o donde iría la carta, está como muy pegado y se ve mal. Debería aparte también seguir ese recorte ahí donde iría el slot de la carta. Debería ir con el mismo punto de fuga que la mesa. Eso debería serlo así. Lo mismo que los botones de las cartas. Perdón, de los power-ups. Deberían estar un poco más centrados en la parte de. alineados con las cartas y demás. Luego, las cartas del chin. Y. Y el botón del chin, quiero que la bajes un poquitito porque hay muy poco espacio entre las cartas y las cartas del rival con las cartas del medio y las cartas nuestras. Entonces siento que se puede ajustar un poco mejor para que quede a la misma altura todo y no dé la impresión que esté tan pegado. Así se ve un poco mejor. Bueno, dedícate básicamente a revisar todas las pantallas y cámbialas justamente para que se adapte muy bien a lo que son dispositivos móviles, tablets y celulares. Porque el juego eventualmente se va a jugar ahí. utiliza sub agentes para eso y las librerías que ya sabes cuáles son, las skills perdón de BTR UI, de Impeccable, Anti-A Slope, etc. Perdón."
- **L2** (2026-12-26, parent) A web page cannot turn or lock an iPhone's screen, so S1 is a cover that asks for the turn; the manifest asks Android for landscape once the game is installed.
