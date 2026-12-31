<!--
  StatusIcon: a power up that is acting on the table, small and off the cards. Its icon stands in a ring that empties
  as its time runs out, with the seconds under it; one with no clock, the Escudo del Mozo, keeps the whole ring and
  says it is on. The ring comes from Pixelorama (sources/powerups/status.pxo, powerStrip.ts). It is 44 art pixels a
  side, `--px` CSS pixels each.

  Props
    id      the power up.
    left    share of its time still to go, from 1 to 0; null when it has no clock.
    label   what is written under it.
    name    what it says to a screen reader.
-->
<script lang="ts">
  import { POWER_KIND, type PowerId } from '../../engine/types';
  import { clip, stripStyle } from '../powerStrip';
  import { ringFrame } from './powerFx';

  let { id, left = null, label, name }: { id: PowerId; left?: number | null; label: string; name: string } = $props();

  const icon = $derived(clip(id, 'ready'));
  const ring = $derived(clip('status', POWER_KIND[id]));
</script>

<div class="st" role="img" aria-label={name} data-id={id}>
  <span class="ring" style={stripStyle(ring.strip, ringFrame(ring, left))}><span class="icon" style={stripStyle(icon.strip, icon.first)}></span></span>
  <span class="word">{label}</span>
</div>

<style>
  .st {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: calc(var(--px) * 44);
  }
  .ring,
  .icon {
    display: block;
    flex: none;
    background-repeat: no-repeat;
    image-rendering: pixelated;
  }
  .ring {
    box-sizing: border-box;
    width: calc(var(--px) * 44);
    height: calc(var(--px) * 44);
    padding: calc(var(--px) * 6);
    filter: drop-shadow(calc(var(--px) * 2) calc(var(--px) * 2) 0 var(--c-shadow));
  }
  .icon {
    width: 100%;
    height: 100%;
  }
  .word {
    margin-top: var(--s-4);
    font: 400 var(--fs-small) / 1.1 var(--font-text);
    color: var(--bone-100);
    white-space: nowrap;
    text-shadow:
      1px 0 0 var(--ink-0),
      -1px 0 0 var(--ink-0),
      0 1px 0 var(--ink-0),
      0 -1px 0 var(--ink-0);
  }
  @media (min-width: 900px) and (min-height: 640px) {
    .word {
      font-size: var(--fs-lead);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .st {
      animation: st-in 160ms steps(3, end);
    }
    @keyframes st-in {
      from {
        opacity: 0;
        translate: 0 calc(var(--px) * 9);
      }
    }
  }
</style>
