import { describe, expect, it } from 'vitest';
import { actionFor, HAND_KEYS, keyLabel, noticeSide, POWER_KEYS } from './keys';

describe('keycaps match the key handler', () => {
  it('each hand keycap picks the position it is drawn on', () => {
    HAND_KEYS.forEach((key, slot) => expect(actionFor(key)).toEqual({ type: 'pick', slot }));
    expect(HAND_KEYS.map(keyLabel)).toEqual(['1', '2', '3', '4']);
  });

  it('each power up keycap uses the slot it is drawn on', () => {
    POWER_KEYS.forEach((key, index) => expect(actionFor(key)).toEqual({ type: 'power', index }));
    expect(POWER_KEYS.map(keyLabel)).toEqual(['Q', 'W', 'E']);
  });

  it('keeps the other shortcuts as they were', () => {
    expect(actionFor('ArrowLeft')).toEqual({ type: 'play', pile: 0 });
    expect(actionFor('a')).toEqual({ type: 'play', pile: 0 });
    expect(actionFor('ArrowRight')).toEqual({ type: 'play', pile: 1 });
    expect(actionFor('D')).toEqual({ type: 'play', pile: 1 });
    expect(actionFor(' ')).toEqual({ type: 'chin' });
    expect(actionFor('r')).toEqual({ type: 'draw' });
    expect(actionFor('ArrowDown')).toEqual({ type: 'draw' });
    expect(actionFor('Q')).toEqual({ type: 'power', index: 0 });
    expect(actionFor('5')).toBeNull();
    expect(actionFor('0')).toBeNull();
    expect(actionFor('Enter')).toBeNull();
  });
});

describe('power up notices', () => {
  it('come from the right for mine and from the left for the Rival', () => {
    expect(noticeSide(0)).toBe('right');
    expect(noticeSide(1)).toBe('left');
  });
});
