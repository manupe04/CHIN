<!--
  Rules (S5): the house rules as nine numbered steps in play order, in the chalkboard rows of the power up list.
  Choosing one opens its bone sheet, with a worked example in real cards, and Anterior / Siguiente at the bottom.
  Where there is width the list and the sheet stand side by side; a phone held upright shows one at a time and the
  back button returns to the list. "Para acordarte" is a chalkboard, not a tenth rule: it stands beside the sheet on
  a wide screen and under the list elsewhere.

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

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  const x = $derived(t.rulesScreen);

  /* The same conditions as the two and three column styles below. */
  const split = new MediaQuery('(min-width: 768px), (orientation: landscape) and (min-width: 600px)');
  const third = new MediaQuery('min-width: 1100px');
  const KINDS: PowerKind[] = ['ataque', 'defensa', 'ventaja'];
  const IDS = SECTIONS.map((s) => s.id);

  let current = $state<SectionId>(IDS[0]);
  /** One panel at a time: the sheet is open over the list. */
  let open = $state(false);
  /** A rule has been opened, so the list marks the last one read. */
  let visited = $state(false);
  /** What a screen reader is told when the sheet changes. */
  let said = $state('');

  const reading = $derived(!split.current && open);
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

  async function pick(id: SectionId) {
    sfx('click');
    current = id;
    visited = true;
    if (split.current) return announce();
    said = '';
    open = true;
    await tick();
    sheet?.focus();
  }

  /** Previous and Next. Focus stays on the button; at either end the button is gone, so the sheet takes it. */
  async function turn(id: SectionId) {
    current = id;
    visited = true;
    announce();
    const end = neighbours(IDS, id);
    if (end.prev && end.next) return;
    await tick();
    sheet?.focus();
  }

  async function close() {
    open = false;
    await tick();
    list?.querySelector<HTMLElement>('[aria-current]')?.focus();
  }

  function onkeydown(e: KeyboardEvent) {
    if (reading && e.key === 'Escape') close();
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

<svelte:window {onkeydown} />

{#snippet recap()}
  <aside class="rules__recap panel panel--chalk" aria-labelledby="rules-recap">
    <h2 class="panel__title" id="rules-recap">{x.recapTitle}</h2>
    <ul>
      {#each x.recap as line (line)}<li>{line}</li>{/each}
    </ul>
  </aside>
{/snippet}

<Shell label={t.rules} width="wide" onback={reading ? close : onback}>
  <div class="rules" class:rules--reading={reading}>
    <h1 class="sign rules__sign">{x.heading}</h1>
    <p class="sr-only" role="status">{said}</p>

    <div class="rules__main">
      {#if !reading}
        <div class="rules__index">
          <nav aria-label={x.listLabel}>
            <ol class="rules__steps" bind:this={list}>
              {#each IDS as id, n (id)}
                {@const chosen = id === current && (split.current || visited)}
                <li>
                  <ChalkRow {chosen} name={x.titles[id]} aria-current={chosen ? 'true' : undefined} onclick={() => pick(id)}>
                    {#snippet lead()}<span class="rules__n">{n + 1}</span>{/snippet}
                  </ChalkRow>
                </li>
              {/each}
            </ol>
          </nav>
          {#if !third.current}{@render recap()}{/if}
        </div>
      {/if}

      {#if split.current || reading}
        <div class="rules__open">
          <!-- The sheet is the only scroller, so it takes focus for the keyboard to scroll it. -->
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <article bind:this={sheet} class="rules__sheet" aria-labelledby="rules-title" tabindex="0">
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
          </article>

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
        </div>
      {/if}

      {#if third.current}{@render recap()}{/if}
    </div>
  </div>
</Shell>

<style>
  /* The list, the sheet and the recap use the whole window of a laptop. */
  :global(.shell:has(.rules)) {
    --content-wide: 80rem;
  }
  /* Fills the shell without growing it: only the list and the sheet scroll. */
  .rules {
    /* the examples use the cards at native size on every screen */
    --card-w: 72px;
    --card-h: 100px;
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    max-width: 30rem;
    margin-inline: auto;
    display: flex;
    flex-direction: column;
    gap: var(--s-8);
  }
  .rules__sign {
    flex: none;
  }
  .rules__main {
    flex: 1 1 0;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    gap: var(--s-24);
  }

  /* Room around the rows for their focus ring and shadows. */
  .rules__index {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--c-frame-lo);
    margin: 0 calc(var(--s-6) * -1);
    padding: var(--s-6);
  }
  .rules__steps {
    display: grid;
    grid-auto-rows: var(--row-h, 52px);
    gap: var(--row-gap, var(--s-6));
    margin: 0;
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

  .rules__open {
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
    min-width: 0;
    min-height: 0;
  }

  /* The sheet: ink on bone paper (12:1) under a red and gold head. */
  .rules__sheet {
    box-sizing: border-box;
    flex: 1;
    min-height: 0;
    /* room for the hard shadow */
    margin: var(--s-2) var(--s-4) 0 var(--s-2);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--c-frame) var(--bone-300);
    padding: var(--s-16) var(--s-12) var(--s-12);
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
    flex: none;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: var(--s-8);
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
    flex: none;
    margin: 0 var(--s-4) var(--s-4) 0;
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

  /* Side by side. */
  @media (min-width: 768px), (orientation: landscape) and (min-width: 600px) {
    .rules {
      max-width: var(--content-wide);
    }
    .rules__main {
      grid-template-columns: minmax(16rem, 2fr) minmax(0, 3fr);
    }
  }
  @media (min-width: 768px) and (min-height: 600px) {
    .rules__sheet {
      padding: var(--s-24) var(--s-24) var(--s-16);
    }
  }
  @media (min-width: 1100px) {
    .rules__main {
      grid-template-columns: 18rem minmax(0, 1fr) 17rem;
    }
    .rules__recap {
      align-self: start;
      margin-top: var(--s-2);
    }
  }
  @media (min-width: 1100px) and (min-height: 850px) {
    .rules__steps {
      --row-h: 64px;
    }
  }

  /* A short screen gives the title's room to the list and the sheet; the heading stays for screen readers. A sheet
     open on a phone has its own title. */
  @media (max-height: 760px) {
    .rules__sign {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  }
  .rules--reading .rules__sign {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  @media (max-width: 767px) and (max-height: 700px) {
    .rules__steps {
      --row-h: 48px;
    }
  }

  /* A phone on its side: the steps in two columns, read down then across. */
  @media (orientation: landscape) and (max-height: 620px) {
    .rules__main {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: var(--s-16);
    }
    .rules__steps {
      --row-h: 48px;
      grid-auto-flow: column;
      grid-template-rows: repeat(5, var(--row-h));
      grid-auto-columns: minmax(0, 1fr);
    }
    .rules__steps :global(.row) {
      column-gap: var(--s-4);
      padding-inline: var(--s-4);
    }
    .rules__steps :global(.row__mark) {
      display: none;
    }
    .rules__turn {
      gap: var(--s-4);
    }
  }
</style>
