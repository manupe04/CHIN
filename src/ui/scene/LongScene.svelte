<!--
  LongScene: the scene for screens whose content is longer than the canvas (rivals, preparation, result, rules,
  and any list or form). In the mockups those pages grow and the page scrolls (`.page--long`, `.long__top`,
  `.long__front`); here the canvas stays fixed (see Frame.svelte for the fit rule) and the content scrolls
  INSIDE the body panel, so the page itself never moves.

  Layers, top to bottom, all whole art pixels cut from the room and table art (nothing is scaled):
    room    the wall with the back bar, `room` ap tall (the full 392 / 214 by default; a smaller number crops it
            from the bottom and gives the body more height)
    edge    the far edge of the table (18 ap portrait, 12 ap landscape)
    planks  the flat plank table the body sits on
    front   the front edge of the table (60 / 52 ap), always visible at the bottom of the frame

  Props (all lengths in art pixels)
    room, roomWide   visible room height in portrait / landscape. Defaults 392 / 214 (the mockups).
    top, topWide     where the body starts, from the top of the frame. Defaults: 14 ap under the far edge in
                     portrait (424 with the full room), 8 ap under it in landscape. Give a smaller number to let the
                     body overlap the wall, as the landscape rivals mockup does.
    label            accessible name of the screen.
    bodyLabel        accessible name of the scrolling region (it is focusable, so the keyboard can scroll it).
    wall             snippet: what hangs on the wall (the sign, a plaque). Place it with `.at` / `.at--c` and --y.
    children         snippet: the body. It scrolls on its own when it is taller than its panel.
    foot             snippet, optional: actions that stay put under the body instead of scrolling with it.

  The body is a column with 12 ap gaps and 12 ap side padding, like `.page__body` in the mockups.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Frame from './Frame.svelte';

  let {
    room = 392,
    roomWide = 214,
    top = undefined,
    topWide = undefined,
    label = undefined,
    bodyLabel = undefined,
    wall = undefined,
    children,
    foot = undefined,
  }: {
    room?: number;
    roomWide?: number;
    top?: number;
    topWide?: number;
    label?: string;
    bodyLabel?: string;
    wall?: Snippet;
    children: Snippet;
    foot?: Snippet;
  } = $props();

  /** Height of the far table edge strip in each layout. */
  const EDGE = 18;
  const EDGE_WIDE = 12;
</script>

<Frame variant="bare" {label}>
  <div
    class="long"
    style:--room-p={room}
    style:--room-w={roomWide}
    style:--top-p={top ?? room + EDGE + 14}
    style:--top-w={topWide ?? roomWide + EDGE_WIDE + 8}
  >
    <div class="long__room" aria-hidden="true"></div>
    <div class="long__edge" aria-hidden="true"></div>
    <div class="long__planks" aria-hidden="true"></div>
    <div class="long__front" aria-hidden="true"></div>
    {@render wall?.()}
    <div class="long__main">
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div class="long__body" tabindex="0" role="region" aria-label={bodyLabel ?? label}>
        {@render children()}
      </div>
      {#if foot}
        <div class="long__foot">{@render foot()}</div>
      {/if}
    </div>
  </div>
</Frame>

<style>
  .long {
    --room-h: var(--room-p);
    --body-y: var(--top-p);
    --full-room: 392;
    --cut-top: 18;
    --cut-front: 60;
    --tab-h: 452;
    --room-img: url('../../assets/pixel/scenery/scene-phone-room.png');
    --tab-img: url('../../assets/pixel/scenery/scene-phone-table.png');
    position: absolute;
    inset: 0;
  }
  @media (orientation: landscape) {
    .long {
      --room-h: var(--room-w);
      --body-y: var(--top-w);
      --full-room: 214;
      --cut-top: 12;
      --cut-front: 52;
      --tab-h: 236;
      --room-img: url('../../assets/pixel/scenery/scene-wide-room.png');
      --tab-img: url('../../assets/pixel/scenery/scene-wide-table.png');
    }
  }
  .long__room,
  .long__edge,
  .long__front {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 0;
    background-repeat: no-repeat;
    image-rendering: pixelated;
    pointer-events: none;
  }
  .long__room {
    top: 0;
    height: calc(var(--px) * var(--room-h));
    background-image: var(--room-img);
    background-size: calc(var(--px) * var(--sw)) calc(var(--px) * var(--full-room));
    background-position: 0 0;
  }
  .long__edge {
    top: calc(var(--px) * var(--room-h));
    height: calc(var(--px) * var(--cut-top));
    background-image: var(--tab-img);
    background-size: calc(var(--px) * var(--sw)) calc(var(--px) * var(--tab-h));
    background-position: 0 0;
  }
  .long__planks {
    position: absolute;
    z-index: 0;
    left: 0;
    right: 0;
    top: calc(var(--px) * (var(--room-h) + var(--cut-top)));
    bottom: calc(var(--px) * var(--cut-front));
    background-color: var(--wood-700);
    /* plank seams and a faint light band: hard-stop stripes on whole art pixels */
    background-image:
      repeating-linear-gradient(90deg, transparent 0 calc(var(--px) * 61), rgba(26, 16, 12, 0.5) 0 calc(var(--px) * 62)),
      repeating-linear-gradient(0deg, transparent 0 calc(var(--px) * 95), rgba(26, 16, 12, 0.3) 0 calc(var(--px) * 96)),
      repeating-linear-gradient(90deg, rgba(255, 210, 140, 0.07) 0 calc(var(--px) * 31), transparent 0 calc(var(--px) * 62));
    box-shadow:
      0 calc(var(--px) * -1) 0 0 var(--ink-0),
      inset 0 calc(var(--px) * 2) 0 0 var(--wood-300),
      inset 0 calc(var(--px) * 6) 0 0 var(--wood-500),
      inset 0 calc(var(--px) * 7) 0 0 var(--wood-900),
      inset calc(var(--px) * 6) 0 0 0 rgba(26, 16, 12, 0.3),
      inset calc(var(--px) * -6) 0 0 0 rgba(26, 16, 12, 0.3);
  }
  .long__front {
    bottom: 0;
    height: calc(var(--px) * var(--cut-front));
    background-image: var(--tab-img);
    background-size: calc(var(--px) * var(--sw)) calc(var(--px) * var(--tab-h));
    background-position: 0 100%;
  }
  /* The body panel: everything between the start line and the front edge. Only .long__body scrolls. */
  .long__main {
    position: absolute;
    z-index: 2;
    left: 0;
    right: 0;
    top: calc(var(--px) * var(--body-y));
    bottom: calc(var(--px) * (var(--cut-front) + 8));
    display: flex;
    flex-direction: column;
    gap: var(--s-8);
  }
  .long__body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    display: flex;
    flex-direction: column;
    gap: var(--s-12);
    /* room for the 4 ap hard shadows of the panels inside */
    padding: var(--s-2) var(--s-12) var(--s-6);
    scrollbar-width: thin;
    scrollbar-color: var(--wood-500) var(--wood-900);
  }
  .long__body:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * -2);
  }
  .long__foot {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-12);
    padding: 0 var(--s-12);
  }
</style>
