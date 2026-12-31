<!--
  Customize: the name and the portrait of the person playing, in two columns. On the left the name, the preview with
  its two actions and the choice between a built Avatar and an own picture; on the right, for a built Avatar, a tab
  per piece with the options of the chosen piece under them. Every choice applies and is saved at once: there is
  nothing to confirm. It fits a phone lying down without scrolling and grows on a tablet.

  It is the content of src/ui/screens/Custom.svelte. It takes no props: it reads and writes the saved settings.

  Behaviour
    name      saved on leaving the field. An empty name is not saved: the one before stays and the field says so.
    pieces    a tab list, then one radio group. In both, Tab reaches the current item and the arrows move.
    Fondo     choosing a backdrop drops the recipe's own cloth colour, so the shirt follows the backdrop.
    Deshacer  goes back to the Avatar from before the last Sorprendeme; disabled until there is one.
    picture   "Usar mi foto" shows the picture actions; the built Avatar is kept and comes back with "Armar Avatar".
-->
<script lang="ts">
  import {
    BACKDROPS,
    EXTRAS,
    FACES,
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
  import { vuelta } from '../game/vuelta.svelte';
  import type { GameBack } from '../lib/storage';
  import { cardLayout, placementTransform } from './pixel/layout';
  import { i18n } from '../lib/i18n.svelte';
  import { fileToPhoto } from '../lib/photo';
  import Btn from './Btn.svelte';
  import Icon from './atoms/Icon.svelte';
  import Portrait from './atoms/Portrait.svelte';
  import Seg from './atoms/Seg.svelte';
  import { DIE } from './screens/options/glyphs';

  const t = $derived(i18n.t);
  const x = $derived(i18n.t.custom);

  const NAME_MAX = 16;
  const id = $props.id();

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
  /** The pieces of the Avatar, and the Dorso of the cards once there is more than one to choose. */
  type Part = keyof AvatarRecipe | 'back';
  type Choice = string | number;
  const PARTS = $derived<Part[]>(['face', 'skin', 'hair', 'hairColor', 'hat', 'extra', 'bg', ...(vuelta.prizes.length ? (['back'] as const) : [])]);
  /**
   * What every option shows of the 32 x 32 portrait: a 28 x 30 window with room for the widest hat and the
   * neckerchief. One window for all the pieces, so the face stays where it is from one tab to the next.
   */
  const CROP = '2 0 28 30';
  const partName = (part: Part) => (part === 'face' ? x.face : part === 'back' ? x.back : t.avatarParts[part]);

  let part = $state<Part>('face');

  const count = (list: readonly unknown[]) => list.map((_, i) => i);
  function choices(of: Part): [readonly Choice[], readonly string[]] {
    switch (of) {
      case 'face':
        return [FACES, FACES.map((f) => x.faces[f])];
      case 'skin':
        return [count(SKINS), SKINS.map((_, i) => x.tone(i + 1))];
      case 'hair':
        return [HAIRS, HAIRS.map((h) => t.hairs[h])];
      case 'hairColor':
        return [count(HAIR_COLORS), x.hairColors];
      case 'back':
        const backs: GameBack[] = ['rojo', ...vuelta.prizes.map((p) => p.back)];
        return [backs, backs.map((b) => x.backs[b])];
      case 'hat':
        const hats = [...HATS, ...vuelta.prizes.map((p) => p.hat)];
        return [hats, hats.map((h) => t.hats[h])];
      case 'extra':
        return [EXTRAS, EXTRAS.map((e) => t.extras[e])];
      case 'bg':
        return [count(BACKDROPS), x.backdrops];
    }
  }

  /** A card seen from behind, out of the drawings that Sprites.svelte keeps on the page. */
  function backSvg(backColour: GameBack): string {
    const { base, parts } = cardLayout(null, { back: true, backColour });
    const uses = parts.map((p) => `<use href="#${p.id}" transform="${placementTransform(p)}"/>`).join('');
    return `<svg viewBox="0 0 72 100" shape-rendering="crispEdges" aria-hidden="true"><use href="#${base}"/>${uses}</svg>`;
  }

  /** The options of the current piece, each drawn on the Avatar as it is now. */
  const row = $derived.by(() => {
    const avatar = $state.snapshot(app.settings.avatar) as PortraitRecipe;
    const [values, names] = choices(part);
    if (part === 'back') {
      const tiles = values.map((value, i) => ({ value, name: names[i], art: backSvg(value as GameBack) }));
      return { tiles, at: Math.max(0, values.indexOf(app.settings.back)) };
    }
    const tiles = values.map((value, i) => {
      const recipe = { ...avatar, [part]: value } as PortraitRecipe;
      // A backdrop tile shows the shirt that comes with that backdrop, which is what choosing it gives.
      if (part === 'bg') delete recipe.cloth;
      // "Ninguno" is shown as a word.
      const art = value === 'ninguno' ? null : avatarSvg(recipe).replace('viewBox="0 0 32 32"', `viewBox="${CROP}"`);
      return { value, name: names[i], art };
    });
    // A recipe without a face wears the first one.
    const at = Math.max(0, values.indexOf(avatar[part] ?? values[0]));
    return { tiles, at };
  });

  function choose(value: Choice) {
    if (row.tiles[row.at].value === value) return;
    if (part === 'back') {
      app.settings.back = value as GameBack;
      return app.save();
    }
    const avatar = app.settings.avatar as unknown as Record<string, Choice | undefined>;
    avatar[part] = value;
    // The shirt follows the backdrop unless the recipe says otherwise; a chosen backdrop takes that say away.
    if (part === 'bg') delete avatar.cloth;
    app.save();
  }

  /** Arrow keys (and Home / End) give the next index in a list of `length`, or null for any other key. */
  function arrow(e: KeyboardEvent, at: number, length: number): number | null {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step && e.key !== 'Home' && e.key !== 'End') return null;
    e.preventDefault();
    if (e.key === 'Home') return 0;
    if (e.key === 'End') return length - 1;
    return (at + step + length) % length;
  }
  const focus = (e: KeyboardEvent, selector: string, at: number) =>
    (e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>(selector)[at]?.focus();

  function onTabKey(e: KeyboardEvent) {
    const next = arrow(e, PARTS.indexOf(part), PARTS.length);
    if (next === null) return;
    part = PARTS[next];
    focus(e, '[role="tab"]', next);
  }
  function onTileKey(e: KeyboardEvent) {
    const next = arrow(e, row.at, row.tiles.length);
    if (next === null) return;
    choose(row.tiles[next].value);
    focus(e, '[role="radio"]', next);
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

<div class="cz">
  <section class="cz__you" aria-label={x.preview}>
    <div class="name">
      <label class="name__label" for="{id}-name">{x.name}</label>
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
      <span class="sr-only" id="{id}-name-max">{x.nameMax(NAME_MAX)}</span>
    </div>
    {#if nameError}
      <p class="err" id="{id}-name-error" role="alert">{x.nameEmpty}</p>
    {/if}

    <div class="look">
      <Portrait recipe={app.settings.avatar} photo={app.photo} title={app.name} size="hero" class="cz__portrait" />
      <div class="look__acts">
        {#if mode === 'build'}
          <Btn onclick={surprise}>
            <svg class="ico ico--sq" viewBox={DIE.box} aria-hidden="true" focusable="false">{@html DIE.body}</svg>{t.surprise}
          </Btn>
          <Btn disabled={!before} onclick={undo}>{x.undo}</Btn>
        {:else}
          <Btn onclick={() => picker?.click()}>{app.photo ? x.chooseOther : t.uploadPhoto}</Btn>
          <Btn disabled={!app.photo} onclick={removePhoto}>{t.removePhoto}</Btn>
        {/if}
      </div>
    </div>

    <Seg
      full
      label={x.portrait}
      options={[
        { value: 'build', label: x.build },
        { value: 'photo', label: x.usePhoto },
      ]}
      value={mode}
      onchange={setMode}
    />
    <input class="file" type="file" accept="image/*" bind:this={picker} onchange={pick} tabindex="-1" aria-hidden="true" />
    <p class="autosave">{x.autosave}</p>
  </section>

  <div class="cz__pick">
    {#if mode === 'build'}
      <!-- svelte-ignore a11y_interactive_supports_focus -->
      <div class="tabs" role="tablist" aria-label={x.pieces} onkeydown={onTabKey}>
        {#each PARTS as p (p)}
          <button
            type="button"
            class="tab"
            id="{id}-tab-{p}"
            role="tab"
            aria-selected={p === part}
            aria-controls="{id}-panel"
            tabindex={p === part ? 0 : -1}
            onclick={() => (part = p)}
          >
            {partName(p)}
          </button>
        {/each}
      </div>
      <div class="panel options" id="{id}-panel" role="tabpanel" aria-labelledby="{id}-tab-{part}">
        <p class="options__name"><span>{partName(part)}:</span> <strong>{row.tiles[row.at].name}</strong></p>
        <!-- svelte-ignore a11y_interactive_supports_focus -->
        <div class="tiles" class:tiles--two={row.tiles.length === 2} class:tiles--four={row.tiles.length > 6} class:tiles--many={row.tiles.length > 8} role="radiogroup" aria-label={partName(part)} onkeydown={onTileKey}>
          {#each row.tiles as tile, i (tile.value)}
            <button
              type="button"
              class="tile"
              role="radio"
              aria-checked={i === row.at}
              aria-label="{partName(part)}: {tile.name}"
              tabindex={i === row.at ? 0 : -1}
              onclick={() => choose(tile.value)}
            >
              {#if tile.art}
                <span class="tile__art">{@html tile.art}</span>
              {:else}
                <span class="tile__none">{tile.name}</span>
              {/if}
              <Icon name="i-ok" class="tile__ok" />
            </button>
          {/each}
        </div>
      </div>
    {:else}
      <div class="panel photo">
        <p>{app.photo ? x.photoHow : x.photoNone}</p>
        <p class="keep"><Icon name="i-info" /><span>{t.photoNote} {x.photoKept}</span></p>
        {#if photoError}
          <p class="err" role="alert"><Icon name="i-error" /><span>{t.photoError}</span></p>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  /* The portrait on the left, its pieces on the right. --k is the whole factor of the option art,
     28 x 30 art pixels; --av (on the portrait) a whole multiple of its 32. */
  .cz {
    --k: 3;
    display: grid;
    grid-template-columns: minmax(0, 20rem) minmax(0, 26rem);
    justify-content: center;
    align-items: start;
    gap: var(--s-12) var(--s-32);
  }
  .cz__you,
  .cz__pick {
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
    min-width: 0;
  }

  .name {
    display: flex;
    align-items: center;
    gap: var(--s-12);
  }
  .name__label {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--c-text);
  }
  .name .input {
    flex: 1 1 0;
    min-width: 0;
  }
  .cz .err {
    margin: 0;
  }

  .look {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-16);
  }
  .look__acts {
    align-self: stretch;
    min-width: 0;
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: var(--s-12);
  }
  .cz :global(.cz__portrait) {
    --av: 192;
  }
  .look__acts :global(.btn) {
    margin: 0 0 var(--s-4);
    padding-inline: var(--s-8);
  }
  .file {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }
  .autosave {
    margin: 0;
    text-align: center;
    font: 400 var(--fs-small) / var(--lh-small) var(--font-text);
    color: var(--c-text-muted);
  }

  /* Seven pieces in two rows, the second one sharing the width between three. */
  .tabs {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: var(--s-4);
  }
  .tab {
    grid-column: span 3;
    box-sizing: border-box;
    min-width: 0;
    min-height: 44px;
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-display);
    background: var(--wall-600);
    box-shadow: inset 0 0 0 var(--px) var(--ink-0);
    -webkit-tap-highlight-color: transparent;
  }
  .tab:nth-child(n + 5) {
    grid-column: span 4;
  }
  /* With the Dorso they are eight: two rows of four. */
  .tab:first-child:nth-last-child(8) ~ .tab {
    grid-column: span 3;
  }
  .cz .tab {
    color: var(--bone-100);
  }
  .cz .tab[aria-selected='true'] {
    color: var(--ink);
    background: var(--gold-500);
    box-shadow:
      inset 0 0 0 var(--px) var(--ink-0),
      inset 0 calc(var(--px) * -4) 0 0 var(--gold-700);
  }

  .options {
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
    padding: var(--s-12);
  }
  .options p,
  .photo p {
    margin: 0;
  }
  .options__name {
    text-align: center;
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-text);
  }
  .options__name strong {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-100);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--s-12);
  }
  /* More than six would need a third row. Four in a row have room for art at three. */
  .tiles--four {
    --k: 3;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  /* All the hats, up to fifteen: three rows. */
  .tiles--many {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--s-8);
  }
  .tiles--two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .tile {
    position: relative;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    min-width: 0;
    height: calc(30px * var(--k));
    background: var(--teal-900);
    box-shadow: inset 0 0 0 var(--px) var(--ink-0);
    -webkit-tap-highlight-color: transparent;
  }
  @media (hover: hover) {
    .tile:hover {
      background: var(--teal-800);
    }
  }
  .tile__art {
    display: block;
    width: calc(28px * var(--k));
    height: calc(30px * var(--k));
    overflow: hidden;
  }
  .tile__art :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    shape-rendering: crispEdges;
  }
  /* In a narrow column the sides of the backdrop are cut, the same on both, and never the hat. */
  .tiles--many .tile__art {
    width: 100%;
  }
  .tiles--many .tile__art :global(svg) {
    width: calc(28px * var(--k));
    margin-inline: calc(50% - 14px * var(--k));
  }
  .tile__none {
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-text);
    color: var(--c-text);
  }
  /* The chosen option: gold plate, outline and a check in the corner (shape, not only colour). */
  .tile :global(.tile__ok) {
    display: none;
    position: absolute;
    top: calc(var(--px) * -4);
    right: calc(var(--px) * -4);
    padding: var(--px);
    background: var(--ink-0);
    color: var(--gold-500);
  }
  .tile[aria-checked='true'] {
    background: var(--gold-500);
    box-shadow:
      0 0 0 var(--s-2) var(--gold-100),
      0 0 0 var(--s-4) var(--ink-0);
  }
  .tile[aria-checked='true'] .tile__none {
    color: var(--ink);
  }
  .tile[aria-checked='true'] :global(.tile__ok) {
    display: block;
  }

  .photo {
    display: grid;
    gap: var(--s-12);
  }
  .keep {
    display: flex;
    align-items: flex-start;
    gap: var(--s-8);
  }
  .keep :global(svg) {
    margin-top: var(--s-4);
    color: var(--blue-300);
  }

  @media (min-height: 880px) {
    .cz {
      --k: 4;
      grid-template-columns: minmax(0, 22rem) minmax(0, 28rem);
      column-gap: var(--s-48);
      margin-top: var(--s-24);
    }
    .cz :global(.cz__portrait) {
      --av: 256;
    }
  }
  /* A tablet: the biggest portrait and options, in the middle of the height. */
  @media (min-height: 561px) and (max-width: 1399px) {
    .cz {
      --k: 4;
      grid-template-columns: minmax(0, 22rem) minmax(0, 28rem);
      column-gap: var(--s-48);
      margin-block: auto;
    }
    .cz :global(.cz__portrait) {
      --av: 256;
    }
  }

  /* A phone lying down: the actions beside a smaller portrait, and no line for the autosave note. */
  @media (max-height: 560px) {
    .cz {
      --k: 2;
      grid-template-columns: minmax(0, 17rem) minmax(0, 24rem);
      column-gap: var(--s-16);
      margin-block: auto;
    }
    .cz,
    .cz__you,
    .cz__pick {
      row-gap: var(--s-8);
    }
    .look {
      flex-direction: row;
      gap: var(--s-12);
    }
    .look__acts {
      flex: 1 1 0;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--s-12);
    }
    .cz__pick {
      gap: var(--s-4);
    }
    .options {
      gap: var(--s-4);
      padding: var(--s-4) var(--s-8) var(--s-8);
    }
    .tiles {
      gap: var(--s-8);
    }
    .tiles--four {
      --k: inherit;
    }
    /* All the hats: two rows of seven. */
    .tiles--many {
      --k: 2;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: var(--s-8) var(--s-2);
      margin-inline: calc(var(--s-4) * -1);
    }
    .cz :global(.cz__portrait) {
      --av: 96;
    }
    .autosave {
      display: none;
    }
    /* With the name error showing, the portrait gives it its place until there is a name again. */
    .cz__you:has(.err) .look :global(.cz__portrait) {
      display: none;
    }
    .cz__you:has(.err) .look__acts {
      grid-template-columns: 1.4fr 1fr;
    }
  }
  /* The bigger phones: wider columns, and the biggest portrait and options that fit the height. */
  @media (min-width: 740px) and (min-height: 350px) and (max-height: 560px) {
    .cz {
      grid-template-columns: minmax(0, 24rem) minmax(0, 30rem);
    }
    .cz :global(.cz__portrait) {
      --av: 160;
    }
  }
  @media (min-width: 800px) and (min-height: 420px) and (max-height: 560px) {
    .cz,
    .cz__you,
    .cz__pick {
      row-gap: var(--s-12);
    }
    .cz {
      --k: 3;
    }
    .tab {
      min-height: 50px;
    }
    .cz :global(.cz__portrait) {
      --av: 192;
    }
  }
  @media (max-height: 315px) {
    .cz .options {
      padding-bottom: var(--s-4);
    }
    .cz .tiles {
      row-gap: var(--s-2);
    }
  }
  /* The shortest phones: the portrait already shows the choice, so its name is only heard. */
  @media (max-height: 360px) {
    .options__name {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }
</style>
