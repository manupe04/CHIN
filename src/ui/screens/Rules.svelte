<!--
  Rules (S5): the house rules as nine numbered steps in play order, in the chalkboard rows of the power up list,
  beside the bone sheet of the chosen one, with a worked example in real cards and Anterior / Siguiente. A wide
  screen has the heading on the row of the back button, the pager under the sheet and "Para acordarte" as a third
  column. A phone gives the sheet the height: the pager moves to the row of the back button and the steps are a
  block of three by three. "Para acordarte" is a chalkboard, not a tenth rule: without a third column it closes the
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
  import Btn from '../Btn.svelte';
  import { KIND_BADGES } from '../icons';
  import Shell from '../scene/Shell.svelte';
  import RulesExample from './learning/RulesExample.svelte';
  import { SECTIONS, linesOf, neighbours, type SectionId } from './learning/sections';
  import ChalkRow from './powers/ChalkRow.svelte';
  import MoreBelow from './powers/MoreBelow.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  const x = $derived(t.rulesScreen);

  /* The same conditions as the styles below. */
  const phone = new MediaQuery('(max-height: 560px)');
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

  /** Previous and Next. Focus stays on the button; at either end the button is gone, so the sheet takes it. */
  async function turn(id: SectionId) {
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

{#snippet pager()}
  <div class="rules__turn">
    {#if step.prev}
      {@const prev = step.prev}
      <span class="rules__prev">
        <Btn block onclick={() => turn(prev)}><Icon name="i-chevron" class="rules__left" />{t.prev}</Btn>
      </span>
    {/if}
    <span class="rules__at">{position}</span>
    {#if step.next}
      {@const next = step.next}
      <span class="rules__next">
        <Btn block onclick={() => turn(next)}>{t.next}<Icon name="i-chevron" /></Btn>
      </span>
    {/if}
  </div>
{/snippet}

{#snippet bar()}
  <h1 class="sr-only">{x.heading}</h1>
  {@render pager()}
{/snippet}

<Shell label={t.rules} width="wide" {onback} title={x.heading} top={phone.current ? bar : undefined}>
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
        <!-- The sheet is the only scroller, so it takes focus for the keyboard to scroll it. -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <article bind:this={sheet} class="rules__sheet" aria-labelledby="rules-title" tabindex="0" data-scroll>
          <h2 class="rules__title" id="rules-title"><span aria-hidden="true">{step.at + 1}.</span> {x.titles[current]}</h2>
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

        {#if !phone.current}{@render pager()}{/if}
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
    grid-template-rows: minmax(0, 1fr) auto;
    gap: var(--s-12) var(--s-24);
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

  /* The sheet and the pager take the grid's rows themselves. */
  .rules__open {
    display: contents;
  }

  /* The sheet: ink on bone paper (12:1) under a red and gold head. */
  .rules__sheet {
    box-sizing: border-box;
    grid-area: 1 / 2;
    min-width: 0;
    min-height: 0;
    /* room for the hard shadow */
    margin: var(--s-2) var(--s-4) 0 var(--s-2);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--bone-300);
    padding: var(--s-16) var(--s-12) var(--s-12);
    --more-bg: var(--bone-200);
    --more-ink: var(--red-700);
    color: var(--ink);
    background-color: var(--bone-200);
    border-top: var(--s-6) solid var(--red-700);
    --ol-c: var(--c-line);
    box-shadow:
      var(--pix-outline),
      inset 0 calc(var(--px) * 3) 0 0 var(--gold-500),
      calc(var(--px) * 4) calc(var(--px) * 4) 0 0 var(--c-shadow);
  }
  .rules__sheet:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 3);
  }
  .rules__title {
    margin: 0 0 var(--s-12);
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--ink);
    text-wrap: balance;
  }
  .rules__sub {
    margin: var(--s-12) 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--red-700);
  }
  .rules__title + .rules__sub {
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

  /* Previous at the left, Next at the right, each in its own column so neither moves when the other is absent. */
  .rules__turn {
    grid-area: 2 / 2;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: var(--s-8);
    min-height: var(--h-ctl);
    padding: 0 var(--s-4) var(--s-2) var(--s-2);
  }
  .rules__prev {
    grid-column: 1;
    grid-row: 1;
  }
  .rules__at {
    grid-column: 2;
    grid-row: 1;
    min-width: 4.5em;
    text-align: center;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
  }
  .rules__next {
    grid-column: 3;
    grid-row: 1;
  }
  .rules__turn :global(.btn) {
    padding-inline: var(--s-8);
  }
  /* the only chevron glyph points right */
  .rules__turn :global(.rules__left) {
    transform: scaleX(-1);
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
      padding: var(--s-24) var(--s-24) var(--s-16);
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
      grid-template-rows: minmax(0, 1fr);
      gap: var(--s-8);
    }
    .rules__steps {
      height: calc(100% - var(--s-4));
      max-height: none;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      grid-template-rows: repeat(3, minmax(56px, 1fr));
      gap: var(--s-4);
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
    .rules__open {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      /* the hard shadow of the sheet */
      padding-bottom: var(--s-4);
    }
    .rules__sheet {
      flex: 1;
    }
    .rules__sheet {
      padding: var(--s-12) var(--s-8) var(--s-8);
    }
    .rules__title {
      margin-bottom: var(--s-6);
      font-size: var(--fs-h2);
      line-height: var(--lh-h2);
    }
    .rules__sub {
      margin-top: var(--s-8);
      font-size: var(--fs-body);
    }
    /* the pager on the row of the back button, at the end over the sheet */
    .rules__turn {
      width: min(100%, 25rem);
      margin-inline-start: auto;
      padding: 0 var(--s-4) 0 0;
    }
    .rules__turn :global(.btn) {
      margin: 0;
    }
  }
</style>
