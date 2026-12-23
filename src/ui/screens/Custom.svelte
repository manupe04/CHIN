<!--
  Customization: the name and the portrait of the person playing (src/ui/Customize.svelte) on the plain background.
  Everything fits a phone without scrolling; the title gives up its line on short phones.

  Props
    onback  go back to Options.
-->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Customize from '../Customize.svelte';
  import Shell from '../scene/Shell.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
</script>

<Shell label={t.customize} {onback} width="wide">
  <h1 class="custom__title">{t.customize}</h1>
  <Customize />
</Shell>

<style>
  .custom__title {
    margin: 0;
    text-align: center;
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--c-text-strong);
  }
  @media (max-height: 759px) {
    .custom__title {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }
</style>
