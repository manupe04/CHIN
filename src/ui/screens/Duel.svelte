<!--
  Duel: before a Partida of La Vuelta. Who it is against and what they say, the rules of the Región (they are not
  chosen here) and the power ups that were dealt, which can be changed. The Partida is already prepared in the session.

  Props
    rival     the Rival of the Partida.
    region    the Región it is played in.
    round     the round of the Torneo; 0 is the Final.
    onstart   start the Partida.
    onback    back to La Vuelta.
-->
<script lang="ts">
  import type { RivalProfile } from '../../bot/rivals';
  import { app, session } from '../../game/session.svelte';
  import { vuelta } from '../../game/vuelta.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import type { RegionId } from '../../torneo/regions';
  import Btn from '../Btn.svelte';
  import PowerIcon from '../PowerIcon.svelte';
  import Portrait from '../atoms/Portrait.svelte';
  import Say from '../atoms/Say.svelte';
  import Stars from '../atoms/Stars.svelte';
  import Loadout from './match/Loadout.svelte';
  import Shell from '../scene/Shell.svelte';

  let {
    rival,
    region,
    round,
    onstart,
    onback,
  }: { rival: RivalProfile; region: RegionId; round: number; onstart: () => void; onback: () => void } = $props();

  const t = $derived(i18n.t.vuelta);
  const copy = $derived(i18n.t.match);
  const text = $derived(i18n.rival(rival.id));
  const play = $derived(vuelta.play(region));
  const title = $derived(round ? t.round(round, play.table.length) : t.finalVs(text.short));
  const dealt = $derived(session.view?.options.powerUps ? session.view.players[0].powers : []);
  const o = $derived(play.options);
</script>

<Shell label={title} {title} tone={round ? undefined : 'gold'} width="wide" {onback}>
  <div class="du">
    <div class="du__who">
      <Portrait recipe={rival.avatar} size="hero" class="du__face" />
      <p class="du__name">{rival.name}</p>
      <p class="du__nick">“{rival.nick}”</p>
      <span class="du__stars"><Stars value={rival.stars} label="{copy.levelWord} {copy.outOf(rival.stars.toLocaleString(i18n.lang), 5)}" /></span>
    </div>

    <div class="du__side">
      <Say who={text.short} tail class="du__say"><p>{text.intro(app.name)}</p></Say>
      <p class="du__blurb">{text.blurb}</p>
      <p class="du__rules">{t.regions[region]}: {t.rules(o.decks ?? 1, o.powerUps, o.refill === 'auto')}.</p>
      {#if dealt.length}
        <div class="du__powers">
          <h2>{copy.yourPowers}</h2>
          <ul>
            {#each dealt as pw, i (i)}<li><PowerIcon id={pw.id} size="sm" /><span>{i18n.power(pw.id).name}</span></li>{/each}
          </ul>
        </div>
      {/if}
      <div class="du__go">
        {#if dealt.length}<Loadout size="lg" />{/if}
        <Btn variant="primary" size="lg" block onclick={onstart}>{i18n.t.start}</Btn>
      </div>
    </div>
  </div>
</Shell>

<style>
  .du {
    flex: 1;
    display: grid;
    grid-template-columns: auto minmax(0, 32rem);
    justify-content: center;
    align-content: center;
    align-items: center;
    gap: var(--s-48);
  }
  .du p {
    margin: 0;
    text-wrap: pretty;
  }
  .du__who {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .du__who :global(.du__face) {
    --av: 192;
    margin-bottom: var(--s-12);
  }
  .du__name {
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--c-text-strong);
  }
  .du__nick {
    color: var(--gold-100);
  }
  .du__stars {
    --px: 2px;
    margin-top: var(--s-8);
  }
  .du__side {
    display: flex;
    flex-direction: column;
    gap: var(--s-16);
    min-width: 0;
  }
  .du__side :global(.say.du__say) {
    padding: var(--s-16) var(--s-16) var(--s-12);
  }
  .du__side :global(.du__say p) {
    font-size: var(--fs-lead);
    line-height: 1.3;
  }
  .du__go {
    display: flex;
    gap: var(--s-12);
  }
  .du__go > :global(.btn--block) {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
  }
  .du__rules {
    font-size: var(--fs-small);
    line-height: var(--lh-small);
  }
  .du__powers h2 {
    margin: 0 0 var(--s-8);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .du__powers ul {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--s-12);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .du__powers li {
    display: flex;
    align-items: center;
    gap: var(--s-8);
    font-size: var(--fs-small);
    line-height: 1.1;
  }
  .du__powers li :global(> :first-child) {
    flex: none;
  }

  /* A phone lying down. */
  @media (max-height: 560px) {
    .du {
      gap: var(--s-24);
    }
    .du__who :global(.du__face) {
      --av: 96;
      margin-bottom: var(--s-4);
    }
    .du__stars {
      --px: 1px;
      margin-top: 0;
    }
    .du__side {
      gap: var(--s-8);
    }
    .du__side :global(.du__say p) {
      font-size: var(--fs-body);
      line-height: 1.15;
    }
    .du__blurb,
    .du__powers h2 {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
  }
  @media (max-height: 339px) {
    .du__side {
      --h-ctl-lg: var(--h-ctl);
    }
  }
  @media (min-height: 340px) and (max-height: 560px) {
    .du__who :global(.du__face) {
      --av: 128;
    }
  }
</style>
