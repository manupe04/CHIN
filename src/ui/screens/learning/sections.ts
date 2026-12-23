/**
 * How the Rules screen splits the dictionary's `rulesBody` (a list of [heading, lines]) into sections that fit a
 * phone screen: which lines each one prints and which worked example follows them.
 */

/** Which worked example of the rules (RulesExample.svelte). */
export type ExampleId = 'play' | 'wheel' | 'stack' | 'stall' | 'joker' | 'chin' | 'wrong';

export type SectionId = 'table' | 'play' | 'wheel' | 'stack' | 'stall' | 'joker' | 'chin' | 'wrong' | 'powers';

/** A run of lines of one rule. Without `to` it runs to the end of the rule, so a line added later is not lost. */
/** Sub-headings printed over a part. */
export type SubId = 'goal' | 'setup' | 'refill';

export interface Part {
  rule: number;
  sub?: SubId;
  from?: number;
  to?: number;
  example?: ExampleId;
}

export const SECTIONS: { id: SectionId; parts: Part[] }[] = [
  { id: 'table', parts: [{ rule: 0, sub: 'goal' }, { rule: 1, sub: 'setup' }] },
  { id: 'play', parts: [{ rule: 2, to: 2, example: 'play' }] },
  {
    id: 'wheel',
    parts: [
      { rule: 2, from: 2, to: 3, example: 'wheel' },
      { rule: 2, from: 3, to: 4, sub: 'refill' },
    ],
  },
  { id: 'stack', parts: [{ rule: 2, from: 4, to: 5, example: 'stack' }] },
  { id: 'stall', parts: [{ rule: 2, from: 5, example: 'stall' }] },
  { id: 'joker', parts: [{ rule: 3, example: 'joker' }] },
  { id: 'chin', parts: [{ rule: 4, to: 2, example: 'chin' }] },
  { id: 'wrong', parts: [{ rule: 4, from: 2, example: 'wrong' }] },
  { id: 'powers', parts: [{ rule: 5 }] },
];

export const linesOf = (body: [string, string[]][], { rule, from = 0, to }: Part): string[] =>
  body[rule]?.[1].slice(from, to) ?? [];
