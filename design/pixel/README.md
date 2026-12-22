# CHIN CHIN: pixel foundation

Design only, no code in `src/`. Everything a screen needs is in `tokens.css` (import it as the first stylesheet).
Reference pages: `foundation.html` (every token, component, scene layer and bottle), `home.html` (the identity) and
`stage.html` (empty gameplay scene with labelled zones).
World: a Buenos Aires bodegón at night. Dark and warm, one theme, no switcher.

## Density rule (the one rule)

One art pixel (ap) = `--px` = N CSS px. N is 1 on phones and 2 from 900 px wide. Never any other value.

- Chrome, text and cards all use the same N. A card is 72 x 100 ap (72 x 100 CSS px on phone, 144 x 200 on desktop).
- Write every size as `calc(var(--px) * k)` or use `--s-1 ... --s-64`. No `%` or `vw` sizes for art, no fluid type.
- Breakpoints change N in whole steps only. Nothing scales between them.
- Cost: on a phone one art pixel is one CSS px, so text is small (VT323 body is 16 px) and cards are 72 px wide. A hand of
  four fits 390 px (288 + gaps). Do not enlarge cards to 2x on phone: they would not fit.
- Control heights are the exception: multiples of 24 CSS px (`--h-ctl` 48 phone / 72 desktop) so targets stay above 44.

## Palette roles (from the card palette; see swatches and contrast in foundation.html)

- Room: `--c-room` wall-800, `--c-room-deep` wall-900, `--wall-joint` plaster lines. Outline and hard shadow: `--ink-0`.
- Wood ramp: `--wood-900 800 700 600 500 300 100`. Panels and table = 700, bevel light 500, bevel shade 900.
- Text: `--c-text` bone-200, `--c-text-strong` bone-100, `--c-text-muted` bone-400 (on wall or sunk only, not on wood).
- Chalkboard: `--slate-800` with `--chalk`. Gold `--gold-500` = selected, highlight, focus ring. Red `--red-700` = primary action.
- Suits: `--c-oro --c-copa --c-espada --c-basto`. State: `--c-ok --c-warn --c-danger --c-info`; danger text uses `--red-100`.
- Power up kinds: `--c-ataque` red, `--c-defensa` blue, `--c-ventaja` gold.
- Components use role tokens (`--c-*`). Ramp tokens (`--wood-*` ...) are for new component skins only.

## Type (only these sizes)

- Display, Jersey 10 (`--font-display`): `--fs-title` 4U, `--fs-display` 3U, `--fs-h1` 2U, `--fs-h2` 1U. U = 18.667 px x N.
- Text, VT323 (`--font-text`): `--fs-body` 1T (16 px x N), `--fs-lead` 2T. Line height 1.5 (`--lh-body` = 24 ap).
- Classes: `.t-title .t-display .t-h1 .t-h2 .t-body .t-lead .t-muted .t-strong .t-chalk`. Mixed case, never all caps (except the title).
- Fonts are in `fonts/` (OFL, see `LICENCES.md`). Both cover `á é í ó ú ü ñ Ñ ¿ ¡`.

## Components (one line each)

- `.btn` + `.btn--primary | .btn--secondary`; size `.btn--lg`; `.btn--block`; states hover, `:active`, `:focus-visible`, `[disabled]`.
- `.panel` wood plank; `.panel--chalk` chalkboard; `.panel__title` gold title.
- `.seg` + `.seg__opt` (`role="radio"`, `aria-checked`): selected = gold + check mark.
- `.input` (+ `.field__label`, `.field__hint`, `.field__hint--error`); invalid = `aria-invalid="true"` plus a message that starts with a word.
- `.tag` + `--gold | --red | --green | --blue | --plain`.
- `.avatar` + `--sm 32 | --md 48 | --lg 64 | --xl 96`, content in `.avatar__art`; `.avatar--empty` is a free slot.
- `.pu` + `--sm 32 | --md 48 | --lg 64` and `--ataque | --defensa | --ventaja`, art in `.pu__art`, corner `.pu__badge`.
- `.toast` + `--ok | --warn | --error | --info`, with `.toast__icon`, `.toast__title`; `--float` for the fixed one.
- `.room` page background (wall, wainscot, checker floor); `.tabletop` wood surface; `.filete` painted divider.
- Helpers: `.stack`, `.cluster`, `.sr-only`, `.px-img` (pixelated images). Forced states for docs: `.is-hover .is-focus .is-pressed .is-disabled`.
- Copy icon symbols (`#i-ok #i-warn #i-error #i-info`, badges `#b-*`, placeholders `#p-*`) from the top of `foundation.html`.
- Cards: `assets/cards/*.svg` (real cards from branch `feature/cards-desgin-pixel-art`). Show images at `width: calc(var(--px) * <art width>)`.
- Scene, stage and cards in perspective: see the next three sections.

## Merged sections (17-19 of `tokens.css`)

Added at the handoff, add-only. Page-local copies stay in the pages for now (delete them when the components are built).

- 17 Power up states: kind mark along the bottom edge (spikes Ataque, bar Defensa, studs Ventaja), button reset, hover lift, focus ring,
  `.is-armed` `.is-spent` `.is-recovered` (+ `.pu__recover`) `.is-off`. Identical in 7 pages.
- 18 Avatar helpers: `.sk0-5` skin, `.hc0-5` hair, `.cl0-5` cloth, `.bg0-5` backdrop (set `--skin --hair --cloth --bg`), six avatar-only colours, `.avatar--hero` (128 ap).
- 19 Star rating: `.star` (11 ap), `.rival__nick`, `.rival__stars`, `.rival__score`.
- Not merged: `.sign` (title lettering). Its copies disagree (shadow depth, size, `--sign-y`); see `DESIGN.md` section 7.

## Handoff files

- `DESIGN.md`: what the implementation branch works from (identity, components, screens, copy changes, follow-ups, owner decisions, gaps).
- `index.html`: every mockup grouped, one click each.

## Do not

- No gradients for shading, no blur, no `border-radius`, no soft shadows, no rotated art, no `transform: scale`.
  Hard-stop gradients are allowed only to draw flat stripes and checkers on whole-ap boundaries.
- Depth = 1 ap outline with notched corners (`--pix-outline`), bevel lines inside, one hard offset shadow. Nothing else.
- No Press Start 2P, no caps-on-black, no NES.css white boxes, no CRT glow or scanlines as identity, no parchment or gold
  corner studs, no teal-grey with red and blue (Balatro), no mixed densities, no second theme.
- Never signal state by colour alone: pair it with an icon, a word, a check or the arrow marker.
- Text contrast 4.5:1 (3:1 for large display), focus ring always visible (gold 2 ap, offset 4 ap), touch targets 44 px or more.
- Motion only inside `@media (prefers-reduced-motion: no-preference)`, with `steps()` timing (see `home.html`).
- No raster images, no external URLs, no JavaScript for layout. Code comments and file names in English, UI copy in Spanish
  with the terms of `GLOSSARY.md` (Partida, Rival, Mazo, Montón, Power up, Mozo, Parroquiano).

## Perspective scene (S15, S16)

The viewer sits at the near end of a wooden table. Table edges rise at 1:2 (2 ap in, 1 ap up), plank seams converge on a vanishing
point above the far edge (phone: y 162, x 195), the bar counter, tile wall, bottle shelf and wall decor sit behind, smaller and darker.
Light: lamp over the table, a dithered 4-step pool on the wood, plaster glow on the wall, hard stepped shadows under every prop.
Only stepped lines, Bayer dither and flat colours; 4-tone wood ramp. Generated by `tools/scene.mjs` (`tools/build.sh`), do not hand-edit the SVGs.

- Canvas (fixed, centred, art pixels): phone 390 x 844 (N = 1), desktop 720 x 450 (N = 2, from 900 px). Other viewport sizes get black bands.
- `.scene` (page; add `.scene--stage` for gameplay) > `.scene__frame` > `.scene__room` (top layer) + `.scene__table` (bottom layer) + content.
  Home: phone room 392 + table 452, far edge y 412, front edge y 800. Desktop room 214, far edge 228, front 424.
  Stage: phone room 268, far edge 288; desktop room 150, far edge 164 (deeper table, no wall clutter behind the rival).
- Place content with `.at` (`--x`, `--y` in ap from the frame's top-left; `.at--c` centres it). Never position art with %.
- Text over the scene sits on `.panel--chalk`, a button or a wall area with at least 4.5:1 (title: bone on wall 9:1, gold 7:1).

## Cards in perspective (convention)

Cards are frontal 72 x 100 art and are never skewed, rotated or scaled. They stand upright like billboards on the table plane:
- `.stand` wraps the card: its bottom edge is the contact point, plus a hard stepped ground shadow cast right (`.stand--l` mirrors it left).
- Depth comes from overlap, the far edge and the smaller props (bottles S/M/L by distance), never from shrinking the card.
- Far cards (Rival hand, their Mazo): `.stand--peek` / `.zone--peek` show only the top 52 ap, as if held behind the table edge.
- Hand fans overlap by 16 ap (`.stage__hand`); the home fan uses a 50 ap step with a shallow arc.

## Stage layout (for the table screen)

`stage.html` is the empty stage; replace each `.zone` with the real component. Zones use `--yf` (far edge y), `--mid-y`, `--near-y`.
- `.stage__hud` power up slots (left) and Pausa (right); the lamp stays visible between. Slots are 44 ap (`.pu--sm` frame).
- `.stage__far` row on the far edge: Rival avatar (`.avatar--md`, 56 ap), their hand (`.stage__hand` of `.stand--peek`), their Mazo.
- `.stage__mid` two Montones in `.stage__piles` and the CHIN button in `.stage__call` (below on phone, right on desktop).
- `.stage__near` your hand (4 cards, fan 240 ap wide) and your Mazo near the front edge. 4 cards at 72 ap fit 390 px with margin.
- Placeholder: `.zone` (+ `--peek --slot --avatar --btn --tall`), dashed gold outline and a flat dark fill so labels pass 4.5:1.

## Scenery assets (`assets/scenery/`)

- Scene layers: `scene-{phone,wide,stage-phone,stage-wide}-{room,table}.svg` (room = wall, bar, lamp, stools; table = floor, wood, props).
- Bottles (invented names, category cues only, no real brand or logo), L size about 14 x 44 ap: `bottles/fernet-bronca` (dark, gold neck),
  `cerveza-chamuyo` (amber, white and blue), `birra-mufa` (green, red and gold), `malbec-don-fulano` (dark green, cream label, grapes),
  `vermut-palermo` (red, squat), `sifon-chispa` (blue siphon, steel head), `damajuana-vino-de-la-casa` (demijohn, wicker), `jarra-pinguino`.
  S (26 ap) and M (34 ap) variants are drawn in the scene by the same code.
- Props: `props/` vaso-fernet, chopp, copa-vino, cortado, cenicero, mani, anotador. Old v1 files (`lamp`, `light`, `glow`, `shelf`, `props`) are kept for other screens.

## Screenshots (`tools/`)

Chrome or Edge (set `CHROME=` to override), Python with Pillow for the phone crop. Output goes to `shots/`.
- `tools/shot.sh <page.html> <out.png> [w=1440] [h=900] [scale=1]` desktop shot.
- `tools/phone.sh <page.html> <out.png> [scale=2] [h=844]` 390 px phone shot: headless windows are at least about 500 px wide, so it
  loads the page in a 390 px iframe inside a 500 px window and crops the left part. Use scale 3 for `*-3x.png`.
- `tools/build.sh` regenerates the scene SVGs and sprites (Node 18+).
Saved shots: `foundation.png`, `home-phone.png` (2x), `home-phone-3x.png`, `home-desktop.png`, `stage-phone.png`, `stage-desktop.png`.
`home.html` and `stage.html` are single responsive files (breakpoint 900 px).
