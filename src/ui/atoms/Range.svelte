<!--
  Range: the pixel slider, a native range input. A sunk track that fills with gold up to the value and a brass thumb.
  The root is the input itself, so it takes the width its parent gives it.

  Props
    value       the number (bindable: `bind:value`).
    min, max    bounds. Default 0 and 1.
    step        default 0.05.
    labelledby  id of the element that names it.
    valuetext   what a screen reader says for the value ("70 %"), optional.
    onchange    called when the person lets go (where the value is saved).
-->
<script lang="ts">
  let {
    value = $bindable(0),
    min = 0,
    max = 1,
    step = 0.05,
    labelledby,
    valuetext = undefined,
    onchange = undefined,
  }: {
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    labelledby: string;
    valuetext?: string;
    onchange?: () => void;
  } = $props();
</script>

<input
  class="range"
  type="range"
  {min}
  {max}
  {step}
  aria-labelledby={labelledby}
  aria-valuetext={valuetext}
  style:--v={(value - min) / (max - min)}
  bind:value
  {onchange}
/>

<style>
  .range {
    -webkit-appearance: none;
    appearance: none;
    display: block;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    height: var(--h-ctl);
    margin: 0;
    padding: 0;
    background: transparent;
    cursor: pointer;
  }
  .range::-webkit-slider-runnable-track {
    height: calc(var(--px) * 16);
    background:
      linear-gradient(90deg, var(--gold-500) 0 calc(var(--px) * 6 + (100% - var(--px) * 12) * var(--v)), transparent 0),
      var(--ink-0);
    box-shadow:
      var(--pix-outline),
      inset 0 calc(var(--px) * 3) 0 0 var(--c-shadow);
    --ol-c: var(--c-frame-hi);
  }
  .range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: calc(var(--px) * 12);
    height: calc(var(--px) * 32);
    margin-top: calc(var(--px) * -8);
    border: 0;
    border-radius: 0;
    background: var(--c-frame-hi);
    box-shadow:
      0 0 0 var(--px) var(--ink-0),
      inset 0 var(--px) 0 0 var(--brass-100),
      inset var(--px) 0 0 0 var(--brass-100),
      inset 0 calc(var(--px) * -3) 0 0 var(--c-frame),
      0 calc(var(--px) * 3) 0 0 var(--c-shadow);
  }
  .range::-moz-range-track {
    height: calc(var(--px) * 16);
    background: var(--ink-0);
    box-shadow: 0 0 0 var(--px) var(--c-frame-hi);
  }
  .range::-moz-range-progress {
    height: calc(var(--px) * 16);
    background: var(--gold-500);
  }
  .range::-moz-range-thumb {
    box-sizing: border-box;
    width: calc(var(--px) * 12);
    height: calc(var(--px) * 32);
    border: var(--px) solid var(--ink-0);
    border-radius: 0;
    background: var(--c-frame-hi);
  }
  .range:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 3);
  }
</style>
