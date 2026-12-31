<!--
  LogroNotice: says which Logros the last Partida gave, one after the other, over the row of the title. It lets the
  clicks through and goes away by itself; everything it says is also in the section of Logros.
-->
<script lang="ts">
  import { logros } from '../game/logros.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import LogroCap from './LogroCap.svelte';

  const SHOWN_MS = 4500;
  const id = $derived(logros.news[0]);

  $effect(() => {
    if (!id) return;
    const timer = setTimeout(() => logros.next(), SHOWN_MS);
    return () => clearTimeout(timer);
  });
  // Leaving the screen with some still to be said: they are not kept for another Partida.
  $effect(() => () => {
    logros.news = [];
  });
</script>

<div class="px ln" role="status">
  {#if id}
    {#key id}
      <div class="panel panel--chalk ln__box">
        <LogroCap {id} won />
        <p><strong>{i18n.t.logros.news}</strong><span>{i18n.t.logros.of[id].name}</span></p>
      </div>
    {/key}
  {/if}
</div>

<style>
  .ln {
    position: fixed;
    z-index: 20;
    top: calc(env(safe-area-inset-top, 0px) + 12px);
    right: calc(env(safe-area-inset-right, 0px) + 12px);
    max-width: 34vw;
    pointer-events: none;
  }
  .ln__box {
    display: flex;
    align-items: center;
    gap: var(--s-12);
    padding: var(--s-6) var(--s-12);
  }
  p {
    display: grid;
    min-width: 0;
    margin: 0;
    line-height: 1.1;
  }
  strong {
    font: 400 var(--fs-body) / 1.1 var(--font-display);
    color: var(--gold-500);
  }
  @media (min-width: 1000px) and (min-height: 561px) {
    strong {
      font-size: var(--fs-h2);
    }
  }
  @media (max-height: 560px) {
    .ln__box {
      padding: var(--s-4) var(--s-8);
      font-size: var(--fs-small);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .ln__box {
      animation: ln-in 240ms steps(5, end);
    }
    @keyframes ln-in {
      from {
        translate: 0 -120%;
      }
    }
  }
</style>
