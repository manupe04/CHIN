<!--
  Wall: what Ajustes and Personalización hang over their counter (the mockups' `.wall` + `.shelf`): the screen
  title as the wall sign and the strip of bottles of the back bar, cut from the room art in whole art pixels.
  It goes in the `wall` snippet of a LongScene whose room is as tall as the wall plus the strip:
  `room={WALL.room}` and `roomWide={WALL.roomWide}`.

  Props
    title   the screen heading, rendered as the <h1> sign.
-->
<script lang="ts" module>
  /** Room heights that go with this wall, in art pixels: wall 160 + shelf 72 in portrait, 108 + 50 in landscape. */
  export const WALL = { room: 232, roomWide: 158 };
</script>

<script lang="ts">
  import Sign from '../../atoms/Sign.svelte';

  let { title }: { title: string } = $props();
</script>

<Sign size="xl" class="at at--c optw__sign">{title}</Sign>
<div class="optw__shelf at" aria-hidden="true"></div>

<style>
  :global(.optw__sign) {
    --y: 94;
  }
  /* The shelf is rows 252-324 of the phone room art (142-192 of the wide one), drawn right under the wall. */
  .optw__shelf {
    --y: 160;
    z-index: 1;
    width: calc(var(--px) * var(--sw));
    height: calc(var(--px) * 72);
    background: url('../../../assets/pixel/scenery/scene-phone-room.png') 0 calc(var(--px) * -252) / calc(var(--px) * var(--sw))
      calc(var(--px) * 392) no-repeat;
    image-rendering: pixelated;
    pointer-events: none;
  }
  @media (orientation: landscape) {
    :global(.optw__sign) {
      --y: 46;
    }
    .optw__shelf {
      --y: 108;
      height: calc(var(--px) * 50);
      background-image: url('../../../assets/pixel/scenery/scene-wide-room.png');
      background-position: 0 calc(var(--px) * -142);
      background-size: calc(var(--px) * var(--sw)) calc(var(--px) * 214);
    }
  }
</style>
