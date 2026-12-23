<!--
  Tabs: a horizontal section bar (WAI-ARIA tabs, automatic activation). One row that scrolls sideways when the
  tabs do not fit, and wraps on a wide screen. Tab reaches the selected tab; arrows, Home and End move and select.
  The panel is the caller's: give it `id="{id}-panel"`, role="tabpanel" and `aria-labelledby="{id}-tab-{value}"`.

  Props
    id        prefix of the ids of the tabs and the panel.
    tabs      the sections, in order: `{ value, label }`.
    value     the selected value.
    onchange  called with the new value.
    label     accessible name of the tab list.
-->
<script lang="ts" generics="T extends string">
  import { sfx } from '../../lib/sound';
  import { nextTab } from '../screens/learning/tabs';

  let {
    id,
    tabs,
    value,
    onchange,
    label,
  }: {
    id: string;
    tabs: readonly { value: T; label: string }[];
    value: T;
    onchange: (value: T) => void;
    label: string;
  } = $props();

  let strip: HTMLDivElement;
  let width = $state(0);
  /** Whether there are tabs out of sight on each side. */
  let before = $state(false);
  let after = $state(false);

  function measure() {
    before = strip.scrollLeft > 1;
    after = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
  }

  /* Keep the selected tab in view, scrolling only the strip, and leave a bit of its neighbours showing. */
  $effect(() => {
    void width;
    void tabs;
    const tab = strip.querySelector<HTMLElement>(`#${id}-tab-${value}`);
    if (tab) {
      const peek = 32;
      const left = tab.offsetLeft - peek;
      const right = tab.offsetLeft + tab.offsetWidth + peek - strip.clientWidth;
      if (strip.scrollLeft > left) strip.scrollLeft = left;
      else if (strip.scrollLeft < right) strip.scrollLeft = right;
    }
    measure();
  });

  function select(next: T) {
    if (next === value) return;
    sfx('click');
    onchange(next);
  }

  function onkeydown(e: KeyboardEvent) {
    const next = nextTab(e.key, tabs.findIndex((tab) => tab.value === value), tabs.length);
    if (next === null) return;
    e.preventDefault();
    select(tabs[next].value);
    strip.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus({ preventScroll: true });
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
  bind:this={strip}
  bind:clientWidth={width}
  class="tabs"
  class:tabs--before={before}
  class:tabs--after={after}
  role="tablist"
  aria-label={label}
  onscroll={measure}
  {onkeydown}
>
  {#each tabs as tab (tab.value)}
    <button
      type="button"
      class="tabs__tab"
      id="{id}-tab-{tab.value}"
      role="tab"
      aria-selected={tab.value === value}
      aria-controls="{id}-panel"
      tabindex={tab.value === value ? 0 : -1}
      onclick={() => select(tab.value)}
    >
      {tab.label}
    </button>
  {/each}
</div>

<style>
  .tabs {
    position: relative;
    flex: none;
    display: flex;
    gap: var(--s-8);
    padding: var(--s-4) var(--s-2) var(--s-6);
    overflow-x: auto;
    scrollbar-width: none;
  }
  /* A fade on the side that hides more tabs. */
  .tabs--before {
    mask-image: linear-gradient(90deg, transparent, black var(--s-32));
  }
  .tabs--after {
    mask-image: linear-gradient(270deg, transparent, black var(--s-32));
  }
  .tabs--before.tabs--after {
    mask-image: linear-gradient(90deg, transparent, black var(--s-32), black calc(100% - var(--s-32)), transparent);
  }
  .tabs__tab {
    flex: none;
    box-sizing: border-box;
    min-height: var(--h-ctl);
    padding: 0 var(--s-16);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    white-space: nowrap;
    cursor: pointer;
    border: 0;
    color: var(--chalk);
    background: var(--slate-800);
    --ol-c: var(--c-line);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--slate-700),
      0 calc(var(--px) * 3) 0 0 var(--c-shadow);
  }
  /* Selected: red like the head of the house menu, with a gold bar under it, so it is not colour only. */
  .tabs__tab[aria-selected='true'] {
    color: var(--bone-100);
    background: var(--red-700);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--red-500),
      inset 0 calc(var(--px) * -4) 0 0 var(--gold-500),
      0 calc(var(--px) * 3) 0 0 var(--c-shadow);
  }
  @media (hover: hover) {
    .tabs__tab:hover:not([aria-selected='true']) {
      background: var(--wood-800);
    }
  }
  .tabs__tab:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * -4);
  }
  @media (min-width: 768px) and (min-height: 561px) {
    .tabs {
      flex-wrap: wrap;
      justify-content: center;
    }
    .tabs__tab {
      padding-inline: var(--s-12);
    }
  }
</style>
