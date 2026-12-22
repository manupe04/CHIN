<!-- Rules (old look, not migrated yet): the rules text, scrolling inside its frame. -->
<script lang="ts">
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import LegacyShell from './LegacyShell.svelte';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
</script>

<LegacyShell name="rules">
  <h1 class="title display silver">{t.rules}</h1>
  <div class="panel rulesbox">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="rulescroll" tabindex="0">
      {#each t.rulesBody as [head, lines]}
        <h2>{head}</h2>
        <ul>
          {#each lines as line}<li>{line}</li>{/each}
        </ul>
      {/each}
    </div>
  </div>
  <Btn onclick={onback}>{t.back}</Btn>
</LegacyShell>

<style>
  h1,
  h2 {
    margin: 0;
    font-weight: 400;
  }
  .title {
    font-size: calc(var(--u) * 7);
    text-transform: none;
    text-align: center;
  }
  /* The frame stays still and the text slides inside it, without passing behind the gold lines. */
  .rulesbox {
    width: calc(var(--u) * min(130, var(--sw) - 12));
    flex: 1;
    min-height: 0;
    display: flex;
    padding: calc(var(--u) * 1.8);
    line-height: 1.45;
    font-size: calc(var(--u) * 2.2 * var(--ts));
  }
  .rulescroll {
    --fade: calc(var(--u) * 2.5);
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: var(--fade) calc(var(--u) * 3.2);
    mask-image: linear-gradient(to bottom, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent);
    scrollbar-width: thin;
    scrollbar-color: var(--gold-dim) transparent;
  }
  .rulesbox h2 {
    color: #e9e3a8;
    font-size: 1.1em;
    margin-top: 0.7em;
  }
  .rulesbox h2:first-child {
    margin-top: 0;
  }
  .rulesbox ul {
    margin: 0.2em 0 0;
    padding-left: 1.3em;
  }
  @media (orientation: portrait) {
    .title {
      font-size: calc(var(--u) * 9);
    }
    .rulesbox {
      font-size: calc(var(--u) * 3.3);
    }
  }
</style>
