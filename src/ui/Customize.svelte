<script lang="ts">
  import { BACKDROPS, EXTRAS, HAIRS, HAIR_COLORS, HATS, SKINS, randomAvatar, type AvatarRecipe } from '../avatar/avatar';
  import { app } from '../game/session.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import { AMBIENTS, FELTS, PALETTES, SIZES, THEMES } from '../lib/look';
  import { fileToPhoto } from '../lib/photo';
  import Avatar from './Avatar.svelte';
  import Btn from './Btn.svelte';
  import Card from './Card.svelte';

  const t = $derived(i18n.t);
  const look = $derived(app.settings.look);
  let photoError = $state(false);
  let picker: HTMLInputElement | undefined = $state();
  let rolls = 0;

  type Part = keyof AvatarRecipe;
  /** Cada parte del retrato: cuántas opciones tiene, cuál está puesta y cómo se llama. */
  const parts = $derived.by(() => {
    const a = app.settings.avatar;
    const named = <T extends string>(part: Part, list: readonly T[], names: Record<T, string>) => ({
      part,
      count: list.length,
      index: list.indexOf(a[part] as T),
      label: names[a[part] as T],
      swatch: null as string | null,
    });
    const numbered = (part: Part, list: [string, string][]) => ({
      part,
      count: list.length,
      index: a[part] as number,
      label: `${(a[part] as number) + 1} / ${list.length}`,
      swatch: list[a[part] as number][0],
    });
    return [
      numbered('skin', SKINS),
      named('hair', HAIRS, t.hairs),
      numbered('hairColor', HAIR_COLORS),
      named('hat', HATS, t.hats),
      named('extra', EXTRAS, t.extras),
      numbered('bg', BACKDROPS),
    ];
  });

  function step(part: Part, count: number, index: number, by: number) {
    const next = (index + by + count) % count;
    const lists = { hair: HAIRS, hat: HATS, extra: EXTRAS } as const;
    const a = app.settings.avatar as unknown as Record<Part, string | number>;
    a[part] = part in lists ? lists[part as keyof typeof lists][next] : next;
    app.save();
  }
  function surprise() {
    app.settings.avatar = randomAvatar(`${Date.now()}-${rolls++}`);
    app.save();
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
  function set<K extends keyof typeof look>(key: K, value: (typeof look)[K]) {
    app.settings.look[key] = value;
    app.save();
  }
</script>

<div class="customize">
  <section class="panel profile">
    <h2 class="display creamtext">{t.profile}</h2>
    <div class="me">
      <div class="portrait"><Avatar recipe={app.settings.avatar} photo={app.photo} title={app.name} /></div>
      <input type="text" maxlength="16" placeholder={t.guest} aria-label={t.yourName} bind:value={app.settings.name} onchange={() => app.save()} />
      <input class="file" type="file" accept="image/*" bind:this={picker} onchange={pick} tabindex="-1" aria-hidden="true" />
      {#if app.photo}
        <Btn small onclick={() => app.setPhoto(null)}>{t.removePhoto}</Btn>
      {:else}
        <Btn small onclick={() => picker?.click()}>{t.uploadPhoto}</Btn>
      {/if}
      <p class="note" class:bad={photoError} role={photoError ? 'alert' : undefined}>{photoError ? t.photoError : app.photo ? t.photoOn : t.photoNote}</p>
    </div>
    <div class="parts" class:off={!!app.photo}>
      {#each parts as p (p.part)}
        <div class="part">
          <span class="display">{t.avatarParts[p.part]}</span>
          <button aria-label="{t.prev}: {t.avatarParts[p.part]}" disabled={!!app.photo} onclick={() => step(p.part, p.count, p.index, -1)}>‹</button>
          <output>
            {#if p.swatch}<i style:background={p.swatch}></i>{/if}{p.label}
          </output>
          <button aria-label="{t.next}: {t.avatarParts[p.part]}" disabled={!!app.photo} onclick={() => step(p.part, p.count, p.index, 1)}>›</button>
        </div>
      {/each}
      <div class="roll"><Btn small disabled={!!app.photo} onclick={surprise}>{t.surprise}</Btn></div>
    </div>
  </section>

  <section class="panel looks">
    <h2 class="display creamtext">{t.appearance}</h2>
    <div class="opts">
      <div class="opt">
        <span class="display">{t.ambient}</span>
        <div class="seg" role="group" aria-label={t.ambient}>
          {#each AMBIENTS as a}
            <button class:on={look.ambient === a} aria-pressed={look.ambient === a} onclick={() => set('ambient', a)}>{t.ambients[a]}</button>
          {/each}
        </div>
      </div>
      <div class="opt">
        <span class="display">{t.theme}</span>
        <div class="themes" role="group" aria-label={t.theme}>
          {#each THEMES as th}
            <button class:on={look.theme === th} aria-pressed={look.theme === th} onclick={() => set('theme', th)}>
              <i style:background="radial-gradient(circle at 50% 40%, {PALETTES[th].bg[0]}, {PALETTES[th].bg[2]})"></i>
              <small>{t.themes[th]}</small>
            </button>
          {/each}
        </div>
      </div>
      <div class="opt">
        <span class="display">{t.felt}</span>
        <div class="seg" role="group" aria-label={t.felt}>
          {#each FELTS as f}
            <button class:on={look.felt === f} aria-pressed={look.felt === f} onclick={() => set('felt', f)}>{t.felts[f]}</button>
          {/each}
        </div>
      </div>
      <div class="opt">
        <span class="display">{t.textSize}</span>
        <div class="seg" role="group" aria-label={t.textSize}>
          {#each SIZES as n}
            <button class:on={look.text === n} aria-pressed={look.text === n} onclick={() => set('text', n)}>{t.sizes[n]}</button>
          {/each}
        </div>
      </div>
      <div class="opt">
        <span class="display">{t.numSize}</span>
        <div class="seg" role="group" aria-label={t.numSize}>
          {#each SIZES as n}
            <button class:on={look.num === n} aria-pressed={look.num === n} onclick={() => set('num', n)}>{t.sizes[n]}</button>
          {/each}
        </div>
      </div>
      <div class="opt">
        <span class="display">{t.noColor}</span>
        <div class="seg" role="group" aria-label={t.noColor}>
          <button class:on={look.noColor} aria-pressed={look.noColor} onclick={() => set('noColor', true)}>{t.on}</button>
          <button class:on={!look.noColor} aria-pressed={!look.noColor} onclick={() => set('noColor', false)}>{t.off}</button>
        </div>
      </div>
      <p class="note">{t.noColorHint}</p>
    </div>
    <!-- Muestra en vivo: un pedazo de mesa con el tapete y dos cartas con el número elegido. -->
    <div class="sample" data-felt={look.felt} aria-hidden="true">
      <div class="c"><Card card={{ id: -1, v: 7, s: 'oro' }} /></div>
      <div class="c"><Card card={{ id: -2, v: 12, s: 'espada' }} /></div>
    </div>
  </section>
</div>

<style>
  .customize {
    display: flex;
    gap: calc(var(--u) * 2.6);
    align-items: stretch;
  }
  .panel {
    padding: calc(var(--u) * 3.2) calc(var(--u) * 3.4);
    display: grid;
    gap: calc(var(--u) * 2.2) calc(var(--u) * 3.4);
  }
  h2 {
    grid-column: 1 / -1;
    font-size: calc(var(--u) * 2.6 * var(--ts));
    text-align: center;
    margin: 0;
  }
  .profile {
    grid-template-columns: auto 1fr;
    align-items: center;
  }
  .me {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 1.8);
    width: calc(var(--u) * 20);
  }
  /* El botón ocupa el ancho de la columna: así no pisa lo que tiene al lado. */
  .profile .me :global(.btn.small) {
    width: 100%;
  }
  .portrait {
    width: calc(var(--u) * 14);
  }
  input[type='text'] {
    font: inherit;
    font-family: var(--text);
    text-align: center;
    color: #efe9d6;
    background: #1d1b16;
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
    padding: calc(var(--u) * 0.8) calc(var(--u) * 1);
    width: 100%;
    user-select: text;
    -webkit-user-select: text;
  }
  .file {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }
  .note {
    margin: 0;
    font-size: calc(var(--u) * 1.5 * var(--ts));
    line-height: 1.3;
    text-align: center;
    color: rgba(239, 233, 214, 0.75);
    /* La nota se acomoda al ancho de su columna, no lo estira. */
    width: 0;
    min-width: 100%;
  }
  .note.bad {
    color: #f0a3ac;
  }
  /* Una sola grilla para todas las filas: cada columna toma el ancho de su contenido más largo. */
  .parts {
    display: grid;
    grid-template-columns: auto auto minmax(calc(var(--u) * 9), auto) auto;
    align-items: center;
    gap: calc(var(--u) * 1.5) calc(var(--u) * 1);
    color: var(--gold);
    font-size: calc(var(--u) * 1.8 * var(--ts));
  }
  .parts.off {
    opacity: 0.4;
  }
  .part {
    display: contents;
  }
  .part > span {
    padding-right: calc(var(--u) * 1);
  }
  .part button {
    width: calc(var(--u) * 4);
    height: calc(var(--u) * 4);
    font-size: calc(var(--u) * 3);
    line-height: 1;
    color: var(--gold);
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
  }
  .part button:active:not(:disabled) {
    background: rgba(243, 216, 140, 0.18);
  }
  .part button:disabled,
  .roll :global(button:disabled) {
    cursor: default;
  }
  output {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(var(--u) * 0.8);
    color: #efe9d6;
    white-space: nowrap;
  }
  output i {
    width: calc(var(--u) * 2);
    height: calc(var(--u) * 2);
    border-radius: 50%;
    border: calc(var(--u) * 0.15) solid var(--gold-dim);
  }
  .roll {
    grid-column: 1 / -1;
    display: flex;
    justify-content: center;
    margin-top: calc(var(--u) * 1.2);
  }

  .looks {
    grid-template-columns: 1fr auto;
    align-items: center;
  }
  .opts {
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 2);
  }
  .opt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: calc(var(--u) * 3);
    color: var(--gold);
    font-size: calc(var(--u) * 1.8 * var(--ts));
    line-height: 1.2;
  }
  /* Un nombre largo se parte en dos renglones antes que empujar el panel. */
  .opt > .display {
    max-width: calc(var(--u) * 17 * var(--ts));
  }
  .seg {
    display: flex;
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
  }
  .seg button {
    padding: calc(var(--u) * 0.8) calc(var(--u) * 1);
    font-family: var(--display);
    font-size: calc(var(--u) * 1.5 * var(--ts));
    letter-spacing: 0.04em;
    color: var(--gold-dim);
    white-space: nowrap;
  }
  .seg button.on {
    background: linear-gradient(180deg, #916b32, #5a4320);
    color: var(--gold);
  }
  .themes {
    display: flex;
    gap: calc(var(--u) * 1.4);
  }
  .themes button {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 0.5);
    color: rgba(239, 233, 214, 0.8);
  }
  .themes i {
    width: calc(var(--u) * 5);
    height: calc(var(--u) * 5);
    border-radius: 50%;
    border: calc(var(--u) * 0.25) solid var(--gold-dim);
  }
  /* El tema elegido se marca con un segundo aro, no solo con el color. */
  .themes button.on i {
    border-color: var(--gold);
    outline: calc(var(--u) * 0.3) solid var(--gold);
    outline-offset: calc(var(--u) * 0.4);
  }
  .themes button.on small {
    color: var(--gold);
  }
  .themes small {
    font-size: calc(var(--u) * 1.3 * var(--ts));
  }
  .looks .note {
    text-align: left;
  }
  .sample {
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.4);
    padding: calc(var(--u) * 1.4);
    border-radius: calc(var(--u) * 1.8);
    border: calc(var(--u) * 0.25) solid var(--gold-dim);
    background: radial-gradient(ellipse at 50% 45%, var(--bg1), var(--bg3));
  }
  .sample[data-felt='pano'] {
    background: radial-gradient(ellipse at 50% 45%, #2f7d55 0%, #1f5f3f 55%, #123f29 100%);
  }
  .sample[data-felt='madera'] {
    background:
      repeating-linear-gradient(90deg, transparent 0 calc(var(--u) * 5), rgba(0, 0, 0, 0.25) calc(var(--u) * 5) calc(var(--u) * 5.2)),
      linear-gradient(180deg, #8a5430, #5a321a);
  }
  .sample[data-felt='marmol'] {
    background:
      linear-gradient(115deg, transparent 40%, rgba(243, 216, 140, 0.35) 41%, transparent 43%, transparent 68%, rgba(243, 216, 140, 0.2) 69%, transparent 71%),
      radial-gradient(ellipse at 40% 35%, #26403a, #0a1412);
  }
  .c {
    width: calc(var(--u) * 7.6);
    aspect-ratio: 180 / 250;
  }

  @media (orientation: portrait) {
    .customize {
      flex-direction: column;
      width: calc(var(--u) * 78);
      max-height: calc(var(--u) * 108);
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: var(--gold-dim) transparent;
    }
    .panel {
      flex: none;
      padding: calc(var(--u) * 5) calc(var(--u) * 4.5);
      gap: calc(var(--u) * 4);
    }
    .profile,
    .looks {
      grid-template-columns: 1fr;
      justify-items: center;
    }
    h2 {
      font-size: calc(var(--u) * 4.6);
    }
    .me {
      width: calc(var(--u) * 50);
      gap: calc(var(--u) * 3);
    }
    .profile .me :global(.btn.small) {
      width: calc(var(--u) * 42);
    }
    .portrait {
      width: calc(var(--u) * 30);
    }
    input[type='text'] {
      font-size: calc(var(--u) * 3.8);
    }
    .note {
      font-size: calc(var(--u) * 2.8 * var(--ts));
    }
    .opts {
      width: 100%;
    }
    .opts {
      gap: calc(var(--u) * 3.4);
      width: 100%;
    }
    .parts {
      grid-template-columns: 1fr auto minmax(calc(var(--u) * 20), auto) auto;
      gap: calc(var(--u) * 2.8) calc(var(--u) * 1.6);
      width: 100%;
      font-size: calc(var(--u) * 3.1 * var(--ts));
    }
    .roll {
      margin-top: calc(var(--u) * 2);
    }
    .part button {
      width: calc(var(--u) * 8);
      height: calc(var(--u) * 8);
      font-size: calc(var(--u) * 5);
    }
    output i {
      width: calc(var(--u) * 3.4);
      height: calc(var(--u) * 3.4);
    }
    .opt {
      flex-direction: column;
      align-items: stretch;
      gap: calc(var(--u) * 1.6);
      font-size: calc(var(--u) * 3.1 * var(--ts));
    }
    .opt > .display {
      max-width: none;
    }
    .seg button {
      flex: 1;
      font-size: calc(var(--u) * 2.5 * var(--ts));
      padding: calc(var(--u) * 1.6) calc(var(--u) * 0.6);
    }
    .themes {
      justify-content: space-between;
    }
    .themes i {
      width: calc(var(--u) * 10);
      height: calc(var(--u) * 10);
    }
    .themes small {
      font-size: calc(var(--u) * 2.3 * var(--ts));
    }
    .sample {
      flex-direction: row;
    }
    .c {
      width: calc(var(--u) * 20);
    }
  }
</style>
