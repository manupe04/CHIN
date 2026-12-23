<!--
  Power up catalogue: one power up per page on the plain background. The three kind rectangles jump to the first
  of each kind and mark the one in view; previous and next, centred at the bottom, go round the eight. The arrow
  keys do the same as those two buttons.

  Props
    onback   leave the catalogue.
-->
<script lang="ts">
  import { POWER_KIND, POWER_KINDS } from '../../engine/types';
  import { i18n } from '../../lib/i18n.svelte';
  import Icon from '../atoms/Icon.svelte';
  import Btn from '../Btn.svelte';
  import Shell from '../scene/Shell.svelte';
  import KindTag from './powers/KindTag.svelte';
  import { firstOfKind, PAGES, positionOf, step } from './powers/pager';
  import PowerDetail, { type DetailView } from './powers/PowerDetail.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);

  let id = $state(PAGES[0]);
  let view = $state<DetailView>('effect');

  /** Every page opens on what the power up does. */
  function show(next: typeof id) {
    id = next;
    view = 'effect';
  }

  function onkeydown(e: KeyboardEvent) {
    // A focused radio group takes the arrows first; with a modifier they belong to the browser.
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    show(step(id, e.key === 'ArrowLeft' ? -1 : 1));
  }
</script>

<svelte:window {onkeydown} />

<Shell label={t.powerUps} width="wide" {onback}>
  <div class="pw">
    <h1 class="pw__sign">{t.powerUps}</h1>

    <nav class="pw__kinds" aria-label={t.catalog.jump}>
      {#each POWER_KINDS as kind (kind)}
        <button type="button" aria-current={POWER_KIND[id] === kind} onclick={() => show(firstOfKind(kind))}>
          <KindTag {kind} block />
        </button>
      {/each}
    </nav>

    <PowerDetail {id} bind:view />
  </div>

  {#snippet foot()}
    <nav class="pw__pages" aria-label={t.catalog.pages}>
      <p class="pw__count" role="status">
        <span class="sr-only">{i18n.power(id).name}, </span>{t.catalog.position(positionOf(id), PAGES.length)}
      </p>
      <Btn onclick={() => show(step(id, -1))}><Icon name="i-chevron" class="pw__flip" />{t.prev}</Btn>
      <Btn onclick={() => show(step(id, 1))}>{t.next}<Icon name="i-chevron" /></Btn>
    </nav>
  {/snippet}
</Shell>

<style>
  .pw {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--s-12);
    flex: 1;
    width: 100%;
    max-width: var(--content-narrow);
    margin-inline: auto;
  }
  /* The sign only where there is height to spare; screen readers always get it. */
  .pw__sign {
    margin: 0;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    text-align: center;
    color: var(--gold-500);
    text-shadow: 0 var(--s-3) 0 var(--ink-0);
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .pw__kinds {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--s-12);
  }
  .pw__kinds button {
    display: block;
    min-width: 0;
  }
  .pw__kinds :global(.kind) {
    box-sizing: border-box;
  }
  /* The kind in view: a bone frame with an ink gap, so it shows on the gold tag too. */
  .pw__kinds button[aria-current='true'] {
    outline: var(--s-3) solid var(--bone-100);
    outline-offset: var(--s-3);
  }
  .pw__kinds button:focus-visible {
    outline: var(--s-2) solid var(--c-focus);
    outline-offset: var(--s-6);
  }

  .pw__pages {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 10rem));
    justify-content: center;
    gap: var(--s-4) var(--s-12);
    width: 100%;
  }
  .pw__count {
    grid-column: 1 / -1;
    margin: 0;
    text-align: center;
    font-variant-numeric: tabular-nums;
    color: var(--bone-100);
  }
  .pw__pages :global(.btn) {
    padding-inline: var(--s-16);
  }
  .pw__pages :global(.pw__flip) {
    transform: scaleX(-1);
  }

  @media (min-height: 700px) {
    .pw__sign {
      position: static;
      width: auto;
      height: auto;
      overflow: visible;
      clip-path: none;
      margin: 0 0 var(--s-8);
    }
  }

  @media (max-height: 700px) {
    .pw {
      gap: var(--s-8);
    }
  }

  /* A phone on its side: previous, the counter and next share one row. */
  @media (orientation: landscape) and (max-height: 560px) {
    .pw {
      max-width: none;
      gap: var(--s-6);
    }
    .pw__kinds :global(.kind) {
      height: 44px;
    }
    .pw__pages {
      grid-template-columns: 10rem 6rem 10rem;
      align-items: center;
    }
    .pw__count {
      grid-column: 2;
      grid-row: 1;
    }
    .pw__pages :global(.btn:first-of-type) {
      grid-column: 1;
      grid-row: 1;
    }
  }

  @media (min-width: 768px) and (min-height: 600px) {
    .pw {
      max-width: 56rem;
      gap: var(--s-24);
    }
    .pw__kinds {
      width: 100%;
      max-width: var(--content-narrow);
      margin-inline: auto;
    }
  }
</style>
