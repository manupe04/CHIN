<!--
  Rotate: what an upright screen shows instead of the game, which is landscape only (App.svelte decides when). The
  Mozo asks for the turn and a phone lies down over and over, in two held frames.
-->
<script lang="ts">
  import mozo from '../assets/pixel/avatars/mozo-large.svg';
  import { i18n } from '../lib/i18n.svelte';

  const r = $derived(i18n.t.rotate);
</script>

<section class="px shell rotate" aria-labelledby="rotate-title">
  <img class="rotate__mozo" src={mozo} alt="" />
  <svg class="rotate__phone" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="var(--ink-0)" d="M8 1h16v30H8z" />
    <path fill="var(--brass-500)" d="M9 2h14v28H9z" />
    <path fill="var(--teal-900)" d="M10 5h12v22H10z" />
    <path fill="var(--ink-0)" d="M14 3h4v1h-4zM15 28h2v1h-2z" />
    <path fill="var(--bone-200)" d="M12 10h8v12h-8z" />
    <path fill="var(--red-700)" d="M15 13h2v1h1v3h-1v1h-2v-1h-1v-3h1z" />
  </svg>
  <h1 class="sign" id="rotate-title">{r.title}</h1>
  <p class="t-body">{r.text}<br /><span class="t-muted">{r.window}</span></p>
</section>

<style>
  .rotate {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--s-24);
    padding: var(--s-16);
    text-align: center;
    background: radial-gradient(90% 60% at 50% 40%, var(--wall-800), var(--wall-900));
  }
  .rotate__mozo {
    width: 192px;
    height: 192px;
    image-rendering: pixelated;
  }
  .rotate__phone {
    width: 96px;
    height: 96px;
    rotate: 90deg;
  }
  @media (prefers-reduced-motion: no-preference) {
    .rotate__phone {
      animation: lie 2.4s steps(1) infinite;
    }
    @keyframes lie {
      0% {
        rotate: 0deg;
      }
      40% {
        rotate: 45deg;
      }
      46% {
        rotate: 90deg;
      }
    }
  }
</style>
