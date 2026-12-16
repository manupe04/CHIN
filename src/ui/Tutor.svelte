<script lang="ts">
  import { fade } from 'svelte/transition';
  import { app, session } from '../game/session.svelte';
  import { cueFor, tutorialText, type Cue } from '../game/tutorial';
  import { i18n } from '../lib/i18n.svelte';
  import { hush, speak } from '../lib/voice';
  import Avatar from './Avatar.svelte';
  import Btn from './Btn.svelte';
  import { CONSERJE } from './conserje';

  let { index, total, onnext, onexit }: { index: number; total: number; onnext: () => void; onexit: () => void } = $props();

  const t = $derived(i18n.t);
  const tu = $derived(session.tutor!);
  const words = $derived(tutorialText(i18n.lang).lessons[tu.lesson.id]);
  const step = $derived(tu.lesson.steps[Math.min(tu.step, tu.lesson.steps.length - 1)]);
  const line = $derived(tu.done ? words.done : words.say[step.line ?? 0]);
  /** Nombre del archivo de voz de lo que se está diciendo. */
  const voiceKey = $derived(tu.done ? `${tu.lesson.id}-fin` : `${tu.lesson.id}-${(step.line ?? 0) + 1}`);

  $effect(() => {
    const key = voiceKey;
    if (app.settings.voice) return speak(i18n.lang, key, app.settings.volume);
    hush();
  });

  /** La pista aparece cuando la persona hace otra cosa, y se va sola. */
  let hint = $state(false);
  let seenMiss = 0;
  $effect(() => {
    if (tu.miss === seenMiss) return;
    seenMiss = tu.miss;
    if (!tu.miss) return;
    hint = true;
    const id = setTimeout(() => (hint = false), 4200);
    return () => clearTimeout(id);
  });

  /** Dónde está en la pantalla cada extremo de la señal. */
  let ghost = $state<{ kind: Cue['kind']; x0: number; y0: number; x1: number; y1: number } | null>(null);
  /** Marca el origen del bloque que contiene a la señal, que no siempre es la esquina de la pantalla. */
  let origin: HTMLElement;
  function locate() {
    const view = session.view;
    const o = origin.getBoundingClientRect();
    const cue = !tu.done && view ? cueFor(step, view) : null;
    if (!cue) return (ghost = null);
    const centre = (sel: string) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top };
    };
    const slot = (n: number) => centre(`.myhand .slot[data-slot="${n}"]`);
    const a = cue.kind === 'drag' ? slot(cue.from) : centre(cue.on === 'deck' ? '.mydeck' : cue.on === 'chin' ? '.chinbtn' : '.power');
    const b = cue.kind === 'drag' ? ('pile' in cue.to ? centre(`.pile[data-pile="${cue.to.pile}"]`) : slot(cue.to.slot)) : a;
    ghost = a && b ? { kind: cue.kind, x0: a.x, y0: a.y, x1: b.x, y1: b.y } : null;
  }
  $effect(() => {
    // Se vuelve a ubicar cuando cambia la mesa o el paso, después de que las cartas terminan de moverse.
    void session.view;
    void tu.step;
    void tu.done;
    ghost = null;
    const id = setTimeout(locate, 650);
    return () => clearTimeout(id);
  });
</script>

<svelte:window onresize={locate} />

<i class="origin" aria-hidden="true" bind:this={origin}></i>
{#if ghost}
  <i
    class="ghost {ghost.kind}"
    aria-hidden="true"
    style:--x0="{ghost.x0}px"
    style:--y0="{ghost.y0}px"
    style:--x1="{ghost.x1}px"
    style:--y1="{ghost.y1}px"
    in:fade={{ duration: 200 }}
  ></i>
{/if}

<aside class="tutor panel" aria-label={t.tutorial}>
  <header>
    <span class="mug"><Avatar recipe={CONSERJE} /></span>
    <span class="head">
      <small>{t.tutStep(index + 1, total)}</small>
      <strong class="display creamtext">{words.title}</strong>
    </span>
    <button
      class="voice"
      class:off={!app.settings.voice}
      aria-pressed={app.settings.voice}
      aria-label={t.tutVoice}
      title={t.tutVoice}
      onclick={() => ((app.settings.voice = !app.settings.voice), app.save())}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
        {#if app.settings.voice}
          <path class="wave" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
        {:else}
          <path class="wave" d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
        {/if}
      </svg>
    </button>
  </header>
  <!-- El texto es siempre el mismo que dice la voz: sirve de subtítulo. -->
  {#key line}
    <p class="line" class:done={tu.done} aria-live="polite" in:fade={{ duration: 180 }}>{line}</p>
  {/key}
  {#if hint && !tu.done}
    <p class="hint" role="status" transition:fade={{ duration: 150 }}>{words.hint}</p>
  {/if}
  <footer>
    <button class="skip" onclick={onexit}>{t.tutExit}</button>
    {#if tu.done}
      <Btn small onclick={onnext}>{index + 1 < total ? t.tutNext : t.tutFinish}</Btn>
    {/if}
  </footer>
</aside>

<style>
  .tutor {
    position: absolute;
    left: var(--edge);
    top: 50%;
    translate: 0 -50%;
    width: calc(var(--u) * 33);
    padding: calc(var(--u) * 2.2);
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 1.3);
    z-index: 30;
  }
  header {
    display: flex;
    align-items: center;
    gap: calc(var(--u) * 1.2);
  }
  .mug {
    width: calc(var(--u) * 7);
    flex: none;
  }
  .head {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 0.3);
  }
  .head small {
    font-size: calc(var(--u) * 1.4 * var(--ts));
    color: var(--gold);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .head strong {
    font-size: calc(var(--u) * 1.9 * var(--ts));
  }
  .voice {
    width: calc(var(--u) * 4.6);
    height: calc(var(--u) * 4.6);
    flex: none;
    border: calc(var(--u) * 0.2) solid var(--gold-dim);
    display: grid;
    place-items: center;
  }
  .voice svg {
    width: 70%;
    height: 70%;
    fill: var(--gold);
  }
  .voice .wave {
    fill: none;
    stroke: var(--gold);
    stroke-width: 1.8;
    stroke-linecap: round;
  }
  .voice.off svg {
    fill: var(--gold-dim);
  }
  .voice.off .wave {
    stroke: var(--gold-dim);
  }
  .line {
    margin: 0;
    font-size: calc(var(--u) * 1.75 * var(--ts));
    line-height: 1.4;
  }
  .line.done {
    color: var(--gold);
  }
  .hint {
    margin: 0;
    padding: calc(var(--u) * 0.9) calc(var(--u) * 1.2);
    font-size: calc(var(--u) * 1.6 * var(--ts));
    line-height: 1.35;
    color: #ffe9c4;
    background: rgba(199, 80, 92, 0.22);
    border-left: calc(var(--u) * 0.5) solid var(--red);
  }
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap-reverse;
    gap: calc(var(--u) * 0.6) calc(var(--u) * 1);
    min-height: calc(var(--u) * 4);
  }
  .skip {
    font-size: calc(var(--u) * 1.5 * var(--ts));
    color: rgba(239, 233, 214, 0.75);
    text-decoration: underline;
    text-underline-offset: 0.25em;
    white-space: nowrap;
    padding: calc(var(--u) * 1) 0;
  }

  /* La señal: un punto dorado que hace el gesto una y otra vez hasta que la persona lo repite. */
  .origin {
    position: fixed;
    left: 0;
    top: 0;
  }
  .ghost {
    position: fixed;
    left: 0;
    top: 0;
    width: calc(var(--u) * 5);
    height: calc(var(--u) * 5);
    margin: calc(var(--u) * -2.5) 0 0 calc(var(--u) * -2.5);
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 246, 214, 0.95) 0 22%, rgba(243, 216, 140, 0.55) 24% 46%, transparent 48%);
    border: calc(var(--u) * 0.3) solid var(--gold);
    box-shadow: 0 0 calc(var(--u) * 2.5) rgba(243, 216, 140, 0.9);
    pointer-events: none;
    z-index: 40;
    translate: var(--x0) var(--y0);
  }
  .ghost.drag {
    animation: drag 2.2s ease-in-out infinite;
  }
  .ghost.tap {
    animation: tap 1.3s ease-in-out infinite;
  }
  @keyframes drag {
    0% {
      translate: var(--x0) var(--y0);
      scale: 1.5;
      opacity: 0;
    }
    15% {
      translate: var(--x0) var(--y0);
      scale: 1;
      opacity: 1;
    }
    70%,
    85% {
      translate: var(--x1) var(--y1);
      scale: 1;
      opacity: 1;
    }
    100% {
      translate: var(--x1) var(--y1);
      scale: 1.5;
      opacity: 0;
    }
  }
  @keyframes tap {
    0%,
    100% {
      scale: 1.35;
      opacity: 0.55;
    }
    50% {
      scale: 0.85;
      opacity: 1;
    }
  }
  /* Con "reducir movimiento" la señal queda quieta sobre el destino. */
  @media (prefers-reduced-motion: reduce) {
    .ghost {
      animation: none !important;
      translate: var(--x1) var(--y1);
    }
  }

  @media (orientation: portrait) {
    .tutor {
      left: var(--edge);
      right: var(--edge);
      width: auto;
      /* Debajo del botón de pausa, sin taparlo. */
      top: calc(var(--edge) + var(--u) * 9.5);
      translate: none;
      padding: calc(var(--u) * 2.6);
    }
    .mug {
      width: calc(var(--u) * 10);
    }
    .head small {
      font-size: calc(var(--u) * 2.4 * var(--ts));
    }
    .head strong {
      font-size: calc(var(--u) * 3.6);
    }
    .voice {
      width: calc(var(--u) * 8);
      height: calc(var(--u) * 8);
    }
    .line {
      font-size: calc(var(--u) * 2.9 * var(--ts));
    }
    .hint {
      font-size: calc(var(--u) * 2.7 * var(--ts));
    }
    .skip {
      font-size: calc(var(--u) * 2.7 * var(--ts));
    }
    .ghost {
      width: calc(var(--u) * 9);
      height: calc(var(--u) * 9);
      margin: calc(var(--u) * -4.5) 0 0 calc(var(--u) * -4.5);
    }
  }
</style>
