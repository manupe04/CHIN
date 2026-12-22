<!--
  Seg: the segmented control, one choice out of a few (`.seg` / `.seg__opt` in src/styles/pixel.css).
  The selected option is gold AND carries a check mark, so the state is not colour only.
  It is a radio group: Tab reaches the selected option, the arrow keys move the choice.

  Props
    options     the choices, in order: `{ value, label }`. `label` is what is shown.
    value       the selected value.
    onchange    called with the new value when the person picks another option.
    label       accessible name of the group, or
    labelledby  id of the element that names it (a <legend class="field__label"> or a `.field__label`).
    full        true = fills the width and shares it between the options (`.seg--full`).
    class       extra classes for the group.
-->
<script lang="ts" generics="T extends string | number | boolean">
  let {
    options,
    value,
    onchange,
    label = undefined,
    labelledby = undefined,
    full = false,
    class: cls = '',
  }: {
    options: readonly { value: T; label: string }[];
    value: T;
    onchange: (value: T) => void;
    label?: string;
    labelledby?: string;
    full?: boolean;
    class?: string;
  } = $props();

  let group: HTMLDivElement;

  /** Arrow keys choose the neighbour and move the focus with it, like native radios. */
  function onkeydown(e: KeyboardEvent) {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const at = options.findIndex((o) => o.value === value);
    const next = (at + step + options.length) % options.length;
    onchange(options[next].value);
    group.querySelectorAll<HTMLButtonElement>('.seg__opt')[next]?.focus();
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div bind:this={group} class="seg {cls}" class:seg--full={full} role="radiogroup" aria-label={label} aria-labelledby={labelledby} {onkeydown}>
  {#each options as option (option.value)}
    <button
      type="button"
      class="seg__opt"
      role="radio"
      aria-checked={option.value === value}
      tabindex={option.value === value ? 0 : -1}
      onclick={() => option.value !== value && onchange(option.value)}
    >
      {option.label}
    </button>
  {/each}
</div>
