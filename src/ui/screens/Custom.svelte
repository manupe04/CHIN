<!--
  Customization: the name and the portrait of the person playing (src/ui/Customize.svelte) on the plain background.
  The title is on the row of the back button, and everything under it fits a phone lying down without scrolling.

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

<Shell label={t.customize} title={t.customize} {onback} width="wide">
  <Customize />
</Shell>
