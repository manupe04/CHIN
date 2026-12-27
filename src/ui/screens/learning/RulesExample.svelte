<!--
  RulesExample: one worked example of the rules: a wood tray with real
  cards standing on it and a caption. The cards are the game's own pixel deck (Card.svelte), never scaled, and the
  Comodín is the real card instead of the mockup's stand-in.

  Props
    id    which example: 'play' | 'wheel' | 'stack' | 'stall' | 'joker' | 'chin' | 'wrong'.
-->
<script lang="ts">
  import type { Card as CardT, Suit } from '../../../engine/types';
  import { i18n } from '../../../lib/i18n.svelte';
  import Card from '../../Card.svelte';
  import Icon from '../../atoms/Icon.svelte';
  import type { ExampleId } from './sections';

  let { id }: { id: ExampleId } = $props();

  const x = $derived(i18n.t.rulesScreen);

  /** Arrow glyphs the Icon atom does not carry (16 x 16, 1 art pixel per cell, text colour). */
  const ARROWS = {
    both: 'M4 4h2v1h-2zM3 5h2v1h-2zM2 6h2v1h-2zM1 7h14v2h-14zM2 9h2v1h-2zM3 10h2v1h-2zM4 11h2v1h-2zM10 4h2v1h-2zM11 5h2v1h-2zM12 6h2v1h-2zM12 9h2v1h-2zM11 10h2v1h-2zM10 11h2v1h-2z',
    right: 'M8 4h2v1h-2zM9 5h2v1h-2zM10 6h2v1h-2zM2 7h11v2h-11zM10 9h2v1h-2zM9 10h2v1h-2zM8 11h2v1h-2z',
  } as const;

  /** A card of the examples. Ids only have to differ inside this file. */
  const c = (v: number, s: Suit): CardT => ({ id: v * 10 + s.length, v, s });
  const JOKER: CardT = { id: 0, v: 0, s: 'comodin' };
</script>

{#snippet stand(card: CardT)}
  <span class="stand"><Card {card} /></span>
{/snippet}

{#snippet pile(under: CardT, top: CardT, joker = false)}
  <span class="stand rx__pile" class:rx__pile--joker={joker}>
    <span class="rx__under" aria-hidden="true"><Card card={under} /></span>
    <Card card={top} />
  </span>
{/snippet}

{#snippet arrow(name: 'both' | 'right')}
  <svg class="px-icon rx__link" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path fill="currentColor" d={ARROWS[name]} />
  </svg>
{/snippet}

{#snippet verdict(ok: boolean, word: string)}
  <span class="tag {ok ? 'tag--green' : 'tag--red'}"><Icon name={ok ? 'i-ok' : 'i-error'} />{word}</span>
{/snippet}

<figure class="rx">
  {#if id === 'play'}
    <div class="rx__row">
      <div class="rx__item">{@render stand(c(10, 'espada'))}<p class="rx__lbl">{x.pile}</p></div>
      <div class="rx__item">{@render stand(c(11, 'oro'))}{@render verdict(true, x.fits)}</div>
      <div class="rx__item">{@render stand(c(3, 'basto'))}{@render verdict(false, x.noFit)}</div>
    </div>
  {:else if id === 'wheel'}
    <div class="rx__row">
      <div class="rx__pair">
        {@render stand(c(12, 'copa'))}
        {@render arrow('both')}
        {@render stand(c(1, 'espada'))}
      </div>
    </div>
  {:else if id === 'stack'}
    <div class="rx__row">
      <div class="rx__pair">
        {@render stand(c(12, 'copa'))}
        {@render stand(c(12, 'basto'))}
        {@render arrow('right')}
        {@render pile(c(12, 'copa'), c(12, 'basto'))}
      </div>
    </div>
  {:else if id === 'stall'}
    <div class="rx__row">
      <div class="rx__item">{@render stand(c(5, 'copa'))}<p class="rx__lbl">{x.pileN(1)}</p></div>
      <div class="rx__item">{@render stand(c(7, 'oro'))}<p class="rx__lbl">{x.pileN(2)}</p></div>
    </div>
    <div class="rx__row">
      <div class="rx__item"><span class="stand"><Card back /></span><p class="rx__lbl">{x.rivalDeck}</p></div>
      <div class="rx__item"><span class="stand"><Card back /></span><p class="rx__lbl">{x.yourDeck}</p></div>
    </div>
  {:else if id === 'joker'}
    <div class="rx__row">
      <div class="rx__pair">
        {@render pile(c(7, 'oro'), JOKER, true)}
        {@render arrow('right')}
        <div class="rx__item">{@render stand(c(5, 'copa'))}{@render verdict(true, x.fits)}</div>
      </div>
    </div>
  {:else if id === 'chin'}
    <div class="rx__row">
      <div class="rx__pair">
        {@render pile(c(5, 'copa'), c(12, 'copa'))}
        {@render pile(c(7, 'oro'), c(12, 'basto'))}
      </div>
    </div>
    <div class="rx__row">{@render verdict(true, x.goodCall)}</div>
  {:else}
    <div class="rx__row rx__row--two">
      <div class="rx__item">
        <div class="rx__pair rx__pair--held">{@render stand(c(11, 'oro'))}{@render stand(c(12, 'basto'))}</div>
        {@render verdict(false, x.badCall)}
        <p class="rx__lbl">{x.noMatch}</p>
      </div>
      <div class="rx__item">
        <div class="rx__pair rx__pair--held">{@render stand(c(12, 'copa'))}{@render stand(c(12, 'basto'))}</div>
        {@render verdict(false, x.badCall)}
        <p class="rx__lbl">{x.onlyTwo}</p>
      </div>
    </div>
  {/if}
  <figcaption>{x.captions[id]}</figcaption>
</figure>

<style>
  /* Example mat: a wood tray, real cards standing on it. */
  .rx {
    box-sizing: border-box;
    margin: var(--s-12) var(--s-2) var(--s-4) 0;
    padding: var(--s-12);
    background-color: var(--wood-800);
    color: var(--bone-100);
    --ol-c: var(--c-line);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--wood-700),
      inset 0 calc(var(--px) * -2) 0 0 var(--wood-900),
      calc(var(--px) * 3) calc(var(--px) * 3) 0 0 var(--c-shadow);
  }
  .rx__row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: center;
    gap: var(--s-16) var(--s-12);
  }
  .rx__row + .rx__row {
    margin-top: var(--s-16);
  }
  .rx__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-8);
  }
  /* Two answers side by side, their words wrapping under each pair of cards. */
  .rx__row--two {
    align-items: flex-start;
  }
  .rx__row--two .rx__item {
    flex: 1 1 0;
    min-width: 0;
    text-align: center;
  }
  .rx__pair {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: flex-end;
    gap: var(--s-8);
  }
  .rx__item .tag {
    margin: 0;
  }
  .rx figcaption {
    margin: var(--s-12) 0 0;
    text-align: center;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-100);
    text-wrap: pretty;
  }
  .rx__lbl {
    margin: 0;
    font: 400 var(--fs-body) / var(--lh-h2) var(--font-text);
    color: var(--bone-100);
    text-align: center;
  }
  /* Two cards held together, the second over the first, so both calls stand side by side on a narrow sheet. */
  .rx__pair--held {
    gap: 0;
  }
  .rx__pair--held > :global(.stand + .stand) {
    margin-left: calc(var(--px) * -24);
  }
  .rx__link {
    color: var(--gold-500);
    align-self: center;
    margin-bottom: calc(var(--px) * 24);
  }
  /* A pile: the card underneath peeks out 5 ap up and to the left of the one on top. */
  .rx__pile {
    margin: var(--s-4) var(--s-4) 0 var(--s-6);
  }
  .rx__under {
    position: absolute;
    z-index: 0;
    left: calc(var(--px) * -5);
    top: calc(var(--px) * -5);
    width: var(--card-w);
    height: var(--card-h);
  }
  .rx__pile > :global(svg) {
    z-index: 1;
  }
  /* The Comodín laid across a 7: the 7 shows more, so its number can be read. */
  .rx__pile--joker {
    margin-left: var(--s-16);
  }
  .rx__pile--joker::after {
    display: none;
  }
  .rx__pile--joker .rx__under {
    left: calc(var(--px) * -14);
    top: calc(var(--px) * -8);
  }

  /* A phone: a thinner tray, so the cards keep their size and still fit across the sheet. */
  @media (max-height: 560px) {
    .rx {
      margin-top: var(--s-8);
      padding: var(--s-8) var(--s-4);
    }
    .rx__pair {
      gap: var(--s-4);
    }
  }
</style>
