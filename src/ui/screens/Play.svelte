<!--
  Play host: the table of the Partida in a fluid shell, and while a lesson runs the Tutor, over it and under it.
  Table.svelte and Tutor.svelte stay in src/ui/. Which lesson is running is App.svelte's state.

  Props
    lesson, lessons   index of the lesson being taught, and how many the chapter has.
    onnext            the lesson is done: go to the next one (or end the chapter).
    onquit            leave the Partida or the tutorial.
-->
<script lang="ts">
  import { session } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Table from '../Table.svelte';
  import Tutor from '../Tutor.svelte';
  import Shell from '../scene/Shell.svelte';

  let {
    lesson,
    lessons,
    onnext,
    onquit,
  }: {
    /** Index of the lesson being taught, and how many the chapter has. */
    lesson: number;
    lessons: number;
    onnext: () => void;
    onquit: () => void;
  } = $props();

  const teaching = $derived(!!session.tutor);
  /** In a lesson the table's own top strip is hidden, so it only keeps a margin there. */
  const reserve = $derived(teaching ? 8 : 0);
</script>

<div class="play">
  <Shell label={teaching ? i18n.t.tutorial : i18n.t.title}>
    <div class="play__stage">
      <Table {onquit} {reserve} />
      {#if session.tutor}
        <Tutor index={lesson} total={lessons} {onnext} onexit={onquit} />
      {/if}
    </div>
  </Shell>
</div>

<style>
  /* The table takes the whole shell: no column, no margins. It keeps clear of the safe areas itself. */
  .play :global(.shell__column) {
    max-width: none;
    height: 100%;
    gap: 0;
    padding: 0;
  }
  .play__stage {
    position: relative;
    flex: 1 1 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
</style>
