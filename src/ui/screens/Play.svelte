<!--
  Play host (design/pixel/table.html): the stage scene with the table on it, and the Tutor over it while a lesson
  is running. Table.svelte and Tutor.svelte stay in src/ui/. Which lesson is running is App.svelte's state.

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
  import Scene from '../scene/Scene.svelte';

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

<Scene stage label={session.tutor ? i18n.t.tutorial : i18n.t.title}>
  <Table {onquit} />
  {#if session.tutor}
    <Tutor index={lesson} total={lessons} {onnext} onexit={onquit} />
  {/if}
</Scene>
