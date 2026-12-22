<!--
  Scene: the bodegón in perspective, on the fixed canvas (see Frame.svelte for the fit rule).
  Two art layers and your content on top:
    room   wall, back bar, lamp, stools; hangs from the top of the frame (--sr ap tall)
    table  floor, table top in perspective, front edge; sits on the bottom
  Content goes in as children, placed in art pixels with `.at` (--x, --y) or `.at--c` (centred).

  Props
    stage     false (default) = menus: tall room, short table (Home). true = gameplay: short room, deep table,
              and the --hud-y / --mid-y / --near-y lines the `.stage__*` classes use.
    label     accessible name of the screen, optional.
    children  the content.

  Table lines, in ap from the top of the frame. Menus: far edge 412, front edge 800 (landscape 228 / 424).
  Stage: far edge 288 (landscape 164).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Frame from './Frame.svelte';

  let { stage = false, label = undefined, children }: { stage?: boolean; label?: string; children: Snippet } = $props();
</script>

<Frame variant={stage ? 'stage' : 'room'} {label}>
  <div class="scene__room" class:stage aria-hidden="true"></div>
  <div class="scene__table" class:stage aria-hidden="true"></div>
  {@render children()}
</Frame>

<style>
  .scene__room,
  .scene__table {
    position: absolute;
    left: 0;
    width: 100%;
    z-index: 0;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    image-rendering: pixelated;
    pointer-events: none;
  }
  .scene__room {
    top: 0;
    height: calc(var(--px) * var(--sr));
    background-image: url('../../assets/pixel/scenery/scene-phone-room.png');
  }
  .scene__table {
    bottom: 0;
    height: calc(var(--px) * (var(--sh) - var(--sr)));
    background-image: url('../../assets/pixel/scenery/scene-phone-table.png');
  }
  .scene__room.stage {
    background-image: url('../../assets/pixel/scenery/scene-stage-phone-room.png');
  }
  .scene__table.stage {
    background-image: url('../../assets/pixel/scenery/scene-stage-phone-table.png');
  }
  @media (orientation: landscape) {
    .scene__room {
      background-image: url('../../assets/pixel/scenery/scene-wide-room.png');
    }
    .scene__table {
      background-image: url('../../assets/pixel/scenery/scene-wide-table.png');
    }
    .scene__room.stage {
      background-image: url('../../assets/pixel/scenery/scene-stage-wide-room.png');
    }
    .scene__table.stage {
      background-image: url('../../assets/pixel/scenery/scene-stage-wide-table.png');
    }
  }
</style>
