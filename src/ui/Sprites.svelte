<script lang="ts">
  import { ALL_POWERS } from '../engine/types';
  import { ICONS } from './icons';
  import { SPRITES } from './pixel/sprites';
  import { toLayers } from './pixel/render';

  /** Degradés verticales de dos tonos: brillo arriba, sombra abajo. Los usan los power ups. */
  const TINTS: [string, string, string][] = [
    ['gold', '#fff6d6', '#c9983f'],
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

<!-- Dibujos compartidos: se definen una vez y se reutilizan con <use>. -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <!-- Cartas en pixel art: cada dibujo es un grupo con un trazado por color, que se ubica con <use x y>. -->
    {#each SPRITES as sprite (sprite.id)}
      <g id={sprite.id}>
        {#each toLayers(sprite.grid, sprite.palette) as layer}
          <path fill={layer.fill} d={layer.d} />
        {/each}
      </g>
    {/each}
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
  </defs>
</svg>
