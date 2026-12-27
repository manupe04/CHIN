<!--
  Tutor: the Mozo guiding a lesson over the table. At every moment there is one thing to do: the table dims around
  it (tutor/Spotlight.svelte), one frame and a big arrow mark it, and the Mozo says why in a box that stays at the bottom,
  under the table, so it covers nothing.

  It is mounted after Table.svelte in the same column and finds the pieces by the classes of that file's selector
  contract. The table does not say which card is chosen, so the Tutor listens to the same pointer and keys and
  follows the table's rule (tutor/guide.ts).

  Props
    index, total   which lesson of the chapter this is (0-based) and how many there are.
    onnext         the lesson is done and the person asks for the next one.
    onexit         leave the tutorial.
-->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { session } from '../game/session.svelte';
  import { cueFor, tutorialText } from '../game/tutorial';
  import { i18n } from '../lib/i18n.svelte';
  import Btn from './Btn.svelte';
  import Portrait from './atoms/Portrait.svelte';
  import { MOZO } from './mozo';
  import { actionFor } from './table/keys';
  import { afterDrop, isPicked, litFor, moveAt, nextSelected } from './tutor/guide';
  import Spotlight from './tutor/Spotlight.svelte';

  let { index, total, onnext, onexit }: { index: number; total: number; onnext: () => void; onexit: () => void } = $props();

  const t = $derived(i18n.t);
  const tu = $derived(session.tutor!);
  const words = $derived(tutorialText(i18n.lang).lessons[tu.lesson.id]);
  const step = $derived(tu.lesson.steps[Math.min(tu.step, tu.lesson.steps.length - 1)]);
  const line = $derived(tu.done ? words.done : words.say[step.line ?? 0]);
  const me = $derived(session.view!.players[0]);
  const cue = $derived(tu.done ? null : cueFor(step, session.view!));

  /** The chosen card of the Mano, and the press in course on one, both as the table sees them. */
  let selected = $state<number | null>(null);
  let press = $state.raw<{ slot: number; x: number; y: number; moved: boolean; at?: { x: number; y: number } } | null>(null);
  const stepKey = $derived(`${tu.lesson.id}:${tu.step}`);
  $effect(() => {
    void stepKey;
    untrack(() => {
      selected = null;
      press = null;
    });
  });

  const slotOf = (el: Element | null) => el?.closest<HTMLElement>('.myhand .slot[data-slot]')?.dataset.slot;

  function down(e: PointerEvent) {
    const slot = slotOf(e.target as Element);
    if (slot === undefined || e.button > 0 || session.paused || !me.hand[Number(slot)]) return;
    press = { slot: Number(slot), x: e.clientX, y: e.clientY, moved: false };
  }
  function move(e: PointerEvent) {
    if (!press || (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) <= 10)) return;
    press = { ...press, moved: true, at: { x: e.clientX, y: e.clientY } };
  }
  function up(e: PointerEvent) {
    if (!press) return;
    const { slot, moved } = press;
    press = null;
    if (!moved) {
      selected = nextSelected(selected, slot, me);
      return;
    }
    const onto = document.elementsFromPoint(e.clientX, e.clientY).some((el) => {
      const other = slotOf(el);
      return el.closest('.pile') || (other !== undefined && Number(other) !== slot);
    });
    selected = afterDrop(selected, onto);
  }
  function click(e: MouseEvent) {
    if ((e.target as Element).closest?.('.pile')) selected = null;
  }
  function key(e: KeyboardEvent) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || session.paused) return;
    const action = actionFor(e.key);
    if (action?.type === 'pick') selected = nextSelected(selected, action.slot, me);
    else if (action?.type === 'play') selected = null;
  }

  /** The slot of the card being dragged. */
  const dragged = $derived(press?.moved ? press.slot : null);
  const picked = $derived(isPicked(cue, selected, dragged));
  const now = $derived(moveAt(tu.lesson.steps, tu.step, picked));
  const lit = $derived(cue && !session.paused ? litFor(cue, now.part, me, session.view!.piles) : []);
  const action = $derived.by(() => {
    if (!cue) return '';
    const say = t.tutor;
    if (cue.kind === 'drag') return now.part === 'pick' ? say.pick : 'pile' in cue.to ? say.placePile : say.placeStack;
    if (cue.on === 'deck') return say.deck;
    if (cue.on === 'chin') return say.chin;
    return say.power(i18n.power(me.powers[0].id).name);
  });
  const progress = $derived(tu.done ? t.tutor.done : t.tutor.move(now.n, now.total));

  /**
   * The hint shows up when the person does something else, and goes away by itself. The timer lives outside the
   * effect on purpose: the effect runs again whenever the lesson state is replaced, and cancelling the timer there
   * left the hint of one lesson showing at the start of the next.
   */
  let hint = $state(false);
  let seenMiss = 0;
  let hintTimer = 0;
  $effect(() => {
    const miss = tu.miss;
    if (miss === seenMiss) return;
    seenMiss = miss;
    clearTimeout(hintTimer);
    hint = miss > 0;
    if (hint) hintTimer = window.setTimeout(() => (hint = false), 4200);
  });
  onDestroy(() => clearTimeout(hintTimer));

  const said = $derived(hint && !tu.done ? words.hint : line);
  /** How much of the column the box takes: the spotlight covers the rest, which is the table. */
  let boxHeight = $state(0);
</script>

<svelte:window
  onpointerdowncapture={down}
  onpointermovecapture={move}
  onpointerupcapture={up}
  onpointercancelcapture={() => (press = null)}
  onclickcapture={click}
  onkeydowncapture={key}
/>

<div class="over" style:bottom="{boxHeight}px">
  <Spotlight {lit} label={action} moved={session.view} drag={press?.moved ? press : null} />
</div>

<p class="sr-only" role="status">{progress}. {action ? `${action}. ` : ''}{said}</p>

<div class="dock" bind:offsetHeight={boxHeight}>
  <section class="coach panel panel--chalk" aria-label={t.tutorial}>
    <Portrait recipe={MOZO} size="sm" class="coach__av" />
    <div class="coach__who">
      <h2 class="coach__title">{words.title}</h2>
      <p class="coach__step">
        <span>{t.tutStep(index + 1, total)}</span>
        <span class="coach__move">{progress}</span>
      </p>
    </div>
    <div class="coach__exit"><Btn onclick={onexit} label={t.tutExit}>{t.tutor.exit}</Btn></div>
    <div class="coach__say">
      <p class="line" class:done={tu.done} class:line--hint={hint && !tu.done}>{said}</p>
      {#if tu.done}
        <div class="coach__next">
          <Btn variant="primary" block onclick={onnext}>{index + 1 < total ? t.tutNext : t.tutFinish}</Btn>
        </div>
      {/if}
    </div>
  </section>
</div>

<style>
  .over {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    pointer-events: none;
  }

  /* The box sits under the table at a fixed height, so neither it nor the cards move between steps. It is one
     strip, so the table keeps its height. */
  .dock {
    flex: none;
    display: flex;
    justify-content: center;
    padding: 8px max(8px, env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 8px)
      max(8px, env(safe-area-inset-left, 0px));
    background: var(--wall-900);
  }
  .coach {
    box-sizing: border-box;
    width: 100%;
    max-width: 62rem;
    margin: 0;
    padding: 6px 10px;
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr) auto;
    grid-template-areas: 'av who say exit';
    gap: 4px 12px;
    align-items: center;
  }
  .coach :global(.coach__av) {
    grid-area: av;
  }
  .coach__who {
    grid-area: who;
    min-width: 0;
    max-width: 14rem;
  }
  .coach__title {
    margin: 0;
    font: 400 var(--fs-h2) / 1.05 var(--font-display);
    color: var(--gold-500);
  }
  .coach__step {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    column-gap: 12px;
    font-size: var(--fs-small);
    line-height: 1.1;
    color: var(--chalk-dim);
  }
  .coach__move {
    color: var(--c-chalk);
  }
  .coach__exit {
    grid-area: exit;
  }
  .coach__exit :global(.btn) {
    margin: 0;
    padding: 0 var(--s-12);
  }
  .coach__say {
    grid-area: say;
    min-width: 0;
    height: 5rem;
    overflow-y: auto;
    display: flex;
    align-items: center;
    gap: 12px;
    padding-inline: 8px;
    font-size: var(--fs-small);
    line-height: 1.2;
  }
  .line {
    flex: 1 1 0;
    margin: 0;
    color: var(--c-chalk);
    text-wrap: pretty;
  }
  .line.done {
    color: var(--gold-100);
  }
  .line--hint {
    color: var(--red-100);
  }
  .coach__next {
    flex: none;
    display: grid;
  }
  .coach__next :global(.btn) {
    margin: 0 0 4px;
  }

  /* A phone: the strip takes no more of the table than its words need. */
  @media (max-height: 560px) {
    .dock {
      padding-top: 4px;
      padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 4px);
    }
    .coach {
      padding-block: 2px;
      column-gap: 8px;
    }
    .coach__who {
      max-width: 11rem;
    }
    .coach__say {
      height: 4rem;
      line-height: 1.1;
      padding-inline: 4px;
    }
  }
  @media (min-height: 720px) {
    .coach__say {
      font-size: var(--fs-body);
    }
  }
</style>
