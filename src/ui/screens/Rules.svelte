<!--
  Rules (design/pixel/rules.html): the rules printed on a paper sheet, like the house menu, with an index to jump
  to each rule and a worked example in real cards under the rules that need one.

  The mockup is a page that scrolls under a sticky bar. Here the canvas is fixed (LongScene): the bar with the way
  back stays on top, and the whole page of the mockup (bottles, sign, index, sheet) scrolls inside the scene's
  body, which is the only scroller. The body is painted as the wall the sheet hangs on.

  The text is the dictionary's `rulesBody` (a list of [heading, lines]); LAYOUT below only says how the mockup
  groups those lines under sub-headings and which example follows each group.

  Props
    onback   leave the rules (bar button and the button at the end of the sheet).
-->
<script lang="ts">
  import lamp from '../../assets/pixel/scenery/lamp.svg';
  import type { PowerKind } from '../../engine/types';
  import { i18n } from '../../lib/i18n.svelte';
  import Btn from '../Btn.svelte';
  import { KIND_BADGES } from '../icons';
  import LongScene from '../scene/LongScene.svelte';
  import RulesExample from './learning/RulesExample.svelte';
  import { ARROWS, MISSING, type ExampleId, type SubId } from './learning/missing';

  let { onback }: { onback: () => void } = $props();

  const t = $derived(i18n.t);
  /** Copy the mockup shows and the dictionary does not have yet (see the T7 report). */
  const x = $derived(MISSING[i18n.lang].rules);

  /** The two tones of the sign: the first word in bone, the rest in gold. */
  const title = $derived(x.heading.split(' '));

  /** The bottles on the plank over the sign, left to right; the lamp hangs between the fourth and the fifth. */
  const bottleUrls = import.meta.glob('../../assets/pixel/scenery/bottles/*.svg', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>;
  const bottle = (name: string) => bottleUrls[`../../assets/pixel/scenery/bottles/${name}.svg`];
  const BOTTLES: { name: string; w: number }[] = [
    { name: 'birra-mufa', w: 20 },
    { name: 'cerveza-chamuyo', w: 20 },
    { name: 'damajuana-vino-de-la-casa', w: 34 },
    { name: 'fernet-bronca', w: 20 },
    { name: 'malbec-don-fulano', w: 20 },
    { name: 'sifon-chispa', w: 28 },
    { name: 'vermut-palermo', w: 20 },
    { name: 'jarra-pinguino', w: 28 },
  ];
  const LAMP_AFTER = 4;

  /** A run of lines of one rule: an optional sub-heading, how many lines it takes, an optional example after them. */
  interface Group {
    sub?: SubId;
    take: number;
    example?: ExampleId;
  }
  /**
   * How the mockup lays out each rule of `rulesBody`, by position. A rule without an entry (or lines beyond the
   * ones counted here) is printed as a plain list, so a change in the dictionary never loses text.
   */
  const LAYOUT: Group[][] = [
    [{ take: 1 }],
    [{ take: 4 }],
    [
      { sub: 'play', take: 2, example: 'play' },
      { sub: 'wheel', take: 1, example: 'wheel' },
      { sub: 'refill', take: 1 },
      { sub: 'stack', take: 1, example: 'stack' },
      { sub: 'stall', take: 1, example: 'stall' },
    ],
    [{ take: 3, example: 'joker' }],
    [
      { sub: 'chin', take: 2, example: 'chin' },
      { sub: 'wrong', take: 1, example: 'wrong' },
    ],
    [{ take: 3 }],
  ];
  /** The rule that ends with the legend of power up kinds. */
  const KINDS_RULE = 5;
  const KINDS: PowerKind[] = ['ataque', 'defensa', 'ventaja'];

  const rules = $derived(
    t.rulesBody.map(([head, lines], i) => {
      const groups: { sub?: SubId; lines: string[]; example?: ExampleId }[] = [];
      let at = 0;
      for (const g of LAYOUT[i] ?? []) {
        groups.push({ sub: g.sub, lines: lines.slice(at, at + g.take), example: g.example });
        at += g.take;
      }
      if (at < lines.length) groups.push({ lines: lines.slice(at) });
      return { head, groups: groups.filter((g) => g.lines.length > 0) };
    }),
  );

  /** A line cut around the phrase the sheet highlights: [before, phrase, after], or the line alone. */
  function marked(line: string): [string, string, string] {
    for (const key of x.keys) {
      const at = line.indexOf(key);
      if (at >= 0) return [line.slice(0, at), key, line.slice(at + key.length)];
    }
    return [line, '', ''];
  }

  /** The element that scrolls `el` (the scene's body). */
  function scrollerOf(el: HTMLElement): HTMLElement | null {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const flow = getComputedStyle(p).overflowY;
      if (flow === 'auto' || flow === 'scroll') return p;
    }
    return null;
  }

  /**
   * Index link: bring a rule to the top of the body. The body is scrolled by hand (never scrollIntoView, which
   * may also move the fixed scene), in the body's own pixels: the frame can be drawn scaled.
   */
  function jump(event: MouseEvent, i: number) {
    event.preventDefault();
    const heading = document.getElementById(`rules-h-${i}`);
    const body = heading && scrollerOf(heading);
    if (!heading || !body) return;
    const box = body.getBoundingClientRect();
    const scale = box.height / body.offsetHeight || 1;
    const gap = parseFloat(getComputedStyle(body).paddingLeft) || 0;
    const top = body.scrollTop + (heading.getBoundingClientRect().top - box.top) / scale - gap;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    body.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
    heading.focus({ preventScroll: true });
  }
</script>

{#snippet backArrow()}
  <svg class="px-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path fill="currentColor" d={ARROWS.back} />
  </svg>
{/snippet}

<LongScene room={64} roomWide={52} top={66} topWide={54} label={t.rules} bodyLabel={x.sheetSub}>
  {#snippet wall()}
    <div class="rules__bar at">
      <Btn onclick={onback}>{@render backArrow()}{t.back}</Btn>
      <p class="rules__bartitle">{t.rules}</p>
    </div>
  {/snippet}

  <div class="rules">
    <header class="rules__head">
      <div class="rules__backbar" aria-hidden="true">
        {#each BOTTLES as b, i (b.name)}
          {#if i === LAMP_AFTER}
            <span class="rules__lamp"><img src={lamp} alt="" style:--bw={44} /></span>
          {/if}
          <img src={bottle(b.name)} alt="" style:--bw={b.w} />
        {/each}
      </div>
      <h1 class="sign sign--xl rules__sign" aria-label={x.heading}>
        {#each title as word, i (i)}{#if i > 0}{' '}{/if}<span aria-hidden="true">{word}</span>{/each}
      </h1>
      <hr class="filete" />
      <p class="rules__plaque panel panel--chalk">{x.plaque}</p>
    </header>

    <div class="rules__layout">
      <div class="rules__rail">
        <nav class="rules__index panel panel--chalk" aria-labelledby="rules-idx">
          <h2 class="panel__title" id="rules-idx">{x.goTo}</h2>
          <ol>
            {#each rules as rule, i (i)}
              <li><a href="#rules-h-{i}" onclick={(e) => jump(e, i)}><b>{i + 1}</b>{rule.head}</a></li>
            {/each}
          </ol>
        </nav>
        <aside class="rules__recap panel panel--chalk" aria-labelledby="rules-recap">
          <h2 class="panel__title" id="rules-recap">{x.recapTitle}</h2>
          <ul>
            {#each x.recap as line (line)}<li>{line}</li>{/each}
          </ul>
        </aside>
      </div>

      <article class="rules__sheet" aria-labelledby="rules-sheet">
        <header class="rules__sheethead">
          <p class="rules__sheettitle" id="rules-sheet">{t.title}</p>
          <p class="rules__sheetsub">{x.sheetSub}</p>
        </header>
        <div class="rules__sheetbody">
          {#each rules as rule, i (i)}
            <section class="rules__rule" aria-labelledby="rules-h-{i}">
              <h2 class="rules__h" id="rules-h-{i}" tabindex="-1">
                <span class="rules__num" aria-hidden="true">{i + 1}</span>{rule.head}
              </h2>
              {#each rule.groups as group, g (g)}
                {#if group.sub}<h3 class="rules__sub">{x.subs[group.sub]}</h3>{/if}
                {#if rule.groups.length === 1 && group.lines.length === 1}
                  {@const [before, key, after] = marked(group.lines[0])}
                  <p>{before}{#if key}<span class="rules__k">{key}</span>{/if}{after}</p>
                {:else}
                  <ul>
                    {#each group.lines as line (line)}
                      {@const [before, key, after] = marked(line)}
                      <li>{before}{#if key}<span class="rules__k">{key}</span>{/if}{after}</li>
                    {/each}
                  </ul>
                {/if}
                {#if group.example}<RulesExample id={group.example} lang={i18n.lang} />{/if}
              {/each}
              {#if i === KINDS_RULE}
                <h3 class="rules__sub">{x.subs.kinds}</h3>
                <ul class="rules__legend" aria-label={x.subs.kinds}>
                  {#each KINDS as kind (kind)}
                    <li>
                      <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                        {#each KIND_BADGES[kind] as layer, n (n)}<path fill={layer.fill} d={layer.d} />{/each}
                      </svg>
                      {t.kinds[kind]}: {t.kindHelp[kind]}.
                    </li>
                  {/each}
                </ul>
              {/if}
            </section>
          {/each}

          <div class="rules__end">
            <hr class="filete" />
            <Btn variant="primary" block onclick={onback}>{@render backArrow()}{t.back}</Btn>
          </div>
        </div>
      </article>
    </div>
  </div>
</LongScene>

<style>
  /* Everything is in art pixels on the scene canvas: 390 x 844 portrait, 720 x 450 landscape. */

  /* Top bar: always one tap away from the way back. It covers the strip of room LongScene leaves on top. */
  .rules__bar {
    --x: 0;
    --y: 0;
    z-index: 3;
    box-sizing: border-box;
    width: calc(var(--px) * var(--sw));
    height: calc(var(--px) * 64);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-12);
    padding: 0 var(--s-12);
    background: var(--wall-900);
    box-shadow:
      0 var(--px) 0 0 var(--ink-0),
      0 calc(var(--px) * 2) 0 0 var(--wood-900);
  }
  .rules__bar :global(.btn) {
    margin: 0;
    padding: 0 var(--s-12);
  }
  .rules__bartitle {
    margin: 0;
    color: var(--c-text-muted);
  }

  /* The page: the wall the sheet hangs on. It fills the scene's body edge to edge (the body pads 2 / 12 / 6 ap). */
  .rules {
    flex: 1 0 auto;
    box-sizing: border-box;
    margin: calc(var(--px) * -2) calc(var(--px) * -12) calc(var(--px) * -6);
    padding: var(--s-16) var(--s-8) var(--s-24);
    background-color: var(--c-room);
    /* plaster joints: a faint 1 ap grid every 24 ap */
    background-image:
      linear-gradient(90deg, transparent calc(100% - var(--px)), var(--wall-joint) 0),
      linear-gradient(0deg, transparent calc(100% - var(--px)), var(--wall-joint) 0);
    background-size: calc(var(--px) * 24) calc(var(--px) * 24);
  }

  /* Header: bottles on a plank with the lamp in the middle, then the lettering of the home sign. */
  .rules__head {
    display: grid;
    justify-items: center;
    gap: var(--s-12);
    margin-bottom: var(--s-24);
  }
  .rules__head .filete {
    width: calc(var(--px) * 224);
  }
  .rules__backbar {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: var(--s-8);
    box-sizing: border-box;
    width: 100%;
    height: calc(var(--px) * 66);
    padding-bottom: calc(var(--px) * 8);
  }
  .rules__backbar::after {
    content: '';
    position: absolute;
    left: calc(var(--px) * -8);
    right: calc(var(--px) * -8);
    bottom: 0;
    height: calc(var(--px) * 8);
    /* the plank: four flat bands, hard stops */
    background: linear-gradient(
      180deg,
      var(--wood-300) 0 var(--s-2),
      var(--wood-500) 0 var(--s-4),
      var(--wood-700) 0 calc(var(--px) * 7),
      var(--ink-0) 0 var(--s-8)
    );
    box-shadow: 0 calc(var(--px) * 3) 0 0 rgba(26, 16, 12, 0.5);
  }
  .rules__backbar img {
    position: relative;
    z-index: 1;
    display: block;
    flex: none;
    width: calc(var(--px) * var(--bw, 20));
    height: auto;
    image-rendering: pixelated;
  }
  .rules__lamp {
    align-self: flex-start;
    position: relative;
    z-index: 1;
    margin: 0 var(--s-8);
  }
  .rules__lamp::before {
    content: '';
    position: absolute;
    left: calc(50% - var(--px));
    top: calc(var(--px) * -20);
    width: var(--s-2);
    height: calc(var(--px) * 22);
    background: var(--ink-0);
  }
  .rules__sign {
    margin: var(--s-12) 0 var(--s-8);
  }
  .rules__sign span + span {
    color: var(--gold-500);
  }
  .rules__plaque {
    margin: 0;
    padding: var(--s-6) var(--s-16);
    text-align: center;
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--chalk);
    background-image: none;
  }

  .rules__layout {
    display: grid;
    gap: var(--s-24);
    align-items: start;
  }

  /* Index: two columns of big links on a phone, a side rail in landscape. */
  .rules__index h2,
  .rules__recap h2 {
    margin: 0 0 var(--s-8);
  }
  .rules__index ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--s-6);
  }
  .rules__index a {
    display: flex;
    align-items: center;
    gap: var(--s-8);
    box-sizing: border-box;
    min-height: calc(var(--px) * 48);
    padding: 0 var(--s-8);
    text-decoration: none;
    color: var(--chalk);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    background: var(--slate-900);
    --ol-c: var(--ink-0);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--slate-700);
  }
  .rules__index a b {
    font-weight: 400;
    color: var(--gold-500);
  }
  .rules__index a:hover {
    background: var(--wood-800);
    color: var(--bone-100);
  }
  .rules__index a:focus-visible {
    outline: calc(var(--px) * 2) solid var(--c-focus);
    outline-offset: calc(var(--px) * 2);
  }
  .rules__recap {
    display: none;
  }
  .rules__recap ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--s-6);
  }
  .rules__recap li {
    position: relative;
    margin: 0;
    padding-left: var(--s-12);
    color: var(--chalk);
  }
  .rules__recap li::before {
    content: '';
    position: absolute;
    left: 0;
    top: calc(var(--px) * 9);
    width: calc(var(--px) * 6);
    height: calc(var(--px) * 6);
    background: var(--gold-500);
    box-shadow: var(--pix-outline);
  }

  /* The sheet: ink on bone paper (12:1), so a long text stays comfortable. */
  .rules__sheet {
    position: relative;
    box-sizing: border-box;
    min-width: 0;
    color: var(--ink);
    background-color: var(--bone-200);
    --ol-c: var(--c-line);
    box-shadow:
      var(--pix-outline),
      inset 0 var(--px) 0 0 var(--bone-100),
      inset var(--px) 0 0 0 var(--bone-100),
      inset 0 calc(var(--px) * -2) 0 0 var(--bone-300),
      calc(var(--px) * 4) calc(var(--px) * 4) 0 0 var(--c-shadow);
  }
  .rules__sheethead {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0 var(--s-12);
    padding: var(--s-8) var(--s-16) var(--s-6);
    background: var(--red-700);
    color: var(--bone-100);
    box-shadow:
      inset 0 calc(var(--px) * -2) 0 0 var(--red-900),
      0 calc(var(--px) * 3) 0 0 var(--gold-500),
      0 calc(var(--px) * 4) 0 0 var(--ink-0);
  }
  .rules__sheethead p {
    margin: 0;
  }
  .rules__sheettitle {
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
  }
  .rules__sheetsub {
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--gold-100);
  }
  .rules__sheetbody {
    padding: var(--s-24) var(--s-16) var(--s-16);
  }

  .rules__rule {
    margin: 0 0 var(--s-32);
  }
  .rules__h {
    display: flex;
    align-items: center;
    gap: var(--s-8);
    margin: 0 0 var(--s-8);
    font: 400 var(--fs-h1) / var(--lh-h1) var(--font-display);
    color: var(--ink);
  }
  /* The heading takes focus when the index jumps to it; the ring would cover the dotted rule, so it is inset. */
  .rules__h:focus-visible {
    outline: calc(var(--px) * 2) solid var(--red-700);
    outline-offset: calc(var(--px) * 2);
  }
  .rules__h::after {
    content: '';
    flex: 1 1 auto;
    height: var(--s-2);
    margin-top: calc(var(--px) * 8);
    /* dotted rule: 2 ap dashes every 6 ap, hard stops */
    background: repeating-linear-gradient(90deg, var(--wood-700) 0 var(--s-2), transparent 0 var(--s-6));
  }
  .rules__num {
    flex: none;
    min-width: calc(var(--px) * 24);
    padding: 0 var(--s-6);
    text-align: center;
    background: var(--ink);
    color: var(--gold-100);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    box-shadow: var(--pix-outline);
    --ol-c: var(--ink-0);
  }
  .rules__sub {
    margin: var(--s-16) 0 var(--s-4);
    font: 400 var(--fs-h2) / var(--lh-h2) var(--font-display);
    color: var(--red-700);
  }
  .rules__rule p,
  .rules__rule ul {
    margin: 0;
    max-width: 62ch;
    font: 400 var(--fs-body) / var(--lh-body) var(--font-text);
  }
  .rules__rule ul {
    list-style: none;
    padding: 0;
  }
  .rules__rule li {
    position: relative;
    padding-left: var(--s-16);
    margin: 0 0 var(--s-6);
  }
  .rules__rule li::before {
    content: '';
    position: absolute;
    left: var(--s-2);
    top: calc(var(--px) * 9);
    width: calc(var(--px) * 6);
    height: calc(var(--px) * 6);
    background: var(--red-700);
    box-shadow: var(--pix-outline);
  }
  .rules__k {
    background: var(--gold-100);
    padding: 0 var(--s-2);
    box-shadow: 0 var(--px) 0 0 var(--gold-600);
  }

  .rules__rule .rules__legend {
    margin: var(--s-4) 0 0;
    display: grid;
    gap: var(--s-8);
  }
  .rules__legend li {
    display: flex;
    align-items: center;
    gap: var(--s-8);
    padding: 0;
    margin: 0;
  }
  .rules__legend li::before {
    display: none;
  }
  .rules__legend svg {
    width: calc(var(--px) * 14);
    height: calc(var(--px) * 14);
    flex: none;
    shape-rendering: crispEdges;
  }

  .rules__end {
    display: grid;
    gap: var(--s-12);
    margin-top: var(--s-24);
    padding-top: var(--s-12);
  }
  .rules__end :global(.btn) {
    margin: 0 0 calc(var(--px) * 4);
  }
  .rules__end .filete {
    width: 100%;
  }

  @media (orientation: landscape) {
    .rules__bar {
      height: calc(var(--px) * 52);
    }
    /* The body is only 336 ap tall here, so the header is set tighter than the mockup's page: the first rule
       shows without scrolling a whole screen. */
    .rules {
      padding-top: var(--s-8);
    }
    .rules__head {
      gap: var(--s-8);
      margin-bottom: var(--s-16);
    }
    .rules__sign {
      margin: 0;
    }
    .rules__layout {
      grid-template-columns: calc(var(--px) * 150) 1fr;
      gap: var(--s-16);
    }
    /* The index stays in view while the sheet scrolls; the recap under it slides away behind it (the two
       together are taller than the body, so they cannot both stay). */
    .rules__rail {
      align-self: stretch;
      display: flex;
      flex-direction: column;
      gap: var(--s-12);
    }
    .rules__index {
      position: sticky;
      top: var(--s-8);
      z-index: 2;
      padding: var(--s-8);
    }
    .rules__index ol {
      grid-template-columns: 1fr;
    }
    .rules__index a {
      min-height: calc(var(--px) * 24);
    }
    .rules__recap {
      display: block;
      padding: var(--s-8);
    }
    .rules__sheetbody {
      padding: var(--s-24) var(--s-24) var(--s-16);
    }
    .rules__end {
      justify-items: start;
    }
  }
</style>
