<!--
  Tutorial welcome and end (old look, not migrated yet): the Mozo offers the tutorial, and closes it.
  The lessons themselves are played on the table (Play.svelte). Which lesson is running, and whether the
  tutorial has ended, is App.svelte's state and comes in as props.
-->
<script lang="ts">
  import { app } from '../../game/session.svelte';
  import { BASICS, tutorialText, type LessonId } from '../../game/tutorial';
  import { i18n } from '../../lib/i18n.svelte';
  import Avatar from '../Avatar.svelte';
  import Btn from '../Btn.svelte';
  import { MOZO } from '../mozo';
  import LegacyShell from './LegacyShell.svelte';

  let {
    ended,
    powersDone,
    onlearn,
    onplay,
    onhome,
    onskip,
  }: {
    /** true once a chapter was finished: the screen is the closing one. */
    ended: boolean;
    /** true once the power ups chapter was done, so it is not offered again. */
    powersDone: boolean;
    onlearn: (lessons: LessonId[]) => void;
    onplay: () => void;
    onhome: () => void;
    onskip: () => void;
  } = $props();

  const t = $derived(i18n.t);
  const tx = $derived(tutorialText(i18n.lang));
</script>

<LegacyShell name="tutorial">
  <div class="panel menu welcome">
    <span class="concierge"><Avatar recipe={MOZO} /></span>
    <h1 class="display creamtext">{ended ? t.tutDone : app.settings.tutorialSeen ? t.tutorial : t.tutOffer}</h1>
    <p class="say">{ended ? tx.outro : tx.intro}</p>
    {#if ended}
      <Btn onclick={onplay}>{t.tutPlay}</Btn>
      {#if !powersDone}
        <Btn onclick={() => onlearn(['power'])}>{t.tutPowers}</Btn>
      {/if}
      <Btn onclick={onhome}>{t.tutHome}</Btn>
    {:else}
      <Btn onclick={() => onlearn(BASICS)}>{t.tutStart}</Btn>
      <Btn onclick={onskip}>{app.settings.tutorialSeen ? t.back : t.tutLater}</Btn>
    {/if}
  </div>
</LegacyShell>

<style>
  h1,
  p {
    margin: 0;
    font-weight: 400;
  }
  .menu {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--u) * 2);
    padding: calc(var(--u) * 5) calc(var(--u) * 9);
  }
  .menu h1 {
    font-size: calc(var(--u) * 4);
    margin-bottom: calc(var(--u) * 2);
  }
  .welcome {
    width: calc(var(--u) * 64);
    padding: calc(var(--u) * 4) calc(var(--u) * 6);
  }
  .welcome h1 {
    margin-bottom: 0;
    text-align: center;
  }
  .concierge {
    width: calc(var(--u) * 15);
  }
  .say {
    margin: 0 0 calc(var(--u) * 1.5);
    font-size: calc(var(--u) * 2.1 * var(--ts));
    line-height: 1.45;
    text-align: center;
  }
  @media (orientation: portrait) {
    .menu {
      padding: calc(var(--u) * 6) calc(var(--u) * 8);
      gap: calc(var(--u) * 3);
    }
    .menu h1 {
      font-size: calc(var(--u) * 6);
    }
    .welcome {
      width: calc(var(--u) * 78);
    }
    .concierge {
      width: calc(var(--u) * 24);
    }
    .say {
      font-size: calc(var(--u) * 3.4 * var(--ts));
    }
  }
</style>
