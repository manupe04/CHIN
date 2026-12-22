<!-- Rivals (old look, not migrated yet): pick who to play against. -->
<script lang="ts">
  import { RIVALS, type RivalProfile } from '../../bot/bot';
  import { app } from '../../game/session.svelte';
  import { i18n } from '../../lib/i18n.svelte';
  import Avatar from '../Avatar.svelte';
  import Btn from '../Btn.svelte';
  import LegacyShell from './LegacyShell.svelte';

  let { onchallenge, onback }: { onchallenge: (rival: RivalProfile) => void; onback: () => void } = $props();

  const t = $derived(i18n.t);
  const stars = (n: number) => [0, 1, 2, 3, 4].map((i) => Math.max(0, Math.min(1, n - i)));
  const record = (id: string) => app.history.rivals[id] ?? { w: 0, l: 0 };
</script>

<LegacyShell name="rivals">
  <h1 class="title display silver">{t.rivals}</h1>
  <div class="list" class:many={RIVALS.length > 3}>
    {#each RIVALS as r}
      {@const rec = record(r.id)}
      <article class="panel rival">
        <div class="portrait"><Avatar recipe={r.avatar} /></div>
        <div class="who">
          <h2 class="display creamtext">{r.name}</h2>
          <div class="stars" aria-label="{r.stars} / 5">
            {#each stars(r.stars) as fill}
              <svg viewBox="0 0 24 24"
                ><defs><clipPath id="half"><rect width="12" height="24" /></clipPath></defs><path
                  d="M12 2l3 7 7.5.6-5.7 4.9 1.8 7.3L12 17.8 5.4 21.8l1.8-7.3L1.5 9.6 9 9z"
                  fill={fill === 1 ? '#f3d88c' : 'none'}
                  stroke="#f3d88c"
                  stroke-width="1.4"
                />{#if fill > 0 && fill < 1}<path
                    d="M12 2l3 7 7.5.6-5.7 4.9 1.8 7.3L12 17.8 5.4 21.8l1.8-7.3L1.5 9.6 9 9z"
                    fill="#f3d88c"
                    clip-path="url(#half)"
                  />{/if}</svg
              >
            {/each}
            <span class="rec">{t.record(rec.w, rec.l)}</span>
          </div>
        </div>
        <Btn small onclick={() => onchallenge(r)}>{t.challenge}</Btn>
      </article>
    {/each}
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
  .list > :global(*) {
    animation: rise 0.42s var(--spring) backwards;
  }
  .list > :global(:nth-child(2)) {
    animation-delay: 60ms;
  }
  .list > :global(:nth-child(3)) {
    animation-delay: 120ms;
  }
  @keyframes rise {
    from {
      opacity: 0;
      translate: 0 calc(var(--u) * 3);
    }
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 2);
  }
  /* With more than three rivals the list does not fit: it splits in two columns and, if it still overflows, scrolls. */
  .list.many {
    display: grid;
    grid-template-columns: 1fr 1fr;
    max-height: calc(var(--u) * 54);
    overflow-y: auto;
    padding: calc(var(--u) * 1) calc(var(--u) * 2);
    scrollbar-color: var(--gold-dim) transparent;
  }
  .list.many .rival {
    width: calc(var(--u) * 66);
    gap: calc(var(--u) * 2);
    padding: calc(var(--u) * 2) calc(var(--u) * 2.5);
  }
  .list.many .stars {
    flex-wrap: wrap;
  }
  .list.many .rec {
    flex-basis: 100%;
    margin: calc(var(--u) * 0.4) 0 0;
  }
  .rival {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 3);
    width: calc(var(--u) * min(78, var(--sw) - 12));
    padding: calc(var(--u) * 2.4) calc(var(--u) * 3.5);
  }
  .portrait {
    width: calc(var(--u) * 9);
    flex: none;
  }
  .who {
    flex: 1;
    min-width: 0;
  }
  .who h2 {
    font-size: calc(var(--u) * 3 * var(--ts));
  }
  .stars {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 0.4);
    margin-top: calc(var(--u) * 0.6);
  }
  .stars svg {
    width: calc(var(--u) * 3);
    height: calc(var(--u) * 3);
    flex: none;
  }
  .rec {
    margin-left: calc(var(--u) * 2);
    color: var(--gold);
    font-size: calc(var(--u) * 2 * var(--ts));
    white-space: nowrap;
  }

  @media (orientation: portrait) {
    .title {
      font-size: calc(var(--u) * 9);
    }
    .rival {
      flex-wrap: wrap;
      justify-content: center;
      gap: calc(var(--u) * 2.5);
    }
    .portrait {
      width: calc(var(--u) * 14);
    }
    .list.many {
      grid-template-columns: 1fr;
      max-height: calc(var(--u) * 108);
    }
    .list.many .rival {
      width: calc(var(--u) * 80);
    }
    .list.many .rec {
      flex-basis: auto;
      margin: 0 0 0 calc(var(--u) * 2);
    }
    .who {
      flex: 1 1 60%;
    }
    .who h2 {
      font-size: calc(var(--u) * 3.8);
    }
    .stars svg {
      width: calc(var(--u) * 4.4);
      height: calc(var(--u) * 4.4);
    }
    .rec {
      font-size: calc(var(--u) * 3.2 * var(--ts));
    }
  }
</style>
