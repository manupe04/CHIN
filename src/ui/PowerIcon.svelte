<script lang="ts">
  import type { PowerId } from '../engine/types';
  let { id }: { id: PowerId } = $props();
</script>

<svg viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="22" fill="#3d3a30" />
  {#if id === 'estocada'}
    <polygon points="24,6 27.5,12 27.5,29 20.5,29 20.5,12" fill="#a9cfe0" />
    <polygon points="24,6 27.5,12 27.5,29 24,29" fill="#86b3c8" />
    <rect x="16" y="28.5" width="16" height="3.6" rx="1.6" fill="#d9a441" />
    <rect x="22" y="32" width="4" height="7" fill="#7a5a2c" />
    <polygon points="24,38 26.6,41 24,44 21.4,41" fill="#d9a441" />
  {:else if id === 'escudo'}
    <path d="M24 8L37 12V23C37 32 31 38 24 41C17 38 11 32 11 23V12Z" fill="#a8324e" stroke="#e3b45a" stroke-width="1.8" />
    <path d="M19 17H29L27.5 23Q24 26 20.5 23ZM24 25.5V31M20.5 31.5H27.5" fill="none" stroke="#f3d88c" stroke-width="1.6" />
  {:else if id === 'ojo'}
    <path d="M6 24Q24 8 42 24Q24 40 6 24Z" fill="none" stroke="#e3b45a" stroke-width="2.4" />
    <circle cx="24" cy="24" r="6.5" fill="#e3b45a" />
    <circle cx="24" cy="24" r="2.6" fill="#2d2a23" />
  {:else if id === 'cerrojo'}
    <path d="M17 22V17A7 7 0 0 1 31 17V22" fill="none" stroke="#e3b45a" stroke-width="3" />
    <rect x="13" y="21.5" width="22" height="17" rx="2.5" fill="#4c8a58" stroke="#e3b45a" stroke-width="1.6" />
    <circle cx="24" cy="28.5" r="2.4" fill="#f3d88c" />
    <rect x="23" y="29" width="2" height="5" fill="#f3d88c" />
  {:else if id === 'servicio'}
    <path d="M10 32A14 13 0 0 1 38 32Z" fill="#e3b45a" />
    <path d="M14 30A10 9.5 0 0 1 24 21" fill="none" stroke="#f6e3ad" stroke-width="1.6" />
    <rect x="8" y="32" width="32" height="3.6" rx="1.4" fill="#f3d88c" />
    <circle cx="24" cy="16.5" r="2.4" fill="#e3b45a" />
  {:else if id === 'niebla'}
    <path d="M15 27A7 7 0 0 1 17 13.5A9 9 0 0 1 34 16A5.6 5.6 0 0 1 34 27Z" fill="#a9c6e0" />
    <path d="M11 32H33M15 37H37" stroke="#cfdcea" stroke-width="2.6" stroke-linecap="round" />
  {:else if id === 'espejismo'}
    <path d="M7 18Q15 15 24 20Q33 15 41 18Q41 33 32 33Q27 33 24 28Q21 33 16 33Q7 33 7 18Z" fill="#a8324e" stroke="#e3b45a" stroke-width="1.8" />
    <path d="M12 22Q16 20 20 23Q16 26 12 22ZM36 22Q32 20 28 23Q32 26 36 22Z" fill="#2d2a23" />
  {:else}
    <path d="M8 16H14Q20 16 24 24Q28 32 34 32H38M8 32H14Q18 32 20.5 28.5M27.5 19.5Q30 16 34 16H38" fill="none" stroke="#4c8a58" stroke-width="3.2" />
    <path d="M36 11L42 16L36 21ZM36 27L42 32L36 37Z" fill="#e3b45a" />
  {/if}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
