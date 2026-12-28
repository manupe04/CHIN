/**
 * The sound of the game: short recordings (assets/sound, all CC0, see LICENCES.md there) and the murmur of the bar
 * under them. This file says which recording each thing uses, how loud and when; nothing is synthesised.
 *
 * Recordings are fetched and decoded when the game opens, and the murmur starts then if the browser allows it. Many
 * hold sound back until the first tap or key, anywhere on the page; no code can skip that. A recording that is not ready yet is skipped, never played late.
 */
import type { PowerId } from '../engine/types';

const found = import.meta.glob('../assets/sound/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const urlOf = (name: string): string | undefined => found[`../assets/sound/${name}.mp3`];

/** One recording in a sound. */
export interface Take {
  /** File names without extension; with several, each time plays another one than the last. */
  of: string[];
  gain: number;
  /** Seconds after the start of the sound. */
  at?: number;
  /** Speed, and with it pitch. 1 when absent. */
  rate?: number;
  /** How much the speed wanders each time, so a sound heard all the time does not repeat itself. */
  loose?: number;
}

export type Sfx = 'card' | 'rival' | 'draw' | 'reject' | 'flip' | 'power' | 'tick' | 'go' | 'win' | 'lose' | 'click';

const CARDS = ['card-1', 'card-2', 'card-3'];
const SLIDES = ['slide-1', 'slide-2', 'slide-3'];

export const SFX: Record<Sfx, Take[]> = {
  card: [{ of: CARDS, gain: 0.8, loose: 0.06 }],
  rival: [{ of: CARDS, gain: 0.4, rate: 0.88, loose: 0.06 }],
  draw: [{ of: SLIDES, gain: 0.35, loose: 0.06 }],
  flip: [{ of: ['flip'], gain: 0.7 }],
  // Knuckles on the wood: that card does not go there.
  reject: [{ of: ['knock'], gain: 0.5 }],
  tick: [{ of: ['tick'], gain: 0.55 }],
  go: [
    { of: ['flip'], gain: 0.7 },
    { of: ['bell'], gain: 0.3 },
  ],
  power: [{ of: ['cork'], gain: 0.5 }],
  win: [
    { of: ['win'], gain: 0.5 },
    { of: ['applause'], gain: 0.55, at: 0.35 },
  ],
  lose: [{ of: ['lose'], gain: 0.4 }],
  click: [{ of: ['click'], gain: 0.45, loose: 0.04 }],
};

/** What each power up sounds like, over the cork that announces it. */
export const POWER_SFX: Record<PowerId, Take[]> = {
  estocada: [{ of: ['sword'], gain: 0.6, at: 0.08 }],
  escudo: [{ of: ['tray'], gain: 0.4, at: 0.08 }],
  ojo: [{ of: ['chimes-1'], gain: 0.7, at: 0.08 }],
  cerrojo: [{ of: ['lock'], gain: 0.7, at: 0.08 }],
  servicio: [{ of: ['double-bell'], gain: 0.6, at: 0.06 }],
  niebla: [{ of: ['whoosh'], gain: 0.7, at: 0.05, rate: 0.6 }],
  espejismo: [{ of: ['chimes-2'], gain: 0.7, at: 0.06 }],
  barajar: [{ of: ['shuffle'], gain: 0.8, at: 0.06 }],
};

/** The glasses touch, or one breaks; then three plucked notes that go up or down, for how it leaves the person. */
export const chinTakes = (ok: boolean, good: boolean): Take[] => [
  { of: [ok ? 'clink' : 'break'], gain: 1 },
  { of: [good ? 'up' : 'down'], gain: 0.3, at: 0.12 },
];

/** A Chin is heard when the two glasses touch, this long after it is called. */
export const CHIN_CLINK_MS = 260;

/** The murmur repeats every 32 s. The file goes on a little past that, so the ends the MP3 pads are never heard. */
export const MURMUR = { file: 'murmur', from: 0.1, to: 32.1 };

let volume = 0.7;
let ambience = 0.4;
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let bed: GainNode | null = null;
const ready = new Map<string, AudioBuffer>();
const lastTake = new Map<string, string>();

/** Sets the volume of everything and, inside it, the one of the murmur; both 0 to 1. */
export function setVolume(all: number, murmur = ambience) {
  volume = all;
  ambience = murmur;
  if (!ctx || !out || !bed) return;
  out.gain.setTargetAtTime(volume, ctx.currentTime, 0.03);
  bed.gain.setTargetAtTime(ambience, ctx.currentTime, 0.2);
}

/** Another one than the last time, when there is more than one. */
export function pick(of: string[], random = Math.random): string {
  const key = of.join();
  const others = of.length > 1 ? of.filter((name) => name !== lastTake.get(key)) : of;
  const name = others[Math.floor(random() * others.length)];
  lastTake.set(key, name);
  return name;
}

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = volume;
      out.connect(ctx.destination);
      bed = ctx.createGain();
      bed.gain.value = 0;
      bed.connect(out);
    }
    if (ctx.state !== 'running' && !document.hidden) void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function play(takes: Take[], wait = 0) {
  if (volume <= 0) return;
  const ac = audio();
  if (!ac || !out) return;
  for (const { of, gain, at = 0, rate = 1, loose = 0 } of takes) {
    const buffer = ready.get(pick(of));
    if (!buffer) continue;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * loose);
    const g = ac.createGain();
    g.gain.value = gain;
    src.connect(g).connect(out);
    src.start(ac.currentTime + wait + at);
  }
}

export const sfx = (name: Sfx) => play(SFX[name]);
export const powerSfx = (id: PowerId) => play(POWER_SFX[id]);
/** `ok`: it was called right. `good`: it went well for the person. */
export const chinSfx = (ok: boolean, good: boolean) => play(chinTakes(ok, good), ok ? CHIN_CLINK_MS / 1000 : 0);

/** Loads every recording and starts the murmur as soon as the browser lets it. Called once, when the game opens. */
export function openSound() {
  if (typeof OfflineAudioContext === 'undefined') return;
  // Decoding needs no permission to sound, so it does not wait for the first tap.
  const decoder = new OfflineAudioContext(1, 1, 44100);
  const load = async (name: string) => {
    try {
      const file = await fetch(urlOf(name)!);
      ready.set(name, await decoder.decodeAudioData(await file.arrayBuffer()));
    } catch {
      // Without this recording the game goes on, only quieter.
    }
  };
  const names = Object.keys(found).map((path) => path.replace(/^.*\/|\.mp3$/g, ''));
  for (const name of names) if (name !== MURMUR.file) void load(name);
  const murmur = load(MURMUR.file);

  // The murmur is set going at once. Where the browser holds sound back until the person does something, the clock of
  // the audio stands still, so it comes in, from its first second, the moment `wake` is let through.
  const ac = audio();
  void murmur.then(() => {
    const buffer = ready.get(MURMUR.file);
    if (!ac || !bed || !buffer) return;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.loopStart = MURMUR.from;
    src.loopEnd = MURMUR.to;
    src.connect(bed);
    src.start(0, MURMUR.from);
    bed.gain.setTargetAtTime(ambience, ac.currentTime, 0.8);
  });
  // Any of these counts for the browser, on or off a button. They stay, because a call can silence a phone later too.
  const wake = () => void audio();
  for (const type of ['pointerdown', 'pointerup', 'keydown']) addEventListener(type, wake, { capture: true, passive: true });
  // A tab nobody is looking at is silent.
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  });
}
