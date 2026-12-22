<!--
  Field: a labelled text input with its hint and its error (`.field__label`, `.input`, `.note`, `.err` in
  src/styles/pixel.css). An error replaces the hint, marks the input `aria-invalid` and is announced; its text must
  start with a word that says what is wrong ("Falta el nombre. ...").

  Props
    label        the label above the input.
    value        the text (bindable: `bind:value`).
    hint         help line under the input, optional (a `.note`: full text colour, readable on wood).
    error        error message, optional. When set, the input is invalid.
    placeholder  optional.
    maxlength    optional.
    onchange     called when the person leaves the field after changing it (where the name is saved).
    oninput      called on every keystroke, optional.
    class        extra classes for the wrapper.
-->
<script lang="ts">
  import Icon from './Icon.svelte';

  let {
    label,
    value = $bindable(''),
    hint = undefined,
    error = undefined,
    placeholder = undefined,
    maxlength = undefined,
    onchange = undefined,
    oninput = undefined,
    class: cls = '',
  }: {
    label: string;
    value?: string;
    hint?: string;
    error?: string;
    placeholder?: string;
    maxlength?: number;
    onchange?: () => void;
    oninput?: () => void;
    class?: string;
  } = $props();

  const id = $props.id();
</script>

<div class="field {cls}">
  <label class="field__label" for="{id}-input">{label}</label>
  <input
    id="{id}-input"
    class="input"
    type="text"
    autocomplete="off"
    spellcheck="false"
    {placeholder}
    {maxlength}
    aria-invalid={error ? 'true' : undefined}
    aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
    bind:value
    {onchange}
    {oninput}
  />
  {#if error}
    <p class="err" id="{id}-error" role="alert"><Icon name="i-error" /><span>{error}</span></p>
  {:else if hint}
    <p class="note" id="{id}-hint">{hint}</p>
  {/if}
</div>
