<!--
  Play host: the table of the Partida in a fluid shell, and the Tutor over it while a lesson is running.
  Table.svelte and Tutor.svelte stay in src/ui/. Which lesson is running is App.svelte's state.

  Props
    lesson, lessons   index of the lesson being taught, and how many the chapter has.
    onnext            the lesson is done: go to the next one (or end the chapter).
    onquit            leave the Partida or the tutorial.
-->
<script lang="ts">
  import { tick } from 'svelte';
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

  let stage = $state<HTMLElement>();
  /** Room the Mozo's box takes on top of the table. It only grows within a lesson, so the cards do not jump. */
  let reserve = $state(0);
  const teaching = $derived(!!session.tutor);

  $effect(() => {
    void lesson;
    reserve = 0;
    if (!teaching || !stage) return;
    let watch: ResizeObserver | undefined;
    let gone = false;
    let tallest = 0;
    void tick().then(() => {
      const coach = stage?.querySelector<HTMLElement>('.coach');
      if (gone || !coach) return;
      watch = new ResizeObserver(() => {
        tallest = Math.max(tallest, coach.offsetHeight + 16);
        reserve = tallest;
      });
      watch.observe(coach);
    });
    return () => {
      gone = true;
      watch?.disconnect();
    };
  });
</script>

<div class="play">
  <Shell label={teaching ? i18n.t.tutorial : i18n.t.title}>
    <div class="play__stage" bind:this={stage}>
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
  /* The Mozo's box was drawn for the fixed canvas: hold it inside any width until the tutorial is redone. */
  .play__stage :global(.coach) {
    top: calc(env(safe-area-inset-top, 0px) + 6px);
    left: 50%;
    translate: -50% 0;
    width: min(26rem, 100% - 16px);
  }
  @media (orientation: landscape) {
    .play__stage :global(.coach) {
      width: min(704px, 100% - 16px);
    }
  }
  /* On a short screen the Mozo speaks in smaller type, so the cards under him stay readable. */
  @media (max-height: 720px) {
    .play__stage :global(.coach) {
      row-gap: var(--s-4);
      padding-block: var(--s-6);
    }
    .play__stage :global(.coach__say) {
      font-size: var(--fs-small);
      line-height: 1.15;
    }
  }
</style>
