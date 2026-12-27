/**
 * The power up art as the game plays it. Pixelorama is the source: `npm run powerups` writes one strip per file
 * (frames side by side, 1x) and `art.json`, which says how big a frame is, how long each one is held and which
 * frames a tag takes. Nothing about a drawing is written down here or in the components, so a new export is all it
 * takes to change the game.
 */
import art from '../assets/pixel/powerups/art.json';

const FILES = import.meta.glob<string>('../assets/pixel/powerups/*.png', { eager: true, query: '?url', import: 'default' });

interface Entry {
  w: number;
  h: number;
  ms: number[];
  tags: Record<string, number[] | undefined>;
}
const ART = art as Record<string, Entry | undefined>;

export interface Strip {
  src: string;
  /** Size of one frame, in art pixels. */
  w: number;
  h: number;
  frames: number;
  tags: Entry['tags'];
}

/** A tag of a strip: its frames, both ends included, and how long each is held. */
export interface Clip {
  strip: Strip;
  first: number;
  last: number;
  ms: number[];
  total: number;
}

function entry(file: string): Entry {
  const found = ART[file];
  if (!found) throw new Error(`power up art missing: ${file}`);
  return found;
}

export function strip(file: string): Strip {
  const { w, h, ms, tags } = entry(file);
  return { src: FILES[`../assets/pixel/powerups/${file}.png`], w, h, frames: ms.length, tags };
}

export function clip(file: string, tag: string): Clip {
  const { ms: all, tags } = entry(file);
  const range = tags[tag];
  if (!range) throw new Error(`power up tag missing: ${file}: ${tag}`);
  const [first, last] = range;
  const ms = all.slice(first, last + 1);
  return { strip: strip(file), first, last, ms, total: ms.reduce((sum, one) => sum + one, 0) };
}

/** Where the strip lies for a frame to show. A percentage, so it holds at any whole scale. */
export const framePosition = ({ frames }: Pick<Strip, 'frames'>, frame: number) =>
  `${frames > 1 ? (frame / (frames - 1)) * 100 : 0}%`;

/** The strip as a CSS background, still on a frame. The element is the size of one frame, at any whole scale. */
export const stripStyle = (from: Strip, frame: number) =>
  `background-image:url("${from.src}");background-size:${from.frames * 100}% 100%;background-position-x:${framePosition(from, frame)}`;

/** Milliseconds from the start of a clip to its `index`-th frame, or to the last one if it has fewer. */
export const frameStart = ({ ms }: Clip, index: number) =>
  ms.slice(0, Math.min(index, ms.length - 1)).reduce((sum, one) => sum + one, 0);

/** Milliseconds from the start of a clip to the frame its file tags as `hit`: when it touches what it lands on. */
export function hitStart(from: Clip): number {
  const hit = from.strip.tags.hit;
  if (!hit) throw new Error('power up tag missing: hit');
  return frameStart(from, hit[0] - from.first);
}

/** The clip as held keyframes: each frame lasts what it lasts in Pixelorama. */
export function clipFrames(from: Clip): Keyframe[] {
  const held = (frame: number, offset: number): Keyframe => ({
    backgroundPositionX: framePosition(from.strip, frame),
    offset,
    easing: 'steps(1, end)',
  });
  return [...from.ms.map((_, i) => held(from.first + i, frameStart(from, i) / from.total)), held(from.last, 1)];
}

/** Plays a clip once on an element that shows its strip. */
export const playClip = (node: Element, from: Clip, options: KeyframeAnimationOptions = {}): Animation =>
  node.animate(clipFrames(from), { duration: from.total, ...options });

let loaded: HTMLImageElement[] = [];
/** Asks for every strip once, so that an effect is not over before its drawing has arrived. */
export function preloadArt() {
  if (loaded.length) return;
  loaded = Object.values(FILES).map((src) => Object.assign(new Image(), { src }));
}

/** "Reduce motion": every state is a still drawing. */
export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ready to use, already used, or just back after a Chin. */
export type PowerState = 'ready' | 'spent' | 'recovered';

/** What an icon plays when its state changes; `before` is null when it has just been put on the screen. */
export function iconMove(before: PowerState | null, now: PowerState): 'pick' | 'back' | null {
  if (before === now) return null;
  if (now === 'recovered') return 'back';
  return before !== null && now === 'spent' ? 'pick' : null;
}

/** Side of the frame as it is drawn, and the edge that is cut from it. */
const FRAME = 44;
const FRAME_EDGE = 6;

export interface Slice {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Where it is copied from in the drawing of the frame. */
  sx: number;
  sy: number;
}

/**
 * The frame as a nine-slice for a `side` from 44 to 76: corners in their place, edges and middle tiled at 1:1.
 * Corner, edge and corner are cut in one piece where they already touch in the drawing: that is one piece for the
 * small frame and four for the others, and no seam where there need not be one.
 */
export function nineSlice(side: number): Slice[] {
  const whole = FRAME - FRAME_EDGE;
  const runs =
    side === FRAME
      ? [{ at: 0, from: 0, long: FRAME }]
      : [
          { at: 0, from: 0, long: whole },
          { at: whole, from: FRAME - (side - whole), long: side - whole },
        ];
  return runs.flatMap((down) =>
    runs.map((across) => ({ x: across.at, y: down.at, w: across.long, h: down.long, sx: across.from, sy: down.from })),
  );
}

/** Tells when the button around `node` is clicked, by pointer or by key, or becomes the chosen one. */
export function onPress(node: Element, press: () => void): () => void {
  const button = node.closest('button');
  if (!button) return () => {};
  const watch = new MutationObserver(() => button.getAttribute('aria-pressed') === 'true' && press());
  watch.observe(button, { attributeFilter: ['aria-pressed'] });
  button.addEventListener('click', press);
  return () => {
    watch.disconnect();
    button.removeEventListener('click', press);
  };
}
