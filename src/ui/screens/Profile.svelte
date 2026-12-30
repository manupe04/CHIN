<!--
  Profile: who a Rival is. The portrait with the name, nickname and level at one side; at the other, where they come
  from, their story, how they play, their weak point and the record against the person. It opens by tapping the Rival.

  Props
    rival         the Rival.
    onchallenge   play a Partida suelta against them. Without it there is no button (La Vuelta decides who is next).
    locked        say that they have to be beaten in La Vuelta first, where the button would be.
    onback        back to where it was opened.
-->
<script lang="ts">
  import type { RivalProfile } from '../../bot/rivals';
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import Stars from '../atoms/Stars.svelte';
  import Shell from '../scene/Shell.svelte';

  let {
    rival,
    onchallenge = undefined,
    locked = false,
    onback,
  }: { rival: RivalProfile; onchallenge?: () => void; locked?: boolean; onback: () => void } = $props();

  const t = $derived(i18n.t.profileOf);
  const copy = $derived(i18n.t.match);
  const text = $derived(i18n.rival(rival.id));
  /** What follows a label and its colon starts in lower case. */
  const after = (line: string) => line.charAt(0).toLocaleLowerCase(i18n.lang) + line.slice(1);
  const record = $derived(app.history.rivals[rival.id] ?? { w: 0, l: 0 });
</script>

<Shell label={rival.name} title={rival.name} width="wide" {onback}>
  <div class="pf">
    <div class="pf__who">
      <Portrait recipe={rival.avatar} size="hero" class="pf__face" />
      <p class="pf__nick">“{rival.nick}”</p>
      <span class="pf__stars"><Stars value={rival.stars} label="{copy.levelWord} {copy.outOf(rival.stars.toLocaleString(i18n.lang), 5)}" /></span>
      {#if onchallenge}
        <Btn variant="primary" size="lg" block label={copy.challengeWho(rival.name)} onclick={onchallenge}>{i18n.t.challenge}</Btn>
      {:else if locked}
        <p class="pf__locked">{t.locked}</p>
      {/if}
    </div>

    <div class="pf__board">
      <p class="pf__from">{text.from}</p>
      <p><strong>{t.story}</strong> {after(text.story)}</p>
      <p><strong>{t.plays}</strong> {after(text.blurb)}</p>
      <p><strong>{t.weak}</strong> {after(text.weak)}</p>
      <p><strong>{t.versus}</strong> {record.w + record.l ? t.record(record.w, record.l) : after(copy.noMatches)}</p>
    </div>
  </div>
</Shell>

<style>
  .pf {
    flex: 1;
    display: grid;
    grid-template-columns: 15rem minmax(0, 36rem);
    justify-content: center;
    align-content: center;
    align-items: center;
    gap: var(--s-48);
  }
  .pf p {
    margin: 0;
    text-wrap: pretty;
  }
  .pf__who {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .pf__who :global(.pf__face) {
    --av: 192;
    margin-bottom: var(--s-12);
  }
  .pf__nick {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-100);
  }
  .pf__stars {
    --px: 2px;
    margin-top: var(--s-8);
  }
  .pf__who :global(.btn),
  .pf .pf__locked {
    margin-top: var(--s-24);
  }

  /* The chalkboard, as in the Tabla. */
  .pf__board {
    box-sizing: border-box;
    display: grid;
    gap: var(--s-16);
    padding: var(--s-24);
    font-size: var(--fs-lead);
    line-height: 1.25;
    color: var(--chalk);
    background-color: var(--slate-800);
    border: 3px solid var(--c-frame);
    box-shadow:
      var(--pix-outline),
      4px 4px 0 0 var(--c-shadow);
  }
  .pf__from {
    color: var(--gold-100);
  }
  .pf strong {
    font-weight: 400;
    color: var(--gold-500);
  }

  /* A big screen. */
  @media (min-width: 1200px) and (min-height: 860px) {
    .pf {
      --fs-lead: 1.875rem;
      --fs-h2: 2rem;
      grid-template-columns: 18rem minmax(0, 40rem);
    }
    .pf__who :global(.pf__face) {
      --av: 256;
    }
  }
  /* A phone lying down: everything fits without scrolling. */
  @media (max-height: 560px) {
    .pf {
      grid-template-columns: 11.5rem minmax(0, 38rem);
      gap: var(--s-24);
    }
    .pf__who :global(.pf__face) {
      --av: 128;
      margin-bottom: var(--s-6);
    }
    .pf__stars {
      --px: 1px;
      margin-top: var(--s-2);
    }
    .pf__who :global(.btn),
    .pf .pf__locked {
      margin-top: var(--s-8);
    }
    .pf__locked {
      line-height: 1.15;
    }
    .pf__board {
      gap: var(--s-6);
      padding: var(--s-8) var(--s-16);
      font-size: clamp(1.125rem, 5.4dvh, 1.375rem);
      line-height: 1.15;
    }
  }
  @media (max-height: 339px) {
    .pf__who :global(.pf__face) {
      --av: 96;
    }
    .pf__board {
      gap: var(--s-4);
      padding: var(--s-6) var(--s-12);
      font-size: 1rem;
    }
  }
</style>
