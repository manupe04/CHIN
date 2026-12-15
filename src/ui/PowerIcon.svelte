<script lang="ts">
  import type { PowerId } from '../engine/types';
  /** `still` deja el dibujo quieto: para un power up ya gastado o un efecto que ya se mueve por su cuenta. */
  let { id, still = false }: { id: PowerId; still?: boolean } = $props();
</script>

<!-- Medallón Art Deco: disco oscuro con doble aro dorado y la silueta del power up en su color. -->
<svg viewBox="0 0 48 48" aria-hidden="true" class:alive={!still}>
  <use href="#p-medal" />
  <g class="art" data-id={id}>
    <use href="#p-{id}" x="11" y="11.9" width="26" height="26" fill="#000" opacity="0.55" />
    <use href="#p-{id}" x="11" y="11" width="26" height="26" fill="url(#g-pw-{id})" />
  </g>
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  /* Cada dibujo tiene un gesto propio, corto y con pausa, para que el power up se sienta vivo sin marear. */
  .art {
    transform-box: fill-box;
    transform-origin: center;
  }
  .alive [data-id='estocada'] {
    animation: thrust 2.8s ease-in-out infinite;
  }
  .alive [data-id='escudo'] {
    animation: breathe 2s ease-in-out infinite;
  }
  .alive [data-id='ojo'] {
    animation: blink 3.4s ease-in-out infinite;
  }
  .alive [data-id='cerrojo'] {
    animation: rattle 2.6s ease-in-out infinite;
  }
  [data-id='servicio'] {
    transform-origin: 50% 0%;
  }
  .alive [data-id='servicio'] {
    animation: rattle 2.4s ease-in-out infinite;
  }
  .alive [data-id='niebla'] {
    animation: sway 2.6s ease-in-out infinite alternate;
  }
  .alive [data-id='espejismo'] {
    animation: waver 2.6s ease-in-out infinite;
  }
  .alive [data-id='barajar'] {
    animation: swap 3s ease-in-out infinite;
  }
  @keyframes thrust {
    0%,
    62%,
    100% {
      transform: none;
    }
    72% {
      transform: translate(-2px, -2px);
    }
    80% {
      transform: translate(3px, 3px);
    }
  }
  @keyframes breathe {
    50% {
      transform: scale(1.1);
    }
  }
  @keyframes blink {
    0%,
    86%,
    100% {
      transform: none;
    }
    92% {
      transform: scaleY(0.12);
    }
  }
  @keyframes rattle {
    0%,
    66%,
    100% {
      transform: none;
    }
    73%,
    87% {
      transform: rotate(-10deg);
    }
    80%,
    94% {
      transform: rotate(10deg);
    }
  }
  @keyframes sway {
    from {
      transform: translateX(-2px);
    }
    to {
      transform: translateX(2px);
    }
  }
  @keyframes waver {
    0%,
    100% {
      transform: none;
      opacity: 1;
    }
    35% {
      transform: skewX(8deg) translateX(1px);
      opacity: 0.65;
    }
    70% {
      transform: skewX(-8deg) translateX(-1px);
      opacity: 0.9;
    }
  }
  @keyframes swap {
    0%,
    45% {
      transform: none;
    }
    70%,
    100% {
      transform: rotate(180deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .alive .art {
      animation: none;
    }
  }
</style>
