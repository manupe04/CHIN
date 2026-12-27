import { describe, expect, it, vi } from 'vitest';
import art from '../assets/pixel/powerups/art.json';
import { ALL_POWERS, POWER_KINDS } from '../engine/types';
import { clip, clipFrames, frameStart, framePosition, iconMove, hitStart, nineSlice, onPress, strip, type Clip } from './powerStrip';

/** Three uneven frames in the middle of a strip of five. */
const uneven: Clip = { strip: { src: 'x.png', w: 32, h: 32, frames: 5, tags: {} }, first: 1, last: 3, ms: [50, 100, 250], total: 400 };

describe('the strips of the power ups', () => {
  it('has an icon with its four states and an effect for every power up, and a frame for every kind', () => {
    for (const id of ALL_POWERS) {
      for (const tag of ['ready', 'pick', 'spent', 'back']) expect(clip(id, tag).total, `${id} ${tag}`).toBeGreaterThan(0);
      expect(clip(`${id}-fx`, 'use').total, id).toBeGreaterThan(0);
      expect(strip(id).src, id).toBeTruthy();
    }
    for (const kind of [...POWER_KINDS, 'spent']) expect(clip('frame', kind).first).toBeGreaterThanOrEqual(0);
    expect(clip('escudo-fx', 'block').total).toBeGreaterThan(0);
  });

  it('reads frames, tag range and times from art.json, whatever Pixelorama last exported', () => {
    const { ms, tags, w, h } = art['estocada-fx'];
    const [first, last] = tags.use;
    const use = clip('estocada-fx', 'use');
    expect(use).toMatchObject({ first, last, ms: ms.slice(first, last + 1), strip: { w, h, frames: ms.length } });
    expect(use.total).toBe(use.ms.reduce((a, b) => a + b, 0));
  });

  it('says which file or tag is missing', () => {
    expect(() => strip('nada')).toThrow('nada');
    expect(() => clip('estocada', 'nada')).toThrow('estocada: nada');
  });
});

describe('playback', () => {
  it('holds every frame for its own time and stays on the last one', () => {
    expect(clipFrames(uneven)).toEqual([
      { backgroundPositionX: '25%', offset: 0, easing: 'steps(1, end)' },
      { backgroundPositionX: '50%', offset: 0.125, easing: 'steps(1, end)' },
      { backgroundPositionX: '75%', offset: 0.375, easing: 'steps(1, end)' },
      { backgroundPositionX: '75%', offset: 1, easing: 'steps(1, end)' },
    ]);
  });

  it('places the only frame of a strip', () => {
    expect(framePosition({ ...uneven.strip, frames: 1 }, 0)).toBe('0%');
  });

  it('knows when a frame starts, and the last one when there are fewer', () => {
    expect(frameStart(uneven, 0)).toBe(0);
    expect(frameStart(uneven, 2)).toBe(150);
    expect(frameStart(uneven, 9)).toBe(150);
  });
});

describe('hitStart', () => {
  const sword = (ms: number[], hit?: number[]): Clip => ({
    strip: { src: 'x.png', w: 64, h: 64, frames: ms.length + 1, tags: hit && { hit } || {} },
    first: 1,
    last: ms.length,
    ms,
    total: ms.reduce((a, b) => a + b, 0),
  });

  it('follows the frame tagged in Pixelorama, so one more frame of wind-up moves the strike', () => {
    expect(hitStart(sword([80, 90, 40, 90], [3, 3]))).toBe(170);
    expect(hitStart(sword([80, 60, 90, 40, 90], [4, 4]))).toBe(230);
  });

  it('is an error where there is no such frame', () => {
    expect(() => hitStart(sword([80, 90]))).toThrow('hit');
  });
});

describe('iconMove', () => {
  it('plays nothing on mount, except the return of a recovered one', () => {
    expect(iconMove(null, 'ready')).toBeNull();
    expect(iconMove(null, 'spent')).toBeNull();
    expect(iconMove(null, 'recovered')).toBe('back');
  });

  it('plays the pick when a power up is used, however it was', () => {
    expect(iconMove('ready', 'spent')).toBe('pick');
    expect(iconMove('recovered', 'spent')).toBe('pick');
  });

  it('plays the return once, and nothing when its mark goes', () => {
    expect(iconMove('spent', 'recovered')).toBe('back');
    expect(iconMove('ready', 'recovered')).toBe('back');
    expect(iconMove('recovered', 'recovered')).toBeNull();
    expect(iconMove('recovered', 'ready')).toBeNull();
    expect(iconMove('spent', 'ready')).toBeNull();
  });
});

describe('nineSlice', () => {
  const EDGE = 6;
  const SIDE = 44;
  it.each([44, 60, 76])('covers a frame of %i with whole tiles, never stretched', (side) => {
    const from = new Map<string, [number, number]>();
    for (const p of nineSlice(side))
      for (let x = 0; x < p.w; x++)
        for (let y = 0; y < p.h; y++) {
          const key = `${p.x + x},${p.y + y}`;
          expect(from.has(key), key).toBe(false);
          from.set(key, [p.sx + x, p.sy + y]);
        }
    expect(from.size).toBe(side * side);
    // Along each axis: the corners are the corners of the drawing, and the edge between them repeats every 8.
    const expected = (at: number) => (at < EDGE ? at : at >= side - EDGE ? at - side + SIDE : null);
    for (const [key, source] of from) {
      key.split(',').map(Number).forEach((at, axis) => {
        const corner = expected(at);
        if (corner !== null) expect(source[axis]).toBe(corner);
        else {
          expect(source[axis]).toBeGreaterThanOrEqual(EDGE);
          expect(source[axis]).toBeLessThan(SIDE - EDGE);
          expect(Math.abs(source[axis] - at) % 8).toBe(0);
        }
      });
    }
  });
});

describe('onPress', () => {
  it('answers to a click of the button around the icon and to being chosen, not to being let go', () => {
    let tell = () => {};
    let watching = false;
    vi.stubGlobal(
      'MutationObserver',
      class {
        constructor(changed: () => void) {
          tell = changed;
        }
        observe = () => (watching = true);
        disconnect = () => (watching = false);
      },
    );
    let chosen = 'false';
    const button = Object.assign(new EventTarget(), { getAttribute: () => chosen });
    const press = vi.fn();
    const off = onPress({ closest: () => button } as unknown as Element, press);
    expect(press).not.toHaveBeenCalled();
    button.dispatchEvent(new Event('click'));
    expect(press).toHaveBeenCalledTimes(1);
    chosen = 'true';
    tell();
    expect(press).toHaveBeenCalledTimes(2);
    chosen = 'false';
    tell();
    expect(press).toHaveBeenCalledTimes(2);
    off();
    button.dispatchEvent(new Event('click'));
    expect(press).toHaveBeenCalledTimes(2);
    expect(watching).toBe(false);
    vi.unstubAllGlobals();
  });

  it('does nothing outside a button', () => {
    expect(() => onPress({ closest: () => null } as unknown as Element, vi.fn())()).not.toThrow();
  });
});
