<script lang="ts">
  import { POWER_KINDS } from '../engine/types';
  import { KIND_BADGES, RECOVER_MARK } from './icons';
  import { SPRITES } from './pixel/sprites';
  import { toLayers } from './pixel/render';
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
    <!-- Corner badge of each power up kind. -->
    {#each POWER_KINDS as kind}
      <symbol id="pk-{kind}" viewBox="0 0 14 14">
        {#each KIND_BADGES[kind] as layer}
          <path fill={layer.fill} d={layer.d} />
        {/each}
      </symbol>
    {/each}
    <symbol id="p-recover" viewBox="0 0 14 14">
      {#each RECOVER_MARK as layer}
        <path fill={layer.fill} d={layer.d} />
      {/each}
    </symbol>
  </defs>
</svg>
