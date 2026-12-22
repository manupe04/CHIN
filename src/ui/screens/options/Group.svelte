<!--
  Group: one setting inside a panel (the mockups' `.set`): a label, optionally the current value in gold on the
  right, the control, and optionally a hint under it. Groups that follow each other are separated by a wood rule.

  Props
    label     the name of the setting.
    id        id of the label element, to point `aria-labelledby` of the control at it.
    value     current value shown on the right of the label ("70 %", "Tono 3"), optional.
    hint      help line under the control, optional.
    hintId    id of the hint, to point `aria-describedby` at it, optional.
    live      true = announce `hint` when it changes (a confirmation). Default false.
    children  the control.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    label,
    id,
    value = undefined,
    hint = undefined,
    hintId = undefined,
    live = false,
    children,
  }: { label: string; id: string; value?: string; hint?: string; hintId?: string; live?: boolean; children: Snippet } = $props();
</script>

<div class="set">
  <div class="set__head">
    <span class="set__label" {id}>{label}</span>
    {#if value}<span class="set__val">{value}</span>{/if}
  </div>
  {@render children()}
  {#if hint}<p class="set__hint" id={hintId} role={live ? 'status' : undefined}>{hint}</p>{/if}
</div>

<style>
  .set {
    position: relative;
    min-width: 0;
    margin: 0;
    padding-block: var(--s-12);
    /* the rule between two groups: one dark and one light art pixel */
    background: linear-gradient(180deg, var(--wood-900) 0 var(--px), var(--wood-500) 0 calc(var(--px) * 2), transparent 0) 0 0 / 100%
      calc(var(--px) * 2) no-repeat;
  }
  .set:first-child {
    background: none;
    padding-top: 0;
  }
  .set:last-child {
    padding-bottom: 0;
  }
  .set__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--s-8);
    margin: 0 0 var(--s-8);
  }
  .set__label {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--c-text-strong);
  }
  .set__val {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
    text-align: end;
  }
  .set__hint {
    margin: var(--s-6) 0 0;
    max-width: 46ch;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-200);
  }
</style>
