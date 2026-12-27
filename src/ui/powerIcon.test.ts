import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { POWER_KIND } from '../engine/types';
import PowerIcon from './PowerIcon.svelte';
import { clip, framePosition, strip } from './powerStrip';

type Props = Parameters<typeof PowerIcon>[1];
const html = (props: Props) => render(PowerIcon, { props }).body;
const at = (file: string, tag: string) => `background-position-x:${framePosition(strip(file), clip(file, tag).first)}`;

describe('PowerIcon at rest', () => {
  it('keeps the three sizes the screens count on', () => {
    for (const [size, side] of [['sm', 44], ['md', 60], ['lg', 76]] as const)
      expect(html({ id: 'ojo', size })).toContain(`--side:${side}`);
  });

  it('draws the icon at whole multiples: twice as big only in the large frame', () => {
    expect(html({ id: 'ojo', size: 'sm' })).toContain('--zoom:1');
    expect(html({ id: 'ojo', size: 'md' })).toContain('--zoom:1');
    expect(html({ id: 'ojo', size: 'lg' })).toContain('--zoom:2');
  });

  it('shows the still of its state, with the frame and the badge of its kind', () => {
    const ready = html({ id: 'estocada' });
    expect(ready).toContain(at('estocada', 'ready'));
    expect(ready).toContain(`data-frame="${POWER_KIND.estocada}"`);
    expect(ready).toContain('#pk-ataque');
    const spent = html({ id: 'estocada', status: 'spent' });
    expect(spent).toContain(at('estocada', 'spent'));
    expect(spent).toContain('data-frame="spent"');
    expect(spent).toContain('#pk-ataque');
  });

  it('marks a recovered one, which looks ready', () => {
    const back = html({ id: 'estocada', status: 'recovered' });
    expect(back).toContain(at('estocada', 'ready'));
    expect(back).toContain('#p-recover');
    expect(html({ id: 'estocada' })).not.toContain('#p-recover');
  });
});
