<!--
  Power up catalogue (design/pixel/powerups.html): the back shelf with the sign, how power ups reach the table,
  the list, and the sheet of the chosen one (./powers/PowerDetail.svelte).

  Portrait shows one thing at a time: the list, or the sheet of the power up that was picked (the shelf, the intro
  and the list step aside). Landscape shows the list on the left and the sheet on the right, the first power up
  open by default. Everything scrolls inside the body of LongScene; the page never does.

  The search box and the kind filter are not in the mockup: they are today's behaviour, kept inside the list
  panel until the owner decides (see the T6 report).

  Props
    onback   leave the catalogue (the "Inicio" buttons).
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { POWER_KIND, POWER_KINDS, type PowerId, type PowerKind } from '../../engine/types';
  import { searchPowers } from '../../lib/catalog';
  import { i18n } from '../../lib/i18n.svelte';
  import Field from '../atoms/Field.svelte';
  import Seg from '../atoms/Seg.svelte';
  import Btn from '../Btn.svelte';
  import PowerIcon from '../PowerIcon.svelte';
  import LongScene from '../scene/LongScene.svelte';
  import { MISSING } from './powers/copy';
  import Go from './powers/Go.svelte';
  import KindTag from './powers/KindTag.svelte';
  import PowerDetail from './powers/PowerDetail.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  /** Copy this screen needs and the dictionary does not have yet (see the T6 report). */
  const extra = $derived(MISSING[i18n.lang]);

  /** The sign in two tones: the first word in bone, the rest in gold. */
  const title = $derived(t.powerUps.split(' '));

  let detail = $state<PowerId | null>(null);
  let query = $state('');
  let kind = $state<PowerKind | 'all'>('all');

  const kinds = $derived([
    { value: 'all' as const, label: t.allKinds },
    ...POWER_KINDS.map((k) => ({ value: k, label: t.kinds[k] })),
  ]);

  /** What the search looks into: the name, the one-line effect and the text of the sheet as it is shown. */
  function searchable(id: PowerId) {
    const { name, short } = i18n.power(id);
    const { what, when, blocks, lasts, notCovers = '' } = extra.sheets[id];
    return { name, short, long: `${what} ${when} ${blocks} ${lasts} ${notCovers}` };
  }

  /** The matches, grouped by kind as the mockup lists them: Ataque, Defensa, Ventaja. */
  const found = $derived(
    searchPowers(query, kind === 'all' ? null : kind, searchable).sort(
      (a, b) => POWER_KINDS.indexOf(POWER_KIND[a]) - POWER_KINDS.indexOf(POWER_KIND[b]),
    ),
  );
  /** The power up in view: the chosen one if it is still in the list, otherwise the first one left. */
  const shown = $derived(detail && found.includes(detail) ? detail : (found[0] ?? null));
  /** The neighbours of the one in view, going round the list; none when it is alone. */
  const around = $derived.by(() => {
    const at = shown ? found.indexOf(shown) : -1;
    if (at < 0 || found.length < 2) return { prev: null, next: null };
    return { prev: found[(at - 1 + found.length) % found.length], next: found[(at + 1) % found.length] };
  });

  let root: HTMLDivElement;
  /** Where the list was scrolled to when a sheet replaced it (portrait), to come back to the same place. */
  let listTop = 0;

  const portrait = () => window.matchMedia('(orientation: portrait)').matches;
  /** The body of the scene: the only thing that scrolls. */
  const scroller = () => root.closest<HTMLElement>('.long__body');

  /** Opens a sheet and brings its top into view. In portrait it replaces the list, so the focus follows it. */
  async function pick(id: PowerId) {
    const body = scroller();
    const tall = portrait();
    if (tall && detail === null && body) listTop = body.scrollTop;
    detail = id;
    await tick();
    if (!body) return;
    if (tall) {
      body.scrollTop = 0;
      root.querySelector<HTMLElement>('.pdetail__name')?.focus({ preventScroll: true });
      return;
    }
    const sheet = root.querySelector<HTMLElement>('.pw__details');
    if (!sheet) return;
    // The frame may be drawn scaled down: turn the distance on screen back into layout pixels.
    const box = body.getBoundingClientRect();
    const scale = box.height / body.offsetHeight || 1;
    const gap = (sheet.getBoundingClientRect().top - box.top) / scale;
    if (gap < 0 || gap > body.clientHeight / 2) body.scrollTop += gap;
  }

  /** Back from a sheet to the list (portrait), where it was, with the focus on the row that was open. */
  async function toList() {
    const was = detail;
    detail = null;
    await tick();
    const body = scroller();
    if (body) body.scrollTop = listTop;
    if (was) root.querySelector<HTMLElement>(`.prow[data-id="${was}"]`)?.focus({ preventScroll: true });
  }
</script>

<LongScene room={detail === null ? 188 : 0} roomWide={120} label={t.powerUps}>
  {#snippet wall()}
    <div class="pw__bar" class:pw__bar--open={detail !== null}>
      <Btn onclick={onback}><Go name="go-l" class="pw__back" />{t.home}</Btn>
      <h1 class="sign sign--xl pw__sign" aria-label={t.powerUps}>
        {#each title as word, i (i)}{#if i > 0}{' '}{/if}<span aria-hidden="true">{word}</span>{/each}
      </h1>
    </div>
  {/snippet}

  <div class="pw" class:pw--open={detail !== null} bind:this={root}>
    <section class="pw__intro panel panel--chalk" aria-labelledby="pw-intro">
      <h2 class="panel__title" id="pw-intro">{extra.introTitle}</h2>
      <ul class="pw__bul t-body">
        {#each extra.intro as line (line)}
          <li>{line}</li>
        {/each}
      </ul>
    </section>

    <nav class="pw__list panel" aria-labelledby="pw-list">
      <h2 class="panel__title" id="pw-list">{extra.listTitle}</h2>
      <p class="t-body pw__hint">{extra.hint}</p>
      <div class="pw__find">
        <Field label={t.searchPower} bind:value={query} />
        <Seg options={kinds} value={kind} onchange={(k) => (kind = k)} label={t.kindLabel} full />
      </div>
      <ul class="pw__rows">
        {#each found as id (id)}
          <li>
            <button
              type="button"
              class="prow"
              class:on={shown === id}
              data-id={id}
              aria-current={shown === id}
              onclick={() => pick(id)}
            >
              <span class="prow__icon"><PowerIcon {id} size="md" /></span>
              <span class="prow__t">
                <span class="prow__h">
                  <span class="prow__name">{i18n.power(id).name}</span>
                  <KindTag kind={POWER_KIND[id]} />
                </span>
                <span class="prow__fx">{i18n.power(id).short}</span>
              </span>
              <Go name="go" class="prow__go prow__go--off" />
              <Go name="go-on" class="prow__go prow__go--on" />
            </button>
          </li>
        {:else}
          <li class="pw__none t-body">{t.noPowers}</li>
        {/each}
      </ul>
    </nav>

    <div class="pw__details" aria-live="polite">
      {#if shown}
        <PowerDetail id={shown} prev={around.prev} next={around.next} onpick={pick} onlist={toList} onhome={onback} />
      {:else}
        <p class="pw__none panel t-body">{t.noPowers}</p>
      {/if}
    </div>
  </div>
</LongScene>

<style>
  /* The band: the back shelf of the room instead of its ceiling. LongScene cuts the room from the top; the
     mockup starts the cut 190 art pixels down in portrait (80 in landscape), so the bottles show. */
  :global(.long:has(> .pw__bar) > .long__room) {
    background-position: 0 calc(var(--px) * -190);
  }
  .pw__bar {
    position: absolute;
    z-index: 2;
    left: var(--s-12);
    right: var(--s-12);
    top: var(--s-16);
    display: grid;
    grid-template-columns: minmax(auto, 1fr) auto 1fr;
    align-items: center;
    column-gap: var(--s-8);
  }
  /* Portrait, a sheet open: the shelf steps aside and the sheet brings its own two ways out. */
  .pw__bar--open {
    display: none;
  }
  .pw__bar :global(.btn) {
    grid-column: 1;
    justify-self: start;
    margin: 0;
    padding: 0 var(--s-12) 0 var(--s-8);
    gap: var(--s-8);
  }
  .pw__bar :global(.pw__back) {
    color: var(--gold-500);
  }
  /* The button carries its own chevron, where the hover arrow of Btn would land. */
  .pw__bar :global(.btn::before) {
    content: none;
  }
  .pw__sign {
    grid-column: 2;
  }
  .pw__sign span + span {
    color: var(--gold-500);
  }

  .pw {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s-16);
    align-items: start;
  }
  .pw__details {
    min-width: 0;
    display: none;
  }
  .pw--open .pw__details {
    display: block;
  }
  .pw--open .pw__intro,
  .pw--open .pw__list {
    display: none;
  }

  /* intro board */
  .pw__bul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--s-6);
    max-width: none;
  }
  .pw__bul li {
    position: relative;
    padding-left: var(--s-16);
  }
  .pw__bul li::before {
    content: '';
    position: absolute;
    left: var(--s-3);
    top: calc(var(--px) * 9);
    width: var(--s-6);
    height: var(--s-6);
    background: var(--gold-500);
    box-shadow: 0 var(--px) 0 0 var(--ink-0);
  }

  /* list */
  .pw__hint {
    margin: calc(var(--px) * -4) 0 var(--s-12);
    color: var(--bone-100);
  }
  .pw__find {
    display: grid;
    gap: var(--s-12);
    margin-bottom: var(--s-16);
  }
  .pw__find :global(.seg) {
    margin: 0;
  }
  .pw__rows {
    list-style: none;
    margin: 0;
    padding: 0 0 var(--s-6);
    display: grid;
    gap: calc(var(--px) * 10);
  }
  .pw__none {
    margin: 0;
    max-width: none;
    color: var(--c-text);
  }
  /* A selectable row. Open = gold frame, gold bar on the left, filled arrow and a lighter face: more than colour. */
  .prow {
    position: relative;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) var(--s-8);
    align-items: center;
    column-gap: var(--s-12);
    box-sizing: border-box;
    width: 100%;
    min-height: calc(var(--px) * 88);
    margin: 0;
    padding: var(--s-8) var(--s-12);
    border: 0;
    border-radius: 0;
    appearance: none;
    font: inherit;
    text-align: left;
    cursor: pointer;
    color: var(--c-text);
    background-color: var(--wall-900);
    -webkit-tap-highlight-color: transparent;
    --ol-c: var(--ink-0);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--wall-700),
      0 calc(var(--px) * 3) 0 0 var(--ink-0);
  }
  .prow__icon {
    display: block;
  }
  .prow__t {
    display: grid;
    gap: var(--s-4);
    min-width: 0;
  }
  .prow__h {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    column-gap: var(--s-8);
    row-gap: var(--s-2);
  }
  .prow__name {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-100);
  }
  .prow__fx {
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-200);
  }
  .prow :global(.prow__go) {
    grid-area: 1 / 3;
    justify-self: end;
    color: var(--bone-400);
  }
  .prow :global(.prow__go--on) {
    display: none;
    color: var(--gold-500);
  }
  .prow:focus-visible :global(.prow__go--off) {
    display: none;
  }
  .prow:focus-visible :global(.prow__go--on) {
    display: block;
  }
  @media (hover: hover) {
    .prow:hover {
      background-color: var(--wall-800);
    }
    .prow:hover .prow__name {
      color: var(--bone-100);
    }
    .prow:hover :global(.prow__go--off) {
      display: none;
    }
    .prow:hover :global(.prow__go--on) {
      display: block;
    }
  }
  .prow:focus-visible {
    outline: var(--s-2) solid var(--c-focus);
    outline-offset: var(--s-4);
  }
  .prow:active {
    transform: translateY(var(--s-3));
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--wall-700),
      0 var(--px) 0 0 var(--ink-0);
  }

  @media (orientation: landscape) {
    :global(.long:has(> .pw__bar) > .long__room) {
      background-position: 0 calc(var(--px) * -80);
    }
    .pw__bar,
    .pw__bar--open {
      display: grid;
      left: var(--s-24);
      right: var(--s-24);
      top: var(--s-6);
    }
    /* The list on the left, the intro and the sheet on the right; both are always there. */
    .pw {
      grid-template-columns: calc(var(--px) * 332) minmax(0, 1fr);
      grid-template-areas:
        'list intro'
        'list details';
    }
    .pw__list,
    .pw--open .pw__list {
      display: block;
      grid-area: list;
    }
    .pw__intro,
    .pw--open .pw__intro {
      display: block;
      grid-area: intro;
    }
    .pw__details {
      display: block;
      grid-area: details;
    }
    /* The open row is marked only here: in portrait the list never shows beside a sheet. */
    .prow.on {
      background-color: var(--wall-800);
      box-shadow:
        var(--pix-outline),
        0 0 0 var(--s-3) var(--gold-500),
        inset var(--s-6) 0 0 0 var(--gold-500),
        inset 0 var(--px) 0 0 var(--wall-700),
        0 calc(var(--px) * 6) 0 0 var(--ink-0);
    }
    .prow.on .prow__name {
      color: var(--bone-100);
    }
    .prow.on :global(.prow__go--off) {
      display: none;
    }
    .prow.on :global(.prow__go--on) {
      display: block;
    }
  }
</style>
