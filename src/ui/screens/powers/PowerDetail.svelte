<!--
  PowerDetail: the sheet of one power up (design/pixel/powerups.html, `.pdetail`). Top to bottom: the two ways
  out (list and home; phone only, the wide layout keeps the list beside the sheet), the icon standing on its shelf
  with its name and kind, what it does and when to use it on a chalkboard, the three frames of what happens on
  the table, and the neighbours in the list.

  Props
    id       the power up.
    prev     the one before it in the list, or null when it is the only one.
    next     the one after it, or null.
    onpick   open another power up (the neighbours).
    onlist   back to the list.
    onhome   leave the catalogue.
-->
<script lang="ts">
  import { POWER_KIND, type PowerId } from '../../../engine/types';
  import { i18n } from '../../../lib/i18n.svelte';
  import Btn from '../../Btn.svelte';
  import PowerIcon from '../../PowerIcon.svelte';
  import { DECO, MISSING, story } from './copy';
  import Go from './Go.svelte';
  import KindTag from './KindTag.svelte';

  let {
    id,
    prev,
    next,
    onpick,
    onlist,
    onhome,
  }: {
    id: PowerId;
    prev: PowerId | null;
    next: PowerId | null;
    onpick: (id: PowerId) => void;
    onlist: () => void;
    onhome: () => void;
  } = $props();

  const t = $derived(i18n.t);
  const extra = $derived(MISSING[i18n.lang]);
  const text = $derived(i18n.power(id));
  const sheet = $derived(extra.sheets[id]);
  const kind = $derived(POWER_KIND[id]);
</script>

<article class="pdetail" aria-labelledby="pdetail-name">
  <div class="pdetail__tools">
    <Btn onclick={onlist}><Go name="go-l" class="pdetail__back" />{extra.list}</Btn>
    <Btn onclick={onhome}>{t.home}</Btn>
  </div>

  <div class="pdetail__ficha panel">
    <div class="pdetail__niche" aria-hidden="true">
      <span class="pdetail__icon"><PowerIcon {id} size="lg" /></span>
      <span class="pdetail__deco">
        {#each DECO[id] as prop (prop.src)}
          <img class="px-img" src={prop.src} alt="" style:--w={prop.w} style:--h={prop.h} />
        {/each}
      </span>
    </div>
    <!-- Focusable from code only: the screen moves the focus here when the sheet replaces the list. -->
    <h2 class="t-h1 pdetail__name" id="pdetail-name" tabindex="-1">{text.name}</h2>
    <p class="pdetail__kind"><KindTag {kind} /><span>{t.kindHelp[kind]}</span></p>
  </div>

  <div class="pdetail__facts panel panel--chalk">
    <h3 class="panel__title">{extra.what}</h3>
    <p class="t-body">{sheet.what}</p>
    <h3 class="panel__title">{extra.when}</h3>
    <p class="t-body">{sheet.when}</p>
    <dl class="pdetail__dl">
      <dt>{extra.blocks}</dt>
      <dd>{sheet.blocks}</dd>
      <dt>{extra.lasts}</dt>
      <dd>{sheet.lasts}</dd>
      {#if sheet.notCovers}
        <dt>{extra.notCovers}</dt>
        <dd>{sheet.notCovers}</dd>
      {/if}
    </dl>
  </div>

  <div class="pdetail__story panel panel--chalk">
    <h3 class="panel__title">{extra.storyTitle}</h3>
    <p class="t-body pdetail__key">{extra.storyKey}</p>
    <ol class="pdetail__steps">
      {#each sheet.steps as step, i (i)}
        <li>
          <span class="shot" style:--i={i} aria-hidden="true"><img class="px-img" src={story(id)} alt="" /></span>
          <p class="t-body"><b class="pdetail__n">{i + 1}.</b> {step}</p>
        </li>
      {/each}
    </ol>
  </div>

  {#if prev && next}
    <nav class="pdetail__pn" aria-label={extra.others}>
      <Btn onclick={() => onpick(prev)}><span>{t.prev}</span><span class="pn__n">{i18n.power(prev).name}</span></Btn>
      <Btn onclick={() => onpick(next)}><span>{t.next}</span><span class="pn__n">{i18n.power(next).name}</span></Btn>
    </nav>
  {/if}
</article>

<style>
  .pdetail {
    display: grid;
    gap: var(--s-16);
    align-content: start;
    min-width: 0;
  }
  .pdetail__tools {
    display: flex;
    justify-content: space-between;
    gap: var(--s-12);
  }
  .pdetail__tools :global(.btn) {
    margin: 0 0 var(--s-4);
    gap: var(--s-8);
  }
  .pdetail__tools :global(.pdetail__back) {
    color: var(--gold-500);
  }
  /* "Lista" carries its own chevron, where the hover arrow of Btn would land. */
  .pdetail__tools :global(.btn:first-child::before) {
    content: none;
  }
  .pdetail__ficha {
    padding: var(--s-12);
  }
  /* The niche: the icon standing on a wooden plank of the back shelf, with a bottle or a prop beside it. The
     tiles and the plank are hard-stop stripes on whole art pixels. */
  .pdetail__niche {
    position: relative;
    height: calc(var(--px) * 112);
    background-color: var(--wall-900);
    background-image:
      linear-gradient(90deg, transparent calc(100% - var(--px)), var(--wall-joint) 0),
      linear-gradient(0deg, transparent calc(100% - var(--px)), var(--wall-joint) 0);
    background-size: calc(var(--px) * 24) calc(var(--px) * 24);
    box-shadow:
      0 0 0 var(--px) var(--ink-0),
      inset 0 var(--s-4) 0 0 rgba(0, 0, 0, 0.4);
  }
  .pdetail__niche::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: calc(var(--px) * 12);
    background: linear-gradient(
      180deg,
      var(--ink-0) 0 var(--px),
      var(--wood-300) 0 calc(var(--px) * 3),
      var(--wood-500) 0 calc(var(--px) * 5),
      var(--wood-700) 0 calc(var(--px) * 10),
      var(--wood-900) 0
    );
  }
  .pdetail__icon {
    position: absolute;
    z-index: 1;
    left: var(--s-24);
    bottom: calc(var(--px) * 12);
  }
  .pdetail__deco {
    position: absolute;
    right: var(--s-16);
    bottom: calc(var(--px) * 12);
    display: flex;
    align-items: flex-end;
    gap: var(--s-8);
  }
  .pdetail__deco img {
    width: calc(var(--px) * var(--w));
    height: calc(var(--px) * var(--h));
  }
  .pdetail__name {
    margin: var(--s-12) 0 var(--s-4);
    color: var(--bone-100);
    overflow-wrap: anywhere;
  }
  .pdetail__name:focus-visible {
    outline: var(--s-2) solid var(--c-focus);
    outline-offset: var(--s-2);
  }
  .pdetail__kind {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-8);
    color: var(--bone-100);
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
  }
  .pdetail__facts .t-body {
    margin: 0 0 var(--s-12);
  }
  .pdetail__facts .panel__title:not(:first-child) {
    margin-top: var(--s-4);
  }
  .pdetail__dl {
    display: grid;
    grid-template-columns: calc(var(--px) * 88) minmax(0, 1fr);
    gap: var(--s-8) var(--s-12);
    margin: var(--s-12) 0 0;
    padding-top: var(--s-12);
    border-top: var(--s-2) solid var(--slate-700);
  }
  .pdetail__dl dt {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  .pdetail__dl dd {
    margin: 0;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
  }
  .pdetail__story .pdetail__key {
    margin: 0 0 var(--s-12);
    color: var(--chalk-dim);
  }
  .pdetail__steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--s-12);
  }
  .pdetail__steps li {
    display: grid;
    grid-template-columns: calc(var(--px) * 128) minmax(0, 1fr);
    gap: var(--s-12);
    align-items: start;
  }
  .pdetail__n {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-500);
  }
  /* One 64 x 48 frame of the storyboard strip (three frames, 4 art pixels apart), drawn at 2:1 like the large
     icon: the strip is 400 x 96 and the window slides 136 per frame. */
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
  .pdetail__pn {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--s-12);
  }
  .pdetail__pn :global(.btn) {
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 0;
    min-width: 0;
    min-height: calc(var(--px) * 56);
    padding: var(--s-6) var(--s-12);
    margin: 0 0 var(--s-4);
    text-align: left;
  }
  .pdetail__pn :global(.btn:last-child) {
    align-items: flex-end;
    text-align: right;
  }
  /* These two say where they go in words, so the hover arrow of the button would sit on the label. */
  .pdetail__pn :global(.btn::before) {
    content: none;
  }
  .pn__n {
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
    color: var(--bone-200);
  }

  /* Wide: the list stays beside the sheet, so the two ways out are not needed here. */
  @media (orientation: landscape) {
    .pdetail__tools {
      display: none;
    }
  }
</style>
