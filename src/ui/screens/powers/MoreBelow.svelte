<!--
  MoreBelow: the cue that a panel scrolls. Put it last inside the content of a scroller marked `data-scroll`.
  A band with a down arrow sticks to the bottom edge while text is still hidden below; otherwise it is not there.
  It takes no height of its own. The scroller sets --more-bg (its own colour) and --more-ink.
-->
<script lang="ts">
  import Icon from '../../atoms/Icon.svelte';
  import { hasMore } from './more';

  let more = $state(false);
  /** The scroller's bottom padding: sticky stops above it, and text would show under the band. */
  let pad = $state(0);

  /** Measures again on scroll, on a new size of the panel, on new text and once the fonts are in. */
  function watch(cue: HTMLElement) {
    const box = cue.closest<HTMLElement>('[data-scroll]')!;
    const measure = () => {
      pad = parseFloat(getComputedStyle(box).paddingBottom);
      const { scrollTop, clientHeight, scrollHeight } = box;
      more = hasMore({ scrollTop, clientHeight, scrollHeight, pad });
    };
    const size = new ResizeObserver(measure);
    const text = new MutationObserver(measure);
    size.observe(box);
    text.observe(box, { childList: true, subtree: true, characterData: true });
    box.addEventListener('scroll', measure, { passive: true });
    document.fonts.ready.then(measure);
    return () => {
      size.disconnect();
      text.disconnect();
      box.removeEventListener('scroll', measure);
    };
  }
</script>

<div class="more" class:more--on={more} style:bottom="{-pad}px" aria-hidden="true" {@attach watch}><Icon name="i-chevron" /></div>

<style>
  .more {
    position: sticky;
    z-index: 2;
    flex: none;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: var(--s-32);
    margin-top: calc(var(--s-32) * -1);
    padding-bottom: var(--s-2);
    color: var(--more-ink);
    background: linear-gradient(transparent, var(--more-bg) 65%);
    visibility: hidden;
    pointer-events: none;
  }
  .more--on {
    visibility: visible;
  }
  /* the only chevron glyph points right */
  .more :global(.glyph) {
    width: var(--s-12);
    height: calc(var(--px) * 22);
    rotate: 90deg;
  }
</style>
