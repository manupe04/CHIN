<!--
  BackButton: the one way back (S5). Always "Volver" / "Back", always the same size, top-left of the screen.
  Do not place it yourself: pass `onback` to Shell.svelte, which renders it.

  Props
    onclick  go back.
-->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Icon from './Icon.svelte';

  let { onclick }: { onclick: () => void } = $props();
</script>

<span class="back">
  <Btn {onclick}><Icon name="i-chevron" class="back__chevron" />{i18n.t.back}</Btn>
</span>

<style>
  .back {
    display: flex;
  }
  .back :global(.btn) {
    min-width: 7.5rem;
    padding-inline: var(--s-16) var(--s-24);
  }
  /* the only chevron glyph points right */
  .back :global(.back__chevron) {
    transform: scaleX(-1);
  }
</style>
