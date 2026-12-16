<script lang="ts">
  import type { Snippet } from 'svelte';
  import { sfx } from '../lib/sound';

  let {
    onclick,
    children,
    small = false,
    disabled = false,
  }: { onclick: () => void; children: Snippet; small?: boolean; disabled?: boolean } = $props();

  /** Achica la letra lo justo para que un texto largo, o agrandado, no se salga de la placa. */
  function fit(label: HTMLElement) {
    const btn = label.parentElement!;
    let scale = 1;
    const measure = () => {
      const room = btn.clientWidth * 0.8;
      const natural = label.offsetWidth / scale;
      if (!room || !natural) return;
      const next = Math.min(1, room / natural);
      if (Math.abs(next - scale) < 0.01) return;
      scale = next;
      btn.style.setProperty('--fit', next.toFixed(3));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(btn);
    watch.observe(label);
    return { destroy: () => watch.disconnect() };
  }
</script>

<button
  class="btn display"
  class:small
  {disabled}
  onclick={() => {
    sfx('click');
    onclick();
  }}
>
  <svg viewBox="0 0 388.148 83.5" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="btn-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#916B32" />
        <stop offset="0.55" stop-color="#705327" />
        <stop offset="1" stop-color="#2B200F" />
      </linearGradient>
      <linearGradient id="btn-line" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F3D88C" />
        <stop offset="1" stop-color="#C2AD70" />
      </linearGradient>
    </defs>
    <path
      d="M351.293 2H37.5284V13L3.11928 41.5L37.5284 70.5V81.5H351.293V71L385.119 41.5L351.293 11.5V2Z"
      fill="url(#btn-fill)"
      stroke="url(#btn-line)"
      stroke-width="3"
      vector-effect="non-scaling-stroke"
    />
    <path d="M363 7.5H25V75.5H363V7.5Z" fill="url(#btn-fill)" stroke="url(#btn-line)" stroke-width="2" vector-effect="non-scaling-stroke" />
    <path d="M21 41.5L12 34L3.5 41.5L12 49Z M384.5 41.5L376 34L367 41.5L376 49Z" fill="#2B200F" stroke="#F3D88C" stroke-width="1.5" vector-effect="non-scaling-stroke" />
  </svg>
  <span class="goldtext" use:fit>{@render children()}</span>
</button>

<style>
  .btn {
    position: relative;
    width: calc(var(--u) * 34);
    height: calc(var(--u) * 7.2);
    font-size: calc(var(--u) * 3 * var(--ts) * var(--fit, 1));
    display: grid;
    place-items: center;
    transition:
      scale 0.2s var(--spring),
      translate 0.2s var(--spring),
      filter 0.15s;
    flex: none;
  }
  .btn.small {
    width: calc(var(--u) * 26);
    height: calc(var(--u) * 5.4);
    font-size: calc(var(--u) * 1.9 * var(--ts) * var(--fit, 1));
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  span {
    position: relative;
    white-space: nowrap;
  }
  @media (hover: hover) {
    .btn:hover:not(:disabled) {
      scale: 1.06;
      translate: 0 calc(var(--u) * -0.4);
      filter: brightness(1.25);
    }
  }
  .btn:active:not(:disabled) {
    scale: 0.94;
    translate: 0 calc(var(--u) * 0.2);
    filter: brightness(0.95);
  }
  @media (orientation: portrait) {
    .btn {
      width: calc(var(--u) * 58);
      height: calc(var(--u) * 12);
      font-size: calc(var(--u) * 4.8 * var(--fit, 1));
    }
    .btn.small {
      width: calc(var(--u) * 36);
      height: calc(var(--u) * 9);
      font-size: calc(var(--u) * 3.4 * var(--fit, 1));
    }
  }
  .btn:disabled {
    opacity: 0.45;
    cursor: default;
  }
</style>
