<!--
  Rules (S5): the house rules as nine numbered steps in play order, in the chalkboard rows of the power up list,
  beside the bone sheet of the chosen one, with a worked example in real cards. The title of the sheet stands
  between two arrows, the rule before and the one after, and stays there while the text scrolls. A wide screen has
  "Para acordarte" as a third column; on a phone the steps are a block of three by three. "Para acordarte" is a chalkboard, not a tenth rule: without a third column it closes the
  first sheet.

  The text is the dictionary's `rulesBody`; learning/sections.ts says which lines each rule prints.

  Props
    onback   leave the rules.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { MediaQuery } from 'svelte/reactivity';
  import type { PowerKind } from '../../engine/types';
  import { i18n } from '../../lib/i18n.svelte';
  import { sfx } from '../../lib/sound';
  import Icon from '../atoms/Icon.svelte';
  import { KIND_BADGES } from '../icons';
  import Shell from '../scene/Shell.svelte';
  import RulesExample from './learning/RulesExample.svelte';
  import { SECTIONS, linesOf, neighbours, type SectionId } from './learning/sections';
  import ChalkRow from './powers/ChalkRow.svelte';
  import MoreBelow from './powers/MoreBelow.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  const x = $derived(t.rulesScreen);

  /* The same condition as the styles below. */
  const third = new MediaQuery('(min-width: 1000px) and (min-height: 561px)');
  const KINDS: PowerKind[] = ['ataque', 'defensa', 'ventaja'];
  const IDS = SECTIONS.map((s) => s.id);

  let current = $state<SectionId>(IDS[0]);
  /** What a screen reader is told when the sheet changes. */
  let said = $state('');

  const step = $derived(neighbours(IDS, current));
  const section = $derived(SECTIONS[step.at]);
  const position = $derived(x.position(step.at + 1, IDS.length));

  let list = $state<HTMLElement>();
  let sheet = $state<HTMLElement>();

  $effect(() => {
    void current;
    if (sheet) sheet.scrollTop = 0;
  });

  const announce = () => (said = `${x.titles[current]}, ${position}`);

  function pick(id: SectionId) {
    sfx('click');
    current = id;
    announce();
  }

  /** Previous and Next. Focus stays on the button; at either end the button is off, so the sheet takes it. */
  async function turn(id?: SectionId) {
    if (!id) return;
    sfx('click');
    current = id;
    announce();
    const end = neighbours(IDS, id);
    if (end.prev && end.next) return;
    await tick();
    sheet?.focus();
  }

  /** A line cut around the phrase the sheet highlights: [before, phrase, after], or the line alone. */
  function marked(line: string): [string, string, string] {
    for (const key of x.keys) {
      const at = line.indexOf(key);
      if (at >= 0) return [line.slice(0, at), key, line.slice(at + key.length)];
    }
    return [line, '', ''];
  }
</script>

{#snippet recap()}
  <aside class="rules__recap panel panel--chalk" aria-labelledby="rules-recap">
    <h2 class="panel__title" id="rules-recap">{x.recapTitle}</h2>
    <ul>
      {#each x.recap as line (line)}<li>{line}</li>{/each}
    </ul>
  </aside>
{/snippet}

<Shell label={t.rules} width="wide" {onback} title={x.heading}>
  <div class="rules">
    <p class="sr-only" role="status">{said}</p>

    <div class="rules__main">
      <nav class="rules__index" aria-label={x.listLabel}>
        <ol class="rules__steps">
          {#each IDS as id, n (id)}
            {@const chosen = id === current}
            <li>
              <ChalkRow {chosen} name={x.titles[id]} aria-current={chosen ? 'true' : undefined} onclick={() => pick(id)}>
                {#snippet lead()}<span class="rules__n">{n + 1}</span>{/snippet}
              </ChalkRow>
            </li>
          {/each}
        </ol>
      </nav>

      <div class="rules__open">
        <header class="rules__head">
          <button class="rules__turn" type="button" aria-label={t.prev} disabled={!step.prev} onclick={() => turn(step.prev)}>
            <Icon name="i-chevron" class="rules__left" />
          </button>
          <h2 class="rules__title" id="rules-title"><span aria-hidden="true">{step.at + 1}.</span> {x.titles[current]}</h2>
          <button class="rules__turn" type="button" aria-label={t.next} disabled={!step.next} onclick={() => turn(step.next)}>
            <Icon name="i-chevron" />
          </button>
        </header>
        <!-- The sheet is the only scroller, so it takes focus for the keyboard to scroll it. -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <article bind:this={sheet} class="rules__sheet" aria-labelledby="rules-title" tabindex="0" data-scroll>
          {#each section.parts as part, n (n)}
            {@const lines = linesOf(t.rulesBody, part)}
            {#if part.sub}<h3 class="rules__sub">{x.subs[part.sub]}</h3>{/if}
            {#if lines.length === 1}
              {@const [before, key, after] = marked(lines[0])}
              <p>{before}{#if key}<span class="rules__k">{key}</span>{/if}{after}</p>
            {:else}
              <ul>
                {#each lines as line (line)}
                  {@const [before, key, after] = marked(line)}
                  <li>{before}{#if key}<span class="rules__k">{key}</span>{/if}{after}</li>
                {/each}
              </ul>
            {/if}
            {#if part.example}<RulesExample id={part.example} />{/if}
          {/each}
          {#if current === 'powers'}
            <h3 class="rules__sub">{x.subs.kinds}</h3>
            <ul class="rules__legend">
              {#each KINDS as kind (kind)}
                <li>
                  <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                    {#each KIND_BADGES[kind] as layer, n (n)}<path fill={layer.fill} d={layer.d} />{/each}
                  </svg>
                  {t.kinds[kind]}: {t.kindHelp[kind]}.
                </li>
              {/each}
            </ul>
          {/if}
          {#if !third.current && step.at === 0}{@render recap()}{/if}
          <MoreBelow />
        </article>
      </div>

      {#if third.current}{@render recap()}{/if}
    </div>
  </div>
</Shell>

<style>
  /* The list, the sheet and the recap use the whole window of a laptop. */
  :global(.shell:has(.rules)) {
    --content-wide: 80rem;
  }
  /* Fills the shell without growing it: only the sheet scrolls, and the list on a very short window. */
  .rules {
    /* the examples use the cards at native size on every screen */
    --card-w: 72px;
    --card-h: 100px;
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    display: flex;
    flex-direction: column;
  }
  .rules__main {
    flex: 1 1 0;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(16rem, 2fr) minmax(0, 3fr);
    grid-template-rows: minmax(0, 1fr);
    gap: var(--s-24);
  }

  /* Room around the rows for their focus ring and shadows. */
  .rules__index {
    grid-area: 1 / 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
    margin: calc(var(--s-6) * -1);
    padding: var(--s-6);
  }
  /* The steps share the height of the sheet, so both end on the same line, up to a tallest row. */
  .rules__steps {
    --row-max: 72px;
    display: grid;
    box-sizing: border-box;
    height: calc(100% - var(--s-2));
    max-height: calc(var(--row-max) * 9 + var(--s-6) * 8);
    grid-template-rows: repeat(9, minmax(44px, 1fr));
    gap: var(--s-6);
    margin: var(--s-2) 0 0;
    padding: 0;
    list-style: none;
  }
  .rules__steps li {
    display: grid;
    margin: 0;
  }
  .rules__n {
    display: block;
    min-width: 1.25em;
    text-align: center;
    font: 400 var(--fs-h1) / 1 var(--font-display);
    color: var(--gold-500);
  }

  /* The sheet: ink on bone paper (12:1) under a red and gold head. Its title and arrows stay; the text scrolls. */
  .rules__open {
    grid-area: 1 / 2;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    /* room for the hard shadow */
    margin: var(--s-2) var(--s-4) var(--s-4) var(--s-2);
    color: var(--ink);
    background-color: var(--bone-200);
    border-top: var(--s-6) solid var(--red-700);
    --ol-c: var(--c-line);
    box-shadow:
      var(--pix-outline),
      inset 0 calc(var(--px) * 3) 0 0 var(--gold-500),
      calc(var(--px) * 4) calc(var(--px) * 4) 0 0 var(--c-shadow);
  }
  /* an arrow at each end, the title in the middle of the sheet */
  .rules__head {
    flex: none;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--s-8);
    margin: calc(var(--px) * 3) 0 0;
    padding: var(--s-6) var(--s-12);
    border-bottom: var(--s-2) solid var(--bone-400);
    text-align: center;
  }
  .rules__turn {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    width: 56px;
    height: 44px;
    color: var(--red-700);
    background: var(--bone-300);
    box-shadow:
      var(--pix-outline),
      inset 0 calc(var(--px) * -3) 0 0 var(--bone-400);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .rules__turn :global(.glyph) {
    width: calc(var(--px) * 12);
    height: calc(var(--px) * 22);
  }
  /* the only chevron glyph points right */
  .rules__turn :global(.rules__left) {
    transform: scaleX(-1);
  }
  .rules__turn:disabled {
    visibility: hidden;
  }
  .rules__turn:focus-visible {
    outline: calc(var(--px) * 2) solid var(--red-700);
    outline-offset: calc(var(--px) * -3);
  }
  .rules__turn:active {
    background: var(--bone-400);
  }
  @media (hover: hover) {
    .rules__turn:hover {
      background: var(--bone-100);
    }
  }
  .rules__sheet {
    box-sizing: border-box;
    flex: 1 1 0;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--bone-300);
    padding: var(--s-12) var(--s-16);
    --more-bg: var(--bone-200);
    --more-ink: var(--red-700);
  }
  .rules__sheet:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 3);
  }
  .rules__title {
    margin: 0;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--ink);
    text-wrap: balance;
  }
  .rules__sub {
    margin: var(--s-12) 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--red-700);
  }
  .rules__sheet > .rules__sub:first-child {
    margin-top: 0;
  }
  .rules__sheet p,
  .rules__sheet ul {
    margin: 0;
    padding: 0;
    list-style: none;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    text-wrap: pretty;
  }
  .rules__sheet p + p,
  .rules__sheet p + ul {
    margin-top: var(--s-8);
  }
  .rules__sheet li {
    position: relative;
    margin: 0 0 var(--s-6);
    padding-left: var(--s-16);
  }
  .rules__sheet li:last-child {
    margin-bottom: 0;
  }
  .rules__sheet li::before,
  .rules__recap li::before {
    content: '';
    position: absolute;
    left: var(--s-2);
    top: calc(0.7em - var(--s-3));
    width: var(--s-6);
    height: var(--s-6);
    background: var(--red-700);
    box-shadow: var(--pix-outline);
  }
  .rules__recap li::before {
    background: var(--gold-500);
  }
  .rules__k {
    background: var(--gold-100);
    padding: 0 var(--s-2);
    box-shadow: 0 var(--px) 0 0 var(--gold-600);
  }

  .rules__sheet .rules__legend {
    display: grid;
    gap: var(--s-8);
  }
  .rules__sheet .rules__legend li {
    display: flex;
    align-items: center;
    gap: var(--s-8);
    margin: 0;
    padding: 0;
  }
  .rules__sheet .rules__legend li::before {
    display: none;
  }
  .rules__legend svg {
    flex: none;
    width: calc(14px * 2);
    height: calc(14px * 2);
    shape-rendering: crispEdges;
  }

  .rules__recap {
    grid-area: 1 / 3;
    align-self: start;
    margin: var(--s-2) var(--s-4) var(--s-4) 0;
  }
  .rules__sheet .rules__recap {
    grid-area: auto;
    margin-top: var(--s-12);
  }
  .rules__recap h2 {
    margin-top: 0;
  }
  .rules__recap ul {
    display: grid;
    gap: var(--s-8);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rules__recap li {
    position: relative;
    margin: 0;
    padding-left: var(--s-16);
    color: var(--chalk);
  }

  @media (min-height: 600px) {
    .rules__sheet {
      padding: var(--s-16) var(--s-24);
    }
  }
  @media (min-width: 1000px) and (min-height: 561px) {
    .rules__main {
      grid-template-columns: 18rem minmax(0, 1fr) 15rem;
    }
  }
  @media (min-width: 1100px) {
    .rules__main {
      grid-template-columns: 18rem minmax(0, 1fr) 17rem;
    }
  }
  @media (min-width: 1100px) and (min-height: 850px) {
    .rules__steps {
      --row-max: 64px;
    }
  }

  /* A phone: the steps as a block of three by three, number over name, and the rest is sheet. */
  @media (max-height: 560px) {
    .rules__main {
      grid-template-columns: clamp(13rem, 34%, 20rem) minmax(0, 1fr);
      gap: var(--s-16);
    }
    .rules__steps {
      height: calc(100% - var(--s-4));
      max-height: none;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      grid-template-rows: repeat(3, minmax(56px, 1fr));
      gap: var(--s-8);
      margin: 0;
    }
    .rules__steps :global(.row) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas:
        'icon'
        'name';
      align-content: center;
      justify-items: center;
      row-gap: var(--s-2);
      padding: 0 var(--s-1);
      border-width: var(--s-2);
      text-align: center;
    }
    .rules__steps :global(.row__name) {
      font-size: var(--fs-small);
      line-height: 1;
    }
    .rules__steps :global(.row__mark) {
      display: none;
    }
    .rules__n {
      font-size: var(--fs-h2);
    }
    .rules__head {
      padding: var(--s-4) var(--s-8);
    }
    .rules__title {
      font-size: var(--fs-h2);
      line-height: var(--lh-h2);
    }
    .rules__sub {
      margin-top: var(--s-8);
      font-size: var(--fs-body);
    }
  }
</style>
