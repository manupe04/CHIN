<script lang="ts">
  import type { PowerId } from '../engine/types';
  /** `still` deja el dibujo quieto: para un power up ya gastado o un efecto que ya se mueve por su cuenta. */
  let { id, still = false }: { id: PowerId; still?: boolean } = $props();
</script>

<svg viewBox="0 0 48 48" aria-hidden="true" class:alive={!still}>
  <circle cx="24" cy="24" r="22" fill="#3d3a30" />
  {#if id === 'estocada'}
    <g class="sword">
      <polygon points="24,6 27.5,12 27.5,29 20.5,29 20.5,12" fill="#a9cfe0" />
      <polygon points="24,6 27.5,12 27.5,29 24,29" fill="#86b3c8" />
      <polygon class="glint" points="21.5,13 23,11 23,28 21.5,28" fill="#fff" opacity="0" />
      <rect x="16" y="28.5" width="16" height="3.6" rx="1.6" fill="#d9a441" />
      <rect x="22" y="32" width="4" height="7" fill="#7a5a2c" />
      <polygon points="24,38 26.6,41 24,44 21.4,41" fill="#d9a441" />
    </g>
  {:else if id === 'escudo'}
    <g class="shield">
      <path d="M24 8L37 12V23C37 32 31 38 24 41C17 38 11 32 11 23V12Z" fill="#a8324e" stroke="#e3b45a" stroke-width="1.8" />
      <path d="M19 17H29L27.5 23Q24 26 20.5 23ZM24 25.5V31M20.5 31.5H27.5" fill="none" stroke="#f3d88c" stroke-width="1.6" />
    </g>
  {:else if id === 'ojo'}
    <g class="eye">
      <path d="M6 24Q24 8 42 24Q24 40 6 24Z" fill="none" stroke="#e3b45a" stroke-width="2.4" />
      <g class="pupil">
        <circle cx="24" cy="24" r="6.5" fill="#e3b45a" />
        <circle cx="24" cy="24" r="2.6" fill="#2d2a23" />
      </g>
    </g>
  {:else if id === 'cerrojo'}
    <g class="padlock">
      <path class="shackle" d="M17 22V17A7 7 0 0 1 31 17V22" fill="none" stroke="#e3b45a" stroke-width="3" />
      <rect x="13" y="21.5" width="22" height="17" rx="2.5" fill="#4c8a58" stroke="#e3b45a" stroke-width="1.6" />
      <circle cx="24" cy="28.5" r="2.4" fill="#f3d88c" />
      <rect x="23" y="29" width="2" height="5" fill="#f3d88c" />
    </g>
  {:else if id === 'servicio'}
    <g class="bell">
      <path d="M10 32A14 13 0 0 1 38 32Z" fill="#e3b45a" />
      <path d="M14 30A10 9.5 0 0 1 24 21" fill="none" stroke="#f6e3ad" stroke-width="1.6" />
      <circle cx="24" cy="16.5" r="2.4" fill="#e3b45a" />
    </g>
    <rect x="8" y="32" width="32" height="3.6" rx="1.4" fill="#f3d88c" />
  {:else if id === 'niebla'}
    <path class="cloud" d="M15 27A7 7 0 0 1 17 13.5A9 9 0 0 1 34 16A5.6 5.6 0 0 1 34 27Z" fill="#a9c6e0" />
    <path class="mist a" d="M11 32H33" stroke="#cfdcea" stroke-width="2.6" stroke-linecap="round" />
    <path class="mist b" d="M15 37H37" stroke="#cfdcea" stroke-width="2.6" stroke-linecap="round" />
  {:else if id === 'espejismo'}
    <g class="mask">
      <path d="M7 18Q15 15 24 20Q33 15 41 18Q41 33 32 33Q27 33 24 28Q21 33 16 33Q7 33 7 18Z" fill="#a8324e" stroke="#e3b45a" stroke-width="1.8" />
      <path d="M12 22Q16 20 20 23Q16 26 12 22ZM36 22Q32 20 28 23Q32 26 36 22Z" fill="#2d2a23" />
    </g>
  {:else}
    <g class="swap">
      <path d="M8 16H14Q20 16 24 24Q28 32 34 32H38M8 32H14Q18 32 20.5 28.5M27.5 19.5Q30 16 34 16H38" fill="none" stroke="#4c8a58" stroke-width="3.2" />
      <path d="M36 11L42 16L36 21ZM36 27L42 32L36 37Z" fill="#e3b45a" />
    </g>
  {/if}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  /* Cada dibujo tiene un gesto propio, corto y con pausa, para que el power up se sienta vivo sin marear. */
  g,
  path {
    transform-box: fill-box;
    transform-origin: center;
  }
  .alive .sword {
    animation: thrust 2.8s ease-in-out infinite;
  }
  .alive .glint {
    animation: glint 2.8s linear infinite;
  }
  .alive .shield {
    animation: breathe 2s ease-in-out infinite;
  }
  .alive .eye {
    animation: blink 3.4s ease-in-out infinite;
  }
  .alive .pupil {
    animation: look 3.4s ease-in-out infinite;
  }
  .alive .padlock {
    animation: rattle 2.6s ease-in-out infinite;
  }
  .alive .shackle {
    animation: clack 2.6s ease-in-out infinite;
  }
  .bell {
    transform-origin: 50% 0%;
  }
  .alive .bell {
    animation: ring 2.4s ease-in-out infinite;
  }
  .alive .cloud {
    animation: sway 3.6s ease-in-out infinite alternate;
  }
  .alive .mist {
    animation: sway 2.2s ease-in-out infinite alternate-reverse;
  }
  .alive .mist.b {
    animation-duration: 2.9s;
    animation-direction: alternate;
  }
  .alive .mask {
    animation: waver 2.6s ease-in-out infinite;
  }
  .alive .swap {
    animation: swap 3s ease-in-out infinite;
  }
  @keyframes thrust {
    0%,
    62%,
    100% {
      transform: none;
    }
    72% {
      transform: translateY(2px);
    }
    80% {
      transform: translateY(-3.5px);
    }
  }
  @keyframes glint {
    0%,
    76%,
    100% {
      opacity: 0;
    }
    82% {
      opacity: 0.9;
    }
  }
  @keyframes breathe {
    50% {
      transform: scale(1.09);
    }
  }
  @keyframes blink {
    0%,
    88%,
    100% {
      transform: none;
    }
    93% {
      transform: scaleY(0.1);
    }
  }
  @keyframes look {
    0%,
    15%,
    100% {
      transform: none;
    }
    30%,
    45% {
      transform: translateX(-5px);
    }
    60%,
    75% {
      transform: translateX(5px);
    }
  }
  @keyframes rattle {
    0%,
    70%,
    100% {
      transform: none;
    }
    76%,
    88% {
      transform: rotate(-7deg);
    }
    82%,
    94% {
      transform: rotate(7deg);
    }
  }
  @keyframes clack {
    0%,
    30%,
    66%,
    100% {
      transform: none;
    }
    40%,
    58% {
      transform: translateY(-3px);
    }
  }
  @keyframes ring {
    0%,
    55%,
    100% {
      transform: none;
    }
    62%,
    78% {
      transform: rotate(-11deg);
    }
    70%,
    86% {
      transform: rotate(11deg);
    }
  }
  @keyframes sway {
    from {
      transform: translateX(-2.5px);
    }
    to {
      transform: translateX(2.5px);
    }
  }
  @keyframes waver {
    0%,
    100% {
      transform: none;
      opacity: 1;
    }
    35% {
      transform: skewX(7deg) translateX(1px);
      opacity: 0.7;
    }
    70% {
      transform: skewX(-7deg) translateX(-1px);
      opacity: 0.9;
    }
  }
  @keyframes swap {
    0%,
    38%,
    100% {
      transform: none;
    }
    50%,
    88% {
      transform: scaleY(-1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .alive * {
      animation: none;
    }
  }
</style>
