import { describe, expect, it } from 'vitest';
import { step } from '../engine/game';
import { tableFrom } from '../engine/setup';
import type { Command, GameEvent } from '../engine/types';
import { BASICS, LESSONS, allows, cueFor, fulfils, tutorialText, type Order } from './tutorial';

const run = (state: ReturnType<typeof tableFrom>, order: Order): GameEvent[] => step(state, { ...order, t: 0, p: 0 } as Command);

describe('tutorial', () => {
  for (const l of LESSONS) {
    it(`"${l.id}" se resuelve con su solución, paso a paso y sin rechazos`, () => {
      const state = tableFrom(l.setup, l.options);
      expect(l.solution).toHaveLength(l.steps.length);
      l.solution.forEach((order, i) => {
        expect(allows(l.steps[i], order, state), `paso ${i + 1}`).toBe(true);
        const events = run(state, order);
        expect(events.some((e) => e.type === 'reject')).toBe(false);
        expect(fulfils(l.steps[i], events), `paso ${i + 1}`).toBe(true);
      });
    });

    it(`"${l.id}" señala en cada paso algo que el motor acepta`, () => {
      const state = tableFrom(l.setup, l.options);
      for (const s of l.steps) {
        const cue = cueFor(s, state);
        expect(cue).not.toBeNull();
        const order: Order =
          cue!.kind === 'tap'
            ? cue!.on === 'deck'
              ? { type: 'draw' }
              : cue!.on === 'chin'
                ? { type: 'chin' }
                : { type: 'power', index: 0 }
            : 'pile' in cue!.to
              ? { type: 'play', slot: cue!.from, pile: cue!.to.pile }
              : { type: 'stack', from: cue!.from, to: cue!.to.slot };
        expect(allows(s, order, state)).toBe(true);
        expect(fulfils(s, run(state, order))).toBe(true);
      }
    });
  }

  it('una orden distinta de la esperada no pasa', () => {
    const chin = LESSONS.find((l) => l.id === 'chin')!;
    const state = tableFrom(chin.setup, chin.options);
    expect(allows(chin.steps[0], { type: 'play', slot: 0, pile: 0 }, state)).toBe(false);
    const joker = LESSONS.find((l) => l.id === 'comodin')!;
    const table = tableFrom(joker.setup, joker.options);
    expect(allows(joker.steps[0], { type: 'play', slot: 1, pile: 0 }, table)).toBe(false);
  });

  it('un Chin mal cantado no cumple el paso', () => {
    expect(fulfils({ want: 'chin' }, [{ type: 'chin', p: 0, ok: false, taker: 0, shielded: false }])).toBe(false);
  });

  it('el comodín también se puede tirar en el otro montón y la lección sigue teniendo salida', () => {
    const l = LESSONS.find((x) => x.id === 'comodin')!;
    const state = tableFrom(l.setup, l.options);
    run(state, { type: 'play', slot: 0, pile: 1 });
    const cue = cueFor(l.steps[1], state);
    expect(cue).toMatchObject({ kind: 'drag', to: { pile: 1 } });
  });

  it('los dos idiomas tienen las mismas lecciones y una frase por paso', () => {
    for (const lang of ['es', 'en'] as const) {
      const t = tutorialText(lang);
      for (const l of LESSONS) {
        const says = new Set(l.steps.map((s) => `${s.want}${s.joker ? 'J' : ''}`)).size;
        expect(t.lessons[l.id].say.length, `${lang} ${l.id}`).toBe(says);
      }
    }
    expect(BASICS.every((id) => LESSONS.some((l) => l.id === id))).toBe(true);
  });

});

describe('cues of the prepared tables', () => {
  it('point at the same places as before the Tutor was redrawn', () => {
    const cues = Object.fromEntries(LESSONS.map((l) => [l.id, cueFor(l.steps[0], tableFrom(l.setup, l.options))]));
    expect(cues).toEqual({
      jugada: { kind: 'drag', from: 0, to: { pile: 0 } },
      circular: { kind: 'drag', from: 0, to: { pile: 0 } },
      comodin: { kind: 'drag', from: 0, to: { pile: 0 } },
      apilar: { kind: 'drag', from: 0, to: { slot: 1 } },
      reposicion: { kind: 'tap', on: 'deck' },
      chin: { kind: 'tap', on: 'chin' },
      power: { kind: 'tap', on: 'power' },
    });
  });
});
