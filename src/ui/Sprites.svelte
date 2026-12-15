<script lang="ts">
  import { ALL_POWERS } from '../engine/types';
  import { ICONS } from './icons';

  /** Degradés verticales de dos tonos: brillo arriba, sombra abajo. */
  const TINTS: [string, string, string][] = [
    ['gold', '#fff6d6', '#c9983f'],
    ['steel', '#f2fbff', '#6f9db5'],
    ['copa-a', '#ff9aa6', '#a8324e'],
    ['copa-b', '#9be0b4', '#2f7d57'],
    ['copa-c', '#a5d8f0', '#2f6f8f'],
    ['basto-a', '#a6e3b3', '#2c6b3f'],
    ['basto-b', '#f0a8c4', '#7a2f4a'],
    ['pw-estocada', '#f2fbff', '#6f9db5'],
    ['pw-escudo', '#ffc2c8', '#c7505c'],
    ['pw-ojo', '#fff6d6', '#d0a24a'],
    ['pw-cerrojo', '#d2f5dc', '#4c9a66'],
    ['pw-servicio', '#fff6d6', '#d0a24a'],
    ['pw-niebla', '#ffffff', '#8fb0cf'],
    ['pw-espejismo', '#f1d6f5', '#9a6bb5'],
    ['pw-barajar', '#d0f5ee', '#3f9a8c'],
  ];
</script>

<!-- Dibujos compartidos por todas las cartas: se definen una vez y se reutilizan con <use>. -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <!-- Palos: una silueta por palo, pintada con su metal o su esmalte. Copas y bastos tienen variantes de color. -->
    <symbol id="s-oro" viewBox="0 0 512 512">
      <path d={ICONS.oro} fill="url(#g-gold)" />
    </symbol>
    {#each ['a', 'b', 'c'] as k}
      <symbol id="s-copa-{k}" viewBox="0 0 512 512">
        <path d={ICONS.copa} fill="url(#g-copa-{k})" />
      </symbol>
    {/each}
    <symbol id="s-espada" viewBox="0 0 512 512">
      <path d={ICONS.espada} fill="url(#g-steel)" />
    </symbol>
    {#each ['a', 'b'] as k}
      <symbol id="s-basto-{k}" viewBox="0 0 512 512">
        <path d={ICONS.basto} fill="url(#g-basto-{k})" />
      </symbol>
    {/each}
    <symbol id="s-comodin" viewBox="0 0 512 512">
      <path d={ICONS.comodin} fill="url(#g-gold)" />
    </symbol>
    <symbol id="s-corona" viewBox="0 96 512 256">
      <path d={ICONS.corona} fill="url(#g-gold)" />
    </symbol>
    <!-- Power ups: la silueta sola; el medallón lo arma PowerIcon. -->
    {#each ALL_POWERS as id}
      <symbol id="p-{id}" viewBox="0 0 512 512">
        <path d={ICONS[id]} />
      </symbol>
    {/each}
    <symbol id="p-medal" viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="23.2" fill="url(#g-medal)" />
      <circle cx="24" cy="24" r="22.4" fill="none" stroke="url(#g-gold)" stroke-width="1.5" />
      <circle cx="24" cy="24" r="20.4" fill="none" stroke="#aa9762" stroke-width="1.3" stroke-dasharray="0.5 4.84" opacity="0.9" />
      <circle cx="24" cy="24" r="18.6" fill="none" stroke="#6c5a40" stroke-width="0.5" />
    </symbol>
    <symbol id="s-frame" viewBox="0 0 180 250">
      <rect x="1" y="1" width="178" height="248" rx="11" fill="#26241d" />
      <rect x="1" y="1" width="178" height="248" rx="11" fill="url(#g-card)" />
      <rect x="8" y="8" width="164" height="234" rx="5" fill="none" stroke="#b9966e" stroke-width="2.6" />
      <path d="M18 18H66L74 26H106L114 18H162V232H114L106 224H74L66 232H18Z" fill="none" stroke="#4f4737" stroke-width="2" />
    </symbol>
    <symbol id="s-back" viewBox="0 0 180 250">
      <g fill="none" stroke="#4f4737" stroke-width="2">
        <path d="M90 34L150 125L90 216L30 125Z" />
        <path d="M90 62L132 125L90 188L48 125Z" />
        <path d="M18 18L48 62M162 18L132 62M18 232L48 188M162 232L132 188" />
      </g>
      <circle cx="90" cy="125" r="34" fill="#26241d" stroke="#b9966e" stroke-width="2.6" />
      <circle cx="90" cy="125" r="28" fill="none" stroke="#4f4737" stroke-width="1.6" />
    </symbol>
    {#each TINTS as [id, top, bottom]}
      <linearGradient id="g-{id}" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0.05" stop-color={top} />
        <stop offset="1" stop-color={bottom} />
      </linearGradient>
    {/each}
    <radialGradient id="g-medal" cx="0.5" cy="0.32" r="0.8">
      <stop offset="0" stop-color="#4a4638" />
      <stop offset="0.75" stop-color="#211f19" />
    </radialGradient>
    <linearGradient id="g-num" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.1" stop-color="#fff6d6" />
      <stop offset="0.6" stop-color="#f3d88c" />
      <stop offset="1" stop-color="#d0a24a" />
    </linearGradient>
    <radialGradient id="g-card" cx="0.5" cy="0.42" r="0.75">
      <stop offset="0" stop-color="#3a372c" />
      <stop offset="1" stop-color="#211f19" />
    </radialGradient>
  </defs>
</svg>
