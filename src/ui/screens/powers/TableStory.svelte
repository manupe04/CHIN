<!--
  TableStory: "Lo que ves en la mesa", the three frames of what a power up does on the table.
  PARKED on the owner's request (odd/tasks/pixel-art-polish.md, S11): kept as a future feature and mounted nowhere.
  Its strings are in ./copy.ts and its art in assets/pixel/powerups/*-story.svg.

  Props
    id   the power up.
-->
<script lang="ts">
  import type { PowerId } from '../../../engine/types';
  import { i18n } from '../../../lib/i18n.svelte';
  import { story, STORY_COPY } from './copy';

  let { id }: { id: PowerId } = $props();

  const copy = $derived(STORY_COPY[i18n.lang]);
</script>

<div class="story panel panel--chalk">
  <h3 class="panel__title">{copy.title}</h3>
  <p class="t-body story__key">{copy.key}</p>
  <ol class="story__steps">
    {#each copy.steps[id] as step, i (i)}
      <li>
        <span class="shot" style:--i={i} aria-hidden="true"><img class="px-img" src={story(id)} alt="" /></span>
        <p class="t-body"><b class="story__n">{i + 1}.</b> {step}</p>
      </li>
    {/each}
  </ol>
</div>

<style>
  .story .story__key {
    margin: 0 0 var(--s-12);
    color: var(--chalk-dim);
  }
  .story__steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--s-12);
  }
  .story__steps li {
    display: grid;
    grid-template-columns: calc(var(--px) * 128) minmax(0, 1fr);
    gap: var(--s-12);
    align-items: start;
  }
  .story__n {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  /* One 64 x 48 frame of the storyboard strip (three frames, 4 art pixels apart), drawn at 2:1: the strip is
     400 x 96 and the window slides 136 per frame. */
  .shot {
    display: block;
    overflow: hidden;
    width: calc(var(--px) * 128);
    height: calc(var(--px) * 96);
    box-shadow: 0 0 0 var(--px) var(--ink-0);
  }
  .shot img {
    width: calc(var(--px) * 400);
    max-width: none;
    height: calc(var(--px) * 96);
    margin-left: calc(var(--px) * -136 * var(--i));
  }
</style>
