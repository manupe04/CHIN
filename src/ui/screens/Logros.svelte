<!--
  Logros: every Logro as a bottle cap at one side, and the chalkboard of the chosen one at the other: its name, what
  it asks for and how far the person is. The hidden ones only say that they exist until they are won. The arrow keys
  move the choice, as in the catalogue of power ups. Nothing scrolls.

  Props
    onback   back to Home.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { logros } from '../../game/logros.svelte';
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import { sfx } from '../../lib/sound';
  import { LOGRO_IDS, logroOf, type LogroId } from '../../logros/logros';
  import LogroCap from '../LogroCap.svelte';
  import Shell from '../scene/Shell.svelte';

  let { onback }: { onback: () => void } = $props();

  const COLUMNS = 5;
  const big = new MediaQuery('(min-width: 1200px) and (min-height: 700px)');
  const phone = new MediaQuery('(max-height: 560px)');
  const copy = $derived(i18n.t.logros);

  let picked = $state<LogroId>(LOGRO_IDS[0]);
  const text = (id: LogroId) => (logroOf(id).hidden && !logros.has(id) ? copy.secret : copy.of[id]);
  const chosen = $derived(text(picked));
  const won = $derived(logros.has(picked));
  const goal = $derived(logroOf(picked).goal);
  const have = $derived(logros.progress(picked, app.history));

  function pick(id: LogroId) {
    sfx('click');
    picked = id;
  }
  function onkeydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const at = LOGRO_IDS.indexOf(picked);
    const to = {
      ArrowUp: at - COLUMNS,
      ArrowDown: at + COLUMNS,
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      Home: 0,
      End: LOGRO_IDS.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (!LOGRO_IDS[to]) return;
    pick(LOGRO_IDS[to]);
    (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role="option"]')[to].focus();
  }
</script>

<Shell label={copy.title} title={copy.title} width="wide" {onback}>
  <div class="lg">
    <div class="lg__caps" role="listbox" tabindex="-1" aria-label={copy.list} style:--columns={COLUMNS} {onkeydown}>
      {#each LOGRO_IDS as id (id)}
        <button
          type="button"
          role="option"
          aria-selected={id === picked}
          aria-label="{text(id).name}, {logros.has(id) ? copy.won : copy.pending}"
          tabindex={id === picked ? 0 : -1}
          onclick={() => pick(id)}
        >
          <LogroCap {id} won={logros.has(id)} scale={big.current ? 3 : phone.current ? 1 : 2} />
        </button>
      {/each}
    </div>

    <section class="panel panel--chalk lg__board" aria-live="polite">
      <LogroCap id={picked} {won} scale={big.current ? 5 : phone.current ? 2 : 4} />
      <h2>{chosen.name}</h2>
      <p>{chosen.text}</p>
      {#if won}
        <p class="lg__won">{copy.won}</p>
      {:else if goal > 1}
        <div class="lg__bar" aria-hidden="true"><i style:width="{(have / goal) * 100}%"></i></div>
        <p>{copy.progress(have, goal)}</p>
      {:else}
        <p class="lg__not">{copy.pending}</p>
      {/if}
    </section>
  </div>
  <p class="lg__count">{copy.count(logros.count, LOGRO_IDS.length)}</p>
</Shell>

<style>
  .lg {
    flex: 1;
    display: grid;
    grid-template-columns: auto minmax(0, 26rem);
    justify-content: center;
    align-items: center;
    gap: var(--s-48);
  }
  .lg__caps {
    --cell: 92px;
    display: grid;
    grid-template-columns: repeat(var(--columns), var(--cell));
    grid-auto-rows: var(--cell);
    gap: var(--s-4);
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    -webkit-tap-highlight-color: transparent;
  }
  button[aria-selected='true'] {
    background: var(--wall-900);
    box-shadow: inset 0 0 0 3px var(--gold-500);
  }
  button:focus-visible {
    outline: 2px solid var(--c-focus);
    outline-offset: 2px;
  }
  @media (hover: hover) {
    button:hover {
      background: var(--wall-900);
    }
  }

  /* As tall for a long text as for a short one, so the board does not jump. */
  .lg__board {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--s-12);
    min-height: 23rem;
    padding: var(--s-16) var(--s-24);
    text-align: center;
  }
  .lg__board h2,
  .lg__board p,
  .lg__count {
    margin: 0;
    text-wrap: balance;
  }
  .lg__board h2 {
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--bone-100);
  }
  .lg__board .lg__won {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .lg__board .lg__not {
    color: var(--chalk-dim);
  }
  .lg__bar {
    box-sizing: border-box;
    width: min(100%, 16rem);
    height: 16px;
    padding: 3px;
    background: var(--slate-900);
    box-shadow: inset 0 0 0 2px var(--c-frame);
  }
  .lg__bar i {
    display: block;
    height: 100%;
    background: var(--gold-500);
  }
  /* On the row of the title, at its end. */
  .lg__count {
    position: fixed;
    top: calc(env(safe-area-inset-top, 0px) + 24px);
    right: calc(env(safe-area-inset-right, 0px) + var(--gutter, 24px));
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }

  @media (min-width: 1200px) and (min-height: 700px) {
    .lg {
      grid-template-columns: auto minmax(0, 30rem);
    }
    .lg__caps {
      --cell: 124px;
    }
    .lg__board {
      min-height: 32rem;
      font-size: var(--fs-lead);
    }
  }
  @media (max-height: 560px) {
    .lg {
      gap: var(--s-24);
    }
    .lg__caps {
      --cell: clamp(48px, (100dvh - 96px) / 4 - 4px, 64px);
      gap: var(--s-2);
    }
    .lg__board {
      gap: var(--s-6);
      min-height: min(13rem, 100dvh - 96px);
      padding: var(--s-8) var(--s-16);
    }
    .lg__board h2 {
      font-size: var(--fs-h2);
      line-height: var(--lh-h2);
    }
  }
</style>
