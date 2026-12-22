<!--
  Play host (old look, not migrated yet): the table, and the Tutor over it while a lesson is running.
  Table.svelte and Tutor.svelte stay in src/ui/. Which lesson is running is App.svelte's state.
-->
<script lang="ts">
  import { session } from '../../game/session.svelte';
  import Table from '../Table.svelte';
  import Tutor from '../Tutor.svelte';
  import LegacyShell from './LegacyShell.svelte';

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
</script>

<LegacyShell name="table" frame={false}>
  <Table {onquit} />
  {#if session.tutor}
    <Tutor index={lesson} total={lessons} {onnext} onexit={onquit} />
  {/if}
</LegacyShell>
