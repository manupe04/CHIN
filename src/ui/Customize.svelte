<!--
  Customize (design/pixel/customize.html): the name and the portrait of the person playing. A preview with the
  name field, Sorprendeme and Deshacer; the choice between a built Avatar and an own picture; and, for a built
  Avatar, six rows of tiles (Piel, Peinado, Tinte, Sombrero, Accesorio, Fondo), each tile a small portrait with
  that piece on. Every choice applies and is saved at once: there is nothing to confirm.

  It is the content of the customization screen (src/ui/screens/Custom.svelte), which gives it the scene and the
  scrolling body. It takes no props: it reads and writes the saved settings (`app`).

  Behaviour
    name      saved on leaving the field. An empty name is not saved: the one before stays and the field says so.
    tiles     one radio group per piece: Tab reaches the chosen tile, the arrow keys choose a neighbour.
    Fondo     choosing a backdrop drops the recipe's own cloth colour, so the shirt follows the backdrop.
    Deshacer  goes back to the Avatar from before the last Sorprendeme; disabled until there is one.
    picture   "Usar mi foto" shows the picture panel; the built Avatar is kept and comes back with "Armar Avatar".
-->
<script lang="ts">
  import {
    BACKDROPS,
    EXTRAS,
    HAIRS,
    HAIR_COLORS,
    HATS,
    SKINS,
    avatarSvg,
    randomAvatar,
    type AvatarRecipe,
    type Portrait as PortraitRecipe,
  } from '../avatar/avatar';
  import { app } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import { fileToPhoto } from '../lib/photo';
  import Btn from './Btn.svelte';
  import Icon from './atoms/Icon.svelte';
  import Panel from './atoms/Panel.svelte';
  import Portrait from './atoms/Portrait.svelte';
  import Seg from './atoms/Seg.svelte';
  import Group from './screens/options/Group.svelte';
  import { DIE } from './screens/options/glyphs';

  const t = $derived(i18n.t);

  /** Copy this screen needs and the dictionary does not have yet (see the T5 report). */
  const MISSING = {
    es: {
      preview: 'Vista previa',
      name: 'Nombre',
      nameCount: (n: number, max: number) => `${n} de ${max}`,
      nameMax: (max: number) => `Hasta ${max} letras`,
      nameEmpty: 'Falta el nombre. Escribí al menos una letra.',
      undo: 'Deshacer',
      autosave: 'Los cambios se guardan solos.',
      portrait: 'Tu retrato',
      build: 'Armar Avatar',
      usePhoto: 'Usar mi foto',
      pieces: 'Piezas del Avatar',
      tone: (n: number) => `Tono ${n}`,
      hairColors: ['Negro', 'Castaño', 'Colorado', 'Rubio', 'Canoso', 'Bordó'],
      backdrops: ['Pared', 'Vino', 'Verde botella', 'Azul sifón', 'Mostaza', 'Pizarra'],
      yourFile: 'Tu archivo',
      inGame: 'En el juego',
      yourFileAlt: 'Tu imagen, tal como la elegiste',
      inGameAlt: 'Tu imagen reducida a 32 por 32 píxeles',
      photoHow: 'Se recorta al centro y se achica a 32 × 32 píxeles, igual que un Avatar armado.',
      photoNone: 'Todavía no elegiste una imagen. Mientras tanto se ve tu Avatar armado.',
      chooseOther: 'Elegir otra imagen',
      photoSwitch:
        'El cambio de retrato se aplica al toque. Tu Avatar armado queda guardado: tocá Armar Avatar y vuelve como estaba.',
    },
    en: {
      preview: 'Preview',
      name: 'Name',
      nameCount: (n: number, max: number) => `${n} of ${max}`,
      nameMax: (max: number) => `Up to ${max} letters`,
      nameEmpty: 'The name is missing. Type at least one letter.',
      undo: 'Undo',
      autosave: 'Changes are saved on their own.',
      portrait: 'Your portrait',
      build: 'Build Avatar',
      usePhoto: 'Use my picture',
      pieces: 'Avatar pieces',
      tone: (n: number) => `Tone ${n}`,
      hairColors: ['Black', 'Brown', 'Ginger', 'Blond', 'Grey', 'Burgundy'],
      backdrops: ['Wall', 'Wine', 'Bottle green', 'Siphon blue', 'Mustard', 'Slate'],
      yourFile: 'Your file',
      inGame: 'In the game',
      yourFileAlt: 'Your picture, as you chose it',
      inGameAlt: 'Your picture reduced to 32 by 32 pixels',
      photoHow: 'It is cropped to the centre and reduced to 32 × 32 pixels, like a built Avatar.',
      photoNone: 'You have not chosen a picture yet. Meanwhile your built Avatar is shown.',
      chooseOther: 'Choose another picture',
      photoSwitch:
        'The portrait changes right away. Your built Avatar is kept: press Build Avatar and it comes back as it was.',
    },
  };
  const extra = $derived(MISSING[i18n.lang]);

  const NAME_MAX = 16;
  const id = $props.id();
  /** With the text size Grande the preview stops following the scroll: it would cover most of the body. */
  const grande = $derived(app.settings.look.text > 0);

  // ---- name: typed into a draft, saved on leaving the field ----
  let draft = $state(app.settings.name);
  let nameError = $state(false);
  function commitName() {
    if (!draft.trim()) {
      nameError = true;
      return;
    }
    nameError = false;
    app.settings.name = draft;
    app.save();
  }

  // ---- built Avatar ----
  type Part = keyof AvatarRecipe;
  type Choice = string | number;
  interface Tile {
    value: Choice;
    name: string;
    /** The cropped portrait with this piece on, or nothing for "Ninguno", which is shown as a word. */
    art: string | null;
  }
  /** What each row shows of the 32 x 32 portrait: a 24 x 24 window, drawn at 2 art pixels per pixel. */
  const CROP: Record<Part, string> = {
    skin: '4 2 24 24',
    hair: '4 0 24 24',
    hairColor: '4 2 24 24',
    hat: '4 0 24 24',
    extra: '4 6 24 24',
    bg: '4 8 24 24',
  };

  /** One row per piece, every tile drawn on the Avatar as it is now. */
  const rows = $derived.by(() => {
    const avatar = $state.snapshot(app.settings.avatar) as PortraitRecipe;
    const row = (part: Part, values: readonly Choice[], names: readonly string[]) => {
      const tiles: Tile[] = values.map((value, i) => {
        const recipe = { ...avatar, [part]: value } as PortraitRecipe;
        // A backdrop tile shows the shirt that comes with that backdrop, which is what choosing it gives.
        if (part === 'bg') delete recipe.cloth;
        const art = value === 'ninguno' ? null : avatarSvg(recipe).replace('viewBox="0 0 32 32"', `viewBox="${CROP[part]}"`);
        return { value, name: names[i], art };
      });
      const at = Math.max(0, values.indexOf(avatar[part]));
      return { part, tiles, at };
    };
    const count = (list: readonly unknown[]) => list.map((_, i) => i);
    return [
      row('skin', count(SKINS), SKINS.map((_, i) => extra.tone(i + 1))),
      row('hair', HAIRS, HAIRS.map((h) => t.hairs[h])),
      row('hairColor', count(HAIR_COLORS), extra.hairColors),
      row('hat', HATS, HATS.map((h) => t.hats[h])),
      row('extra', EXTRAS, EXTRAS.map((e) => t.extras[e])),
      row('bg', count(BACKDROPS), extra.backdrops),
    ];
  });

  function choose(part: Part, value: Choice) {
    const avatar = app.settings.avatar as unknown as Record<string, Choice | undefined>;
    if (avatar[part] === value) return;
    avatar[part] = value;
    // The shirt follows the backdrop unless the recipe says otherwise; a chosen backdrop takes that say away.
    if (part === 'bg') delete avatar.cloth;
    app.save();
  }
  /** Arrow keys choose the neighbour and move the focus with it, like native radios (and like Seg). */
  function onTileKey(e: KeyboardEvent, part: Part, tiles: Tile[], at: number) {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (at + step + tiles.length) % tiles.length;
    choose(part, tiles[next].value);
    (e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('.tile')[next]?.focus();
  }

  /** The Avatar from before the last Sorprendeme, while it can still be taken back. */
  let before = $state.raw<PortraitRecipe | null>(null);
  let rolls = 0;
  function surprise() {
    before = $state.snapshot(app.settings.avatar) as PortraitRecipe;
    app.settings.avatar = randomAvatar(`${Date.now()}-${rolls++}`);
    app.save();
  }
  function undo() {
    if (!before) return;
    app.settings.avatar = before;
    before = null;
    app.save();
  }

  // ---- own picture ----
  let mode = $state<'build' | 'photo'>(app.photo ? 'photo' : 'build');
  /** The picture set aside while the built Avatar is showing, so going back to "Usar mi foto" brings it back. */
  let kept: string | null = null;
  let photoError = $state(false);
  let picker: HTMLInputElement | undefined = $state();

  function setMode(next: 'build' | 'photo') {
    mode = next;
    photoError = false;
    if (next === 'build' && app.photo) {
      kept = app.photo;
      app.setPhoto(null);
    } else if (next === 'photo' && !app.photo && kept) {
      if (app.setPhoto(kept)) kept = null;
    }
  }
  async function pick(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      photoError = !app.setPhoto(await fileToPhoto(file));
    } catch {
      photoError = true;
    }
  }
  function removePhoto() {
    kept = null;
    photoError = false;
    app.setPhoto(null);
  }
</script>

<div class="cz" class:cz--grande={grande}>
  <aside class="cz__side" aria-label={extra.preview}>
    <div class="preview">
      <Portrait recipe={app.settings.avatar} photo={app.photo} title={app.name} size="hero" />
      <div class="preview__fields">
        <div>
          <div class="field__row">
            <label class="field__label" for="{id}-name">{extra.name}</label>
            <span class="field__count" aria-hidden="true">{extra.nameCount(draft.length, NAME_MAX)}</span>
          </div>
          <input
            class="input"
            id="{id}-name"
            type="text"
            maxlength={NAME_MAX}
            placeholder={t.guest}
            autocomplete="nickname"
            spellcheck="false"
            aria-invalid={nameError ? 'true' : undefined}
            aria-describedby="{id}-name-max{nameError ? ` ${id}-name-error` : ''}"
            bind:value={draft}
            onchange={commitName}
          />
          <span class="sr-only" id="{id}-name-max">{extra.nameMax(NAME_MAX)}</span>
          {#if nameError}
            <p class="field__hint field__hint--error" id="{id}-name-error" role="alert">{extra.nameEmpty}</p>
          {/if}
        </div>
        <div class="preview__acts">
          <Btn disabled={mode === 'photo'} onclick={surprise}>
            <svg class="ico ico--sq" viewBox={DIE.box} aria-hidden="true" focusable="false">{@html DIE.body}</svg>{t.surprise}
          </Btn>
          <Btn disabled={mode === 'photo' || !before} onclick={undo}>{extra.undo}</Btn>
        </div>
      </div>
      <p class="preview__note">{extra.autosave}</p>
    </div>
  </aside>

  <div class="cz__main">
    <div class="mode">
      <Group label={extra.portrait} id="{id}-mode">
        <Seg
          full
          labelledby="{id}-mode"
          options={[
            { value: 'build', label: extra.build },
            { value: 'photo', label: extra.usePhoto },
          ]}
          value={mode}
          onchange={setMode}
        />
      </Group>
    </div>

    <input class="file" type="file" accept="image/*" bind:this={picker} onchange={pick} tabindex="-1" aria-hidden="true" />

    {#if mode === 'build'}
      <Panel class="cats" label={extra.pieces}>
        {#each rows as row (row.part)}
          {@const label = t.avatarParts[row.part]}
          <Group {label} id="{id}-{row.part}" value={row.tiles[row.at].name}>
            <!-- svelte-ignore a11y_interactive_supports_focus -->
            <div
              class="tiles"
              role="radiogroup"
              aria-labelledby="{id}-{row.part}"
              onkeydown={(e) => onTileKey(e, row.part, row.tiles, row.at)}
            >
              {#each row.tiles as tile, i (tile.value)}
                <button
                  type="button"
                  class="tile"
                  role="radio"
                  aria-checked={i === row.at}
                  aria-label="{label}: {tile.name}"
                  tabindex={i === row.at ? 0 : -1}
                  onclick={() => choose(row.part, tile.value)}
                >
                  <span class="tile__art">
                    {#if tile.art}{@html tile.art}{:else}<span class="tile__none ts-keep">{tile.name}</span>{/if}
                  </span>
                  <Icon name="i-ok" class="tile__ok" />
                </button>
              {/each}
            </div>
          </Group>
        {/each}
      </Panel>
    {:else}
      <Panel class="photo">
        {#if app.photo}
          <div class="photo__pair">
            <figure>
              <img class="photo__src" src={app.photo} alt={extra.yourFileAlt} />
              <figcaption>{extra.yourFile}</figcaption>
            </figure>
            <Icon name="i-chevron" class="photo__to" />
            <figure>
              <Portrait recipe={app.settings.avatar} photo={app.photo} title={extra.inGameAlt} size="hero" />
              <figcaption>{extra.inGame}</figcaption>
            </figure>
          </div>
        {:else}
          <p>{extra.photoNone}</p>
        {/if}
        <p>{extra.photoHow}</p>
        <p class="keep"><Icon name="i-info" /><span>{t.photoNote}</span></p>
        {#if photoError}
          <p class="err" role="alert"><Icon name="i-error" /><span>{t.photoError}</span></p>
        {/if}
        <div class="photo__btns">
          <Btn onclick={() => picker?.click()}>{app.photo ? extra.chooseOther : t.uploadPhoto}</Btn>
          <Btn disabled={!app.photo} onclick={removePhoto}>{t.removePhoto}</Btn>
        </div>
        <p>{extra.photoSwitch}</p>
      </Panel>
    {/if}
  </div>
</div>

<style>
  /* Sizes are art pixels. Portrait: the preview is a wooden bar across the body that stays in view while the
     pieces scroll under it. Landscape: preview card on the left, pieces on the right. */
  .cz {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: var(--s-8);
  }
  .cz__side {
    position: sticky;
    top: 0;
    z-index: 5;
    margin-inline: calc(var(--px) * -12);
  }
  .cz--grande .cz__side {
    position: static;
  }
  .preview {
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-12);
    padding: var(--s-12) var(--s-8) var(--s-12) var(--s-12);
    background-color: var(--wood-700);
    background-image: repeating-linear-gradient(0deg, transparent 0 calc(var(--px) * 11), rgba(26, 16, 12, 0.28) 0 calc(var(--px) * 12));
    box-shadow:
      inset 0 var(--px) 0 0 var(--wood-500),
      inset 0 calc(var(--px) * -2) 0 0 var(--wood-900),
      0 calc(var(--px) * 4) 0 0 var(--ink-0);
  }
  .preview__fields {
    flex: 1 1 0;
    min-width: 0;
    display: grid;
    gap: var(--s-8);
    align-content: center;
    padding-right: var(--s-4);
  }
  .field__row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--s-8);
    margin-bottom: var(--s-4);
  }
  .field__row .field__label {
    margin: 0;
  }
  .field__count {
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-text);
    color: var(--bone-200);
    white-space: nowrap;
  }
  .preview__acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-8);
  }
  .preview__acts :global(.btn) {
    flex: 1 1 auto;
    margin: 0 0 calc(var(--px) * 4);
    padding-inline: var(--s-8);
  }
  .preview__note {
    flex: 0 0 100%;
    margin: 0;
    text-align: center;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-100);
  }

  .mode {
    padding: var(--s-8) 0 var(--s-4);
  }
  .file {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }

  /* The pieces. Six tiles of 54 ap need 344 ap with 4 ap between them: the panel reaches 4 ap into the body's
     side padding so they fit a phone even next to a scrollbar. */
  .cz__main :global(.cats) {
    margin: 0 calc(var(--px) * -4);
    padding: var(--s-8);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(6, calc(var(--px) * 54));
    column-gap: var(--s-4);
    justify-content: center;
    padding-bottom: var(--s-4);
  }
  .tile {
    --ol-c: var(--ink-0);
    position: relative;
    box-sizing: border-box;
    width: calc(var(--px) * 54);
    height: calc(var(--px) * 54);
    padding: var(--s-3);
    background: var(--wood-600);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--wood-500),
      inset 0 calc(var(--px) * -1) 0 0 var(--wood-900),
      0 calc(var(--px) * 3) 0 0 var(--ink-0);
    -webkit-tap-highlight-color: transparent;
  }
  @media (hover: hover) {
    .tile:hover {
      background: var(--wood-500);
    }
  }
  .tile__art {
    display: block;
    width: calc(var(--px) * 48);
    height: calc(var(--px) * 48);
    overflow: hidden;
    background: var(--wall-900);
    box-shadow: 0 0 0 var(--px) var(--ink-0);
  }
  .tile__art :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    shape-rendering: crispEdges;
  }
  /* "Ninguno": a word inside a dashed slot, never an empty square */
  .tile__none {
    display: grid;
    place-items: center;
    height: 100%;
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-text);
    color: var(--bone-300);
    background-image:
      linear-gradient(90deg, var(--wood-500) 50%, transparent 0), linear-gradient(90deg, var(--wood-500) 50%, transparent 0),
      linear-gradient(0deg, var(--wood-500) 50%, transparent 0), linear-gradient(0deg, var(--wood-500) 50%, transparent 0);
    background-size:
      calc(var(--px) * 6) var(--s-2),
      calc(var(--px) * 6) var(--s-2),
      var(--s-2) calc(var(--px) * 6),
      var(--s-2) calc(var(--px) * 6);
    background-position:
      left top,
      left bottom,
      left top,
      right top;
    background-repeat: repeat-x, repeat-x, repeat-y, repeat-y;
  }
  /* The chosen tile: gold plate, double outline and a check in the corner (shape, not only colour). */
  .tile :global(.tile__ok) {
    display: none;
    position: absolute;
    top: calc(var(--px) * -7);
    right: calc(var(--px) * -7);
    padding: var(--px);
    background: var(--ink-0);
    color: var(--gold-500);
    box-shadow: 0 0 0 var(--px) var(--gold-500);
  }
  .tile[aria-checked='true'] {
    z-index: 1;
    background: var(--gold-500);
    box-shadow:
      0 0 0 var(--px) var(--ink-0),
      0 0 0 calc(var(--px) * 3) var(--gold-500),
      0 0 0 calc(var(--px) * 4) var(--ink-0),
      inset 0 var(--px) 0 0 var(--gold-100),
      inset 0 calc(var(--px) * -2) 0 0 var(--gold-600),
      calc(var(--px) * 1) calc(var(--px) * 7) 0 0 var(--ink-0);
  }
  .tile[aria-checked='true'] :global(.tile__ok) {
    display: block;
  }
  .tile:focus-visible {
    z-index: 2;
    outline: calc(var(--px) * 2) solid var(--bone-100);
    outline-offset: calc(var(--px) * 5);
  }

  /* Own picture: the file as chosen, an arrow, and what the game shows. */
  .cz__main :global(.photo) {
    display: grid;
    gap: var(--s-12);
    padding: var(--s-12);
  }
  .cz__main :global(.photo p) {
    margin: 0;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-100);
  }
  .photo__pair {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-8);
  }
  .photo__pair figure {
    margin: 0;
    display: grid;
    gap: var(--s-6);
    justify-items: center;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-100);
  }
  .photo__src {
    display: block;
    width: calc(var(--px) * 128);
    height: calc(var(--px) * 128);
    margin: var(--s-4);
    object-fit: cover;
    box-shadow:
      0 0 0 var(--px) var(--ink-0),
      0 0 0 calc(var(--px) * 4) var(--wood-500),
      0 0 0 calc(var(--px) * 5) var(--ink-0);
  }
  .photo__pair :global(.photo__to) {
    color: var(--gold-500);
  }
  .keep {
    display: flex;
    gap: var(--s-8);
    align-items: flex-start;
  }
  .keep :global(svg) {
    margin-top: var(--s-4);
    color: var(--blue-300);
  }
  .photo__btns {
    display: grid;
    gap: var(--s-12);
  }
  .photo__btns :global(.btn) {
    margin: 0 0 calc(var(--px) * 4);
    padding-inline: var(--s-8);
  }

  @media (orientation: landscape) {
    .cz {
      display: grid;
      grid-template-columns: calc(var(--px) * 236) 1fr;
      column-gap: var(--s-16);
      align-items: start;
    }
    /* The card is taller than the body of the wide canvas, so it scrolls with the pieces instead of sticking. */
    .cz__side {
      position: static;
      margin: 0;
    }
    .preview {
      --ol-c: var(--ink-0);
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
      padding: var(--s-16);
      box-shadow:
        var(--pix-outline),
        inset 0 var(--px) 0 0 var(--wood-500),
        inset var(--px) 0 0 0 var(--wood-500),
        inset 0 calc(var(--px) * -2) 0 0 var(--wood-900),
        calc(var(--px) * 4) calc(var(--px) * 4) 0 0 var(--ink-0);
    }
    .preview :global(.avatar-frame) {
      align-self: center;
    }
    .preview__fields {
      flex: none;
      padding: 0;
    }
    .preview__acts {
      flex-direction: column;
    }
    .preview__note {
      flex: none;
    }
    .mode {
      padding: 0 0 var(--s-4);
    }
    .cz__main :global(.cats) {
      margin: 0;
      padding: var(--s-12);
    }
    .tiles {
      column-gap: var(--s-6);
      justify-content: space-between;
    }
    .photo__pair {
      justify-content: center;
      gap: var(--s-24);
    }
    .photo__btns {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
