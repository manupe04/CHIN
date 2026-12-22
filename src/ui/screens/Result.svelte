<!-- Result (old look, not migrated yet): who won and the numbers of the Partida. -->
<script lang="ts">
  import type { RivalProfile } from '../../bot/bot';
  import { app, session } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Avatar from '../Avatar.svelte';
  import Btn from '../Btn.svelte';
  import LegacyShell from './LegacyShell.svelte';

  let { rival, onhome, onrematch }: { rival: RivalProfile; onhome: () => void; onrematch: () => void } = $props();

  const t = $derived(i18n.t);
  const clock = (ms: number) => {
    const s = Math.round(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
</script>

<LegacyShell name="result">
  {#if session.result}
    {@const r = session.result}
    <h1 class="title huge display" class:silver={r.won} class:lost={!r.won}>{r.won ? t.victory : t.defeat}</h1>
    <div class="panel stats">
      <p class="versus">
        <span class="vface"><Avatar recipe={app.settings.avatar} photo={app.photo} /></span>
        <span class="display creamtext">{app.name}</span>
        {t.vs}
        <span class="display creamtext">{rival.name}</span>
        <span class="vface"><Avatar recipe={rival.avatar} /></span>
      </p>
      <dl>
        <dt>{t.time}</dt>
        <dd class="display">{clock(r.ms)}</dd>
        <dt>{t.cardsPlayed}</dt>
        <dd class="display">{r.cards}</dd>
        <dt>{t.chins}</dt>
        <dd class="display">{r.chinOk}</dd>
        {#if session.view?.options.powerUps}
          <dt>{t.powersUsed}</dt>
          <dd class="display">{r.powers}</dd>
        {/if}
      </dl>
    </div>
    <div class="row">
      <Btn onclick={onhome}>{t.home}</Btn>
      <Btn onclick={onrematch}>{t.rematch}</Btn>
    </div>
  {/if}
</LegacyShell>

<style>
  h1,
  p {
    margin: 0;
    font-weight: 400;
  }
  .title {
    font-size: calc(var(--u) * 7);
    text-transform: none;
    text-align: center;
  }
  .title.huge {
    font-size: calc(var(--u) * 11);
  }
  .title.lost {
    color: #c9667a;
  }
  .row {
    display: flex;
    gap: calc(var(--u) * 4);
  }
  .versus {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(var(--u) * 1.4);
    margin: 0;
    text-align: center;
    font-size: calc(var(--u) * 2.4 * var(--ts));
  }
  .vface {
    width: calc(var(--u) * 5.5);
    flex: none;
  }
  .versus .display {
    font-size: calc(var(--u) * 2.8 * var(--ts));
  }
  .stats {
    width: calc(var(--u) * min(70, var(--sw) - 12));
    padding: calc(var(--u) * 4) calc(var(--u) * 6);
  }
  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: calc(var(--u) * 1.4) calc(var(--u) * 4);
    margin: calc(var(--u) * 3) 0 0;
    font-size: calc(var(--u) * 2.6 * var(--ts));
  }
  dd {
    margin: 0;
    color: var(--gold);
    text-align: right;
  }

  @media (orientation: portrait) {
    .title {
      font-size: calc(var(--u) * 9);
    }
    .title.huge {
      font-size: calc(var(--u) * 12);
    }
    .row {
      flex-direction: column-reverse;
      gap: calc(var(--u) * 2.5);
    }
    .versus,
    .versus .display {
      font-size: calc(var(--u) * 3.6);
    }
    dl {
      font-size: calc(var(--u) * 3.8);
    }
  }
</style>
