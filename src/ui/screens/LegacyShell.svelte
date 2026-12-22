<!--
  LegacyShell: the page of the old look (woven background, gold frame, centred column), for the screens that are
  not on the pixel look yet. It is what App.svelte used to wrap around every screen. A migrated screen does not use
  it: it renders a Scene or a LongScene instead. Delete this file with the last old screen.

  Props
    name      the screen, used as a class on the section (the old per-screen layout tweaks hang from it).
    frame     false hides the gold frame (the table draws to the edges). Default true.
    children  the screen.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fade } from 'svelte/transition';
  import type { Screen } from './screen';

  let { name, frame = true, children }: { name: Screen; frame?: boolean; children: Snippet } = $props();
</script>

<main>
  <div class="bg"></div>
  {#if frame}
    <div class="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  {/if}
  <section class="screen {name}" in:fade|global={{ duration: 160 }}>
    {@render children()}
  </section>
</main>

<style>
  main {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
  }
  .bg {
    position: absolute;
    inset: 0;
    background:
      repeating-linear-gradient(45deg, var(--weave) 0 2px, transparent 2px calc(var(--u) * 7)),
      repeating-linear-gradient(-45deg, var(--weave) 0 2px, transparent 2px calc(var(--u) * 7)),
      radial-gradient(ellipse at 50% 45%, var(--bg1) 0%, var(--bg2) 45%, var(--bg3) 100%);
  }
  .frame {
    position: absolute;
    inset: calc(var(--u) * 3);
    border: calc(var(--u) * 0.18) solid var(--line);
    outline: calc(var(--u) * 0.12) solid color-mix(in srgb, var(--line) 60%, transparent);
    outline-offset: calc(var(--u) * -1.6);
    pointer-events: none;
  }
  .frame i {
    position: absolute;
    width: calc(var(--u) * 1.8);
    height: calc(var(--u) * 1.8);
    background: var(--gold);
    border: calc(var(--u) * 0.3) solid #3a321f;
  }
  .frame i:nth-child(1) {
    left: calc(var(--u) * -0.9);
    top: calc(var(--u) * -0.9);
  }
  .frame i:nth-child(2) {
    right: calc(var(--u) * -0.9);
    top: calc(var(--u) * -0.9);
  }
  .frame i:nth-child(3) {
    left: calc(var(--u) * -0.9);
    bottom: calc(var(--u) * -0.9);
  }
  .frame i:nth-child(4) {
    right: calc(var(--u) * -0.9);
    bottom: calc(var(--u) * -0.9);
  }

  .screen {
    position: relative;
    width: 100vw;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(var(--u) * 3);
    padding: calc(var(--u) * 7);
  }
  .screen.table {
    padding: 0;
  }

  /* Each screen comes in little by little: its blocks rise one after the other. */
  .screen:not(.table) > :global(*) {
    animation: rise 0.42s var(--spring) backwards;
  }
  .screen > :global(:nth-child(2)) {
    animation-delay: 70ms;
  }
  .screen > :global(:nth-child(3)) {
    animation-delay: 140ms;
  }
  .screen > :global(:nth-child(4)) {
    animation-delay: 210ms;
  }
  @keyframes rise {
    from {
      opacity: 0;
      translate: 0 calc(var(--u) * 3);
    }
  }

  /* Preparation in landscape: with the power ups in view everything is tightened to stay inside the frame. */
  @media (orientation: landscape) {
    .screen.prep,
    .screen.custom {
      gap: calc(var(--u) * 2.2);
    }
    .screen.prep {
      padding-block: calc(var(--u) * 6);
      gap: calc(var(--u) * 1.8);
    }
  }
</style>
