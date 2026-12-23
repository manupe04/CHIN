<!--
  Rules (S13): the house rules split into sections, one at a time, behind a horizontal section bar. Each section
  is a bone sheet, like the house menu, with a worked example in real cards. "Para acordarte" is a chalkboard: it
  stays beside the sheet on a wide screen and is the last section on a phone.

  The text is the dictionary's `rulesBody`; learning/sections.ts says which lines each section prints.

  Props
    onback   leave the rules.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import type { PowerKind } from '../../engine/types';
  import { i18n } from '../../lib/i18n.svelte';
  import Tabs from '../atoms/Tabs.svelte';
  import { KIND_BADGES } from '../icons';
  import Shell from '../scene/Shell.svelte';
  import RulesExample from './learning/RulesExample.svelte';
  import { SECTIONS, linesOf, type SectionId } from './learning/sections';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  const x = $derived(t.rulesScreen);

  const wide = new MediaQuery('min-width: 768px');
  const KINDS: PowerKind[] = ['ataque', 'defensa', 'ventaja'];

  let chosen = $state<SectionId | 'recap'>('table');
  /* The recap is only a section where the board has no room beside the sheet. */
  const current = $derived(wide.current && chosen === 'recap' ? 'table' : chosen);
  const tabs = $derived([
    ...SECTIONS.map((s) => ({ value: s.id as SectionId | 'recap', label: x.tabs[s.id] })),
    ...(wide.current ? [] : [{ value: 'recap' as const, label: x.recapTitle }]),
  ]);
  const section = $derived(SECTIONS.find((s) => s.id === current));

  let sheet = $state<HTMLDivElement>();
  $effect(() => {
    void current;
    if (sheet) sheet.scrollTop = 0;
  });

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
  <ul class="rules__recap">
    {#each x.recap as line (line)}<li>{line}</li>{/each}
  </ul>
{/snippet}

<Shell label={t.rules} width="wide" {onback}>
  <div class="rules">
    <h1 class="sign rules__sign">{x.heading}</h1>
    <Tabs id="rules" {tabs} value={current} onchange={(v) => (chosen = v)} label={x.sectionsLabel} />

    <div class="rules__main">
      <!-- The panel is the only scroller, so it takes focus for the keyboard to scroll it. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        bind:this={sheet}
        class="rules__sheet"
        class:rules__sheet--chalk={current === 'recap'}
        class:panel={current === 'recap'}
        class:panel--chalk={current === 'recap'}
        id="rules-panel"
        role="tabpanel"
        aria-labelledby="rules-tab-{current}"
        tabindex="0"
      >
        {#if section}
          {#each section.parts as part, n (n)}
            {@const lines = linesOf(t.rulesBody, part)}
            {#if part.sub}<h2 class="rules__sub">{x.subs[part.sub]}</h2>{/if}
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
            <h2 class="rules__sub">{x.subs.kinds}</h2>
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
        {:else}
          {@render recap()}
        {/if}
      </div>

      {#if wide.current}
        <aside class="rules__board panel panel--chalk" aria-labelledby="rules-recap">
          <h2 class="panel__title" id="rules-recap">{x.recapTitle}</h2>
          {@render recap()}
        </aside>
      {/if}
    </div>
  </div>
</Shell>

<style>
  /* Fills the shell without growing it: only the sheet scrolls. */
  .rules {
    /* the examples use the cards at native size on every screen */
    --card-w: 72px;
    --card-h: 100px;
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    max-width: 40rem;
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
    align-items: start;
    gap: var(--s-24);
    /* room for the hard shadows */
    padding: var(--s-2) var(--s-4) var(--s-6) var(--s-2);
  }

  /* The sheet: ink on bone paper (12:1) under a red and gold head. */
  .rules__sheet {
    box-sizing: border-box;
    max-height: 100%;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--wood-500) var(--bone-300);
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
  .rules__sheet--chalk {
    color: var(--chalk);
    background-color: var(--slate-800);
    border: calc(var(--px) * 3) solid var(--wood-500);
  }
  .rules__sub {
    margin: var(--s-12) 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--red-700);
  }
  .rules__sub:first-child {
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
  .rules__board li::before {
    content: '';
    position: absolute;
    left: var(--s-2);
    top: calc(0.7em - var(--s-3));
    width: var(--s-6);
    height: var(--s-6);
    background: var(--red-700);
    box-shadow: var(--pix-outline);
  }
  .rules__sheet--chalk li::before,
  .rules__board li::before {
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
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: var(--s-8);
  }
  .rules__board {
    margin: 0;
  }
  .rules__board li {
    position: relative;
    margin: 0;
    padding-left: var(--s-16);
    color: var(--chalk);
  }
  .rules__board h2 {
    margin-top: 0;
  }

  @media (min-width: 768px) {
    .rules {
      max-width: var(--content-wide);
      gap: var(--s-12);
    }
    .rules__main {
      grid-template-columns: minmax(0, 1fr) 18rem;
    }
    .rules__sheet {
      padding: var(--s-24) var(--s-24) var(--s-16);
    }
  }
  /* A short screen gives the title's room to the sheet; the heading stays for screen readers. */
  @media (max-height: 660px) {
    .rules__sign {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  }
</style>
