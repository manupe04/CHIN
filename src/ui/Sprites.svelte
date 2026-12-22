<script lang="ts">
  import { ALL_POWERS, POWER_KINDS } from '../engine/types';
  import { ICONS, KIND_BADGES, RECOVER_MARK, STAGE_MD } from './icons';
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
    <!-- Power ups: the 32 x 32 icon alone; PowerIcon builds the frame around it. -->
    {#each ALL_POWERS as id}
      <symbol id="p-{id}" viewBox="0 0 32 32">
        {#each ICONS[id] as layer}
          <path fill={layer.fill} d={layer.d} />
        {/each}
      </symbol>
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
    <symbol id="p-stage" viewBox="0 0 48 48">
      {#each STAGE_MD as layer}
        <path fill={layer.fill} d={layer.d} />
      {/each}
    </symbol>
  </defs>
</svg>
