<!--
  Customize: the name and the portrait of the person playing, in two columns. On the left the name, the preview with
  its two actions and the choice between a built Avatar and an own picture; on the right, for a built Avatar, eight
  tabs with the options of the open one under them. Every choice applies and is saved at once: there is nothing to
  confirm.

  It is the content of src/ui/screens/Custom.svelte. It takes no props: it reads and writes the saved settings.

  Behaviour
    name      saved on leaving the field. An empty name is not saved: the one before stays and the field says so.
    pieces    a tab list, then a radio group per piece of that tab. In all of them Tab reaches the current item and the
              arrows move. Colours are a row of swatches. Only the panel of options scrolls: the portrait stays in view.
    prizes    the hats, Fondos, Dorsos and the Campera won in La Vuelta come after the others of their kind.
    Deshacer  goes back to the Avatar from before the last Sorprendeme; disabled until there is one.
    picture   "Usar mi foto" shows the picture actions; the built Avatar is kept and comes back with "Armar Avatar".
-->
<script lang="ts">
  import {
    BACKDROPS,
    BEARDS,
    BODIES,
    CLOTHS,
    EXTRAS,
    FACES,
    GLASSES,
    HAIRS,
    HAIR_COLORS,
    HATS,
    SKINS,
    randomAvatar,
    type AvatarRecipe,
    type Backdrop,
    type Body,
    type Hat,
    type Portrait as PortraitRecipe,
  } from '../avatar/avatar';
  import { app } from '../game/session.svelte';
  import { vuelta } from '../game/vuelta.svelte';
  import type { GameBack } from '../lib/storage';
  import { cardLayout, placementTransform } from './pixel/layout';
  import { i18n } from '../lib/i18n.svelte';
  import { fileToPhoto } from '../lib/photo';
  import Avatar from './Avatar.svelte';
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
  type Tab = keyof typeof x.tabs;
  /** The pieces of the Avatar, and the Dorso of the cards. */
  type Part = keyof AvatarRecipe | 'back';
  type Choice = string | number;
  /** What each tab offers, from top to bottom. The colours are a row of swatches. */
  const TABS: Record<Tab, Part[]> = {
    face: ['skin', 'face'],
    hair: ['hairColor', 'hair'],
    beard: ['beard'],
    hat: ['hat'],
    extra: ['glasses', 'extra'],
    body: ['cloth', 'body'],
    bg: ['bg'],
    back: ['back'],
  };
  const TAB_IDS = Object.keys(TABS) as Tab[];
  const SWATCHES: Partial<Record<Part, string[]>> = { skin: SKINS, hairColor: HAIR_COLORS, cloth: CLOTHS };

  let tab = $state<Tab>('face');

  const count = (list: readonly unknown[]) => list.map((_, i) => i);
  /** The options of a piece and their names. What is won in La Vuelta comes last. */
  function choices(of: Part): [readonly Choice[], readonly string[]] {
    const named = <T extends string>(list: readonly T[], names: Record<T, string>): [T[], string[]] => [[...list], list.map((p) => names[p])];
    switch (of) {
      case 'face':
        return named(FACES, t.faces);
      case 'skin':
        return [count(SKINS), SKINS.map((_, i) => x.tone(i + 1))];
      case 'hair':
        return named(HAIRS, t.hairs);
      case 'hairColor':
        return [count(HAIR_COLORS), x.hairColors];
      case 'beard':
        return named(BEARDS, t.beards);
      case 'hat':
        return named<Hat>([...HATS, ...vuelta.prizes.map((p) => p.hat)], t.hats);
      case 'glasses':
        return named(GLASSES, t.glasses);
      case 'extra':
        return named(EXTRAS, t.extras);
      case 'body':
        return named<Body>([...BODIES, ...(vuelta.prizes.length ? (['campera'] as const) : [])], t.bodies);
      case 'cloth':
        return [count(CLOTHS), x.cloths];
      case 'bg':
        return named<Backdrop>([...BACKDROPS, ...vuelta.prizes.map((p) => p.bg)], t.backdrops);
      case 'back':
        return named<GameBack>(['rojo', ...vuelta.prizes.map((p) => p.back)], x.backs);
    }
  }

  /** A card seen from behind, out of the drawings that Sprites.svelte keeps on the page. */
  function backSvg(backColour: GameBack): string {
    const { base, parts } = cardLayout(null, { back: true, backColour });
    const uses = parts.map((p) => `<use href="#${p.id}" transform="${placementTransform(p)}"/>`).join('');
    return `<svg viewBox="0 0 72 100" shape-rendering="crispEdges" aria-hidden="true"><use href="#${base}"/>${uses}</svg>`;
  }

  /** The groups of the open tab, with every option drawn on the Avatar as it is now. */
  const groups = $derived(
    TABS[tab].map((part) => {
      const [values, names] = choices(part);
      const now = part === 'back' ? app.settings.back : app.settings.avatar[part];
      return {
        part,
        swatches: SWATCHES[part],
        at: Math.max(0, values.indexOf(now)),
        options: values.map((value, i) => ({ value, name: names[i], recipe: { ...app.avatar, [part]: value } as PortraitRecipe })),
      };
    }),
  );
  type Group = (typeof groups)[number];

  function choose(group: Group, value: Choice) {
    if (group.options[group.at].value === value) return;
    if (group.part === 'back') app.settings.back = value as GameBack;
    else (app.settings.avatar as unknown as Record<string, Choice>)[group.part] = value;
    app.save();
  }

  /** Every tab starts from the top. */
  let panel: HTMLElement | undefined = $state();
  $effect(() => {
    void tab;
    if (panel) panel.scrollTop = 0;
  });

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
    const next = arrow(e, TAB_IDS.indexOf(tab), TAB_IDS.length);
    if (next === null) return;
    tab = TAB_IDS[next];
    focus(e, '[role="tab"]', next);
  }
  function onOptionKey(e: KeyboardEvent, group: Group) {
    const next = arrow(e, group.at, group.options.length);
    if (next === null) return;
    choose(group, group.options[next].value);
    focus(e, '[role="radio"]', next);
  }

  /** The Avatar from before the last Sorprendeme, while it can still be taken back. */
  let before = $state.raw<AvatarRecipe | null>(null);
  let rolls = 0;
  function surprise() {
    before = $state.snapshot(app.settings.avatar);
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
      <Portrait recipe={app.avatar} photo={app.photo} title={app.name} size="hero" class="cz__portrait" />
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
        {#each TAB_IDS as p (p)}
          <button
            type="button"
            class="tab"
            id="{id}-tab-{p}"
            role="tab"
            aria-selected={p === tab}
            aria-controls="{id}-panel"
            tabindex={p === tab ? 0 : -1}
            onclick={() => (tab = p)}
          >
            {x.tabs[p]}
          </button>
        {/each}
      </div>
      <div class="panel options" id="{id}-panel" role="tabpanel" aria-labelledby="{id}-tab-{tab}" bind:this={panel}>
        {#each groups as group (group.part)}
          {@const name = t.avatarParts[group.part]}
          <div class="group">
            <p class="group__name"><span>{name}:</span> <strong>{group.options[group.at].name}</strong></p>
            <!-- svelte-ignore a11y_interactive_supports_focus -->
            <div class={[group.swatches ? 'swatches' : 'tiles', group.part === 'body' && 'tiles--body']} role="radiogroup" aria-label={name} onkeydown={(e) => onOptionKey(e, group)}>
              {#each group.options as option, i (option.value)}
                <button
                  type="button"
                  class={group.swatches ? 'swatch' : 'tile'}
                  style:--swatch={group.swatches?.[i]}
                  role="radio"
                  aria-checked={i === group.at}
                  aria-label="{name}: {option.name}"
                  tabindex={i === group.at ? 0 : -1}
                  onclick={() => choose(group, option.value)}
                >
                  {#if group.part === 'back'}
                    <span class="tile__back">{@html backSvg(option.value as GameBack)}</span>
                  {:else if option.value === 'ninguno'}
                    <span class="tile__none">{option.name}</span>
                  {:else if !group.swatches}
                    <span class="tile__art"><Avatar recipe={option.recipe} /></span>
                  {/if}
                  <Icon name="i-ok" class="tile__ok" />
                </button>
              {/each}
            </div>
          </div>
        {/each}
        {#if tab === 'back' && !vuelta.prizes.length}
          <p class="t-muted">{x.backsHint}</p>
        {/if}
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
  /* The portrait on the left, its pieces on the right. --tile is the side of an option, that shows the whole
     64 x 64 Avatar: a multiple of 64, so its pixels stay whole. The columns are as high as the screen leaves under the
     title (--room), and only the panel of options scrolls. */
  .cz {
    --tile: 128px;
    --room: calc(100dvh - 132px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
    display: grid;
    grid-template-columns: minmax(0, 20rem) minmax(0, 36rem);
    justify-content: center;
    align-items: start;
    gap: var(--s-12) var(--s-32);
  }
  .cz__pick {
    max-height: min(var(--room), 46rem);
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

  .tabs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--s-4);
  }
  .tab {
    box-sizing: border-box;
    min-width: 0;
    min-height: 44px;
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-display);
    background: var(--wall-600);
    box-shadow: inset 0 0 0 var(--px) var(--ink-0);
    -webkit-tap-highlight-color: transparent;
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
    gap: var(--s-16);
    min-height: 0;
    padding: var(--s-12);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
  }
  .options p,
  .photo p {
    margin: 0;
  }
  .group {
    display: grid;
    gap: var(--s-8);
  }
  .group__name {
    text-align: center;
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-text);
  }
  .group__name strong {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-100);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, var(--tile));
    justify-content: center;
    gap: var(--s-8);
  }
  .swatches {
    display: grid;
    grid-template-columns: repeat(10, minmax(0, 1fr));
    gap: var(--s-4);
  }
  .tile,
  .swatch {
    position: relative;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    min-width: 0;
    box-shadow: inset 0 0 0 var(--px) var(--ink-0);
    -webkit-tap-highlight-color: transparent;
  }
  .tile {
    height: var(--tile);
    background: var(--teal-900);
  }
  .swatch {
    height: 40px;
    background: var(--swatch);
  }
  @media (hover: hover) {
    .tile:hover {
      background: var(--teal-800);
    }
  }
  .tile__art {
    display: block;
    width: 100%;
  }
  .tile__back {
    display: block;
    height: calc(var(--tile) - var(--s-8));
    aspect-ratio: 72 / 100;
  }
  .tile__back :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .tile__none {
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-text);
    color: var(--c-text);
  }
  /* The chosen option: gold outline and a check in the corner (shape, not only colour). */
  .options :global(.tile__ok) {
    display: none;
    position: absolute;
    top: 0;
    right: 0;
    padding: var(--px);
    background: var(--ink-0);
    color: var(--gold-500);
  }
  .tile[aria-checked='true'],
  .swatch[aria-checked='true'] {
    box-shadow:
      0 0 0 var(--s-2) var(--gold-100),
      0 0 0 var(--s-4) var(--ink-0);
  }
  .tile[aria-checked='true'] {
    background: var(--gold-500);
  }
  .tile[aria-checked='true'] .tile__none {
    color: var(--ink);
  }
  .options [aria-checked='true'] :global(.tile__ok) {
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
      grid-template-columns: minmax(0, 22rem) minmax(0, 36rem);
      column-gap: var(--s-48);
      margin-top: var(--s-24);
    }
    .cz :global(.cz__portrait) {
      --av: 256;
    }
  }
  /* A tablet: the biggest portrait. */
  @media (min-height: 561px) and (max-width: 1399px) {
    .cz {
      column-gap: var(--s-32);
      margin-top: var(--s-24);
    }
    .cz :global(.cz__portrait) {
      --av: 256;
    }
  }

  /* A phone lying down: the actions beside a smaller portrait, and no line for the autosave note. */
  @media (max-height: 560px) {
    .cz {
      --tile: 64px;
      --room: calc(100dvh - 82px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
      grid-template-columns: minmax(0, 17rem) minmax(0, 24rem);
      column-gap: var(--s-16);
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
      gap: var(--s-8);
      padding: var(--s-8);
    }
    .group {
      gap: var(--s-4);
    }
    /* A row of colours says by itself what it is, and its place lets a whole row of options show. */
    .group:has(.swatches) .group__name {
      display: none;
    }
    .group__name {
      line-height: 1.2;
    }
    .group__name strong {
      font-size: var(--fs-body);
      line-height: 1.2;
    }
    .tile__none {
      font-size: var(--fs-small);
      line-height: 1;
    }
    .swatch {
      height: 32px;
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
  /* Clothes only take the lower part of the Avatar, so they are shown bigger where a whole row still fits. */
  @media (min-height: 350px) and (max-height: 560px) {
    .tiles--body {
      --tile: 96px;
    }
  }
  /* The shortest phones: under the colours, the options go without their name so the next row shows there is more. */
  @media (max-height: 349px) {
    .options:has(.swatches) .group__name {
      display: none;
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
    .cz :global(.cz__portrait) {
      --av: 192;
    }
  }
</style>
