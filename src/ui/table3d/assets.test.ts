import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildDeck } from '../../engine/rules';
import { ALL_POWERS, MAX_DECKS } from '../../engine/types';
import { BACK_FILES, CHIN_KEY_NODE, MODELS, backFile, cardFile, pieceNode } from './assets';
import { barajaOf } from './baraja';

const DIR = join(__dirname, '../../../public/bodegon');

/** Node names stored in a .glb file's JSON chunk. */
function glbNodes(file: string): string[] {
  const b = readFileSync(join(DIR, file));
  const len = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + len).toString('utf8')) as { nodes: { name?: string }[] };
  return json.nodes.map((n) => n.name ?? '');
}

describe('bodegón art files', () => {
  it('names card textures by suit and two-digit value', () => {
    expect(cardFile({ v: 6, s: 'oro' })).toBe('cards/oro_06.webp');
    expect(cardFile({ v: 12, s: 'basto' })).toBe('cards/basto_12.webp');
    expect(cardFile({ v: 0, s: 'comodin' })).toBe('cards/comodin.webp');
  });

  it('names one back per Baraja: red, blue, violet', () => {
    expect(BACK_FILES).toEqual(['cards/back_1.webp', 'cards/back_2.webp', 'cards/back_3.webp']);
    expect(backFile(0)).toBe('cards/back_1.webp');
    expect(backFile(2)).toBe('cards/back_3.webp');
    expect(backFile(7)).toBe('cards/back_1.webp');
  });

  for (let decks = 1; decks <= MAX_DECKS; decks++) {
    it(`has a face and a back texture for every card of a Partida with ${decks} Baraja(s)`, () => {
      const deck = buildDeck(decks);
      const faces = new Set(deck.map(cardFile));
      const backs = new Set(deck.map((c) => backFile(barajaOf(c, decks))));
      expect(faces.size).toBe(49);
      expect(backs.size).toBe(decks);
      for (const f of [...faces, ...backs]) expect(existsSync(join(DIR, f)), f).toBe(true);
    });
  }

  it('ships no card texture that nothing uses', () => {
    const used = new Set([...buildDeck(1).map(cardFile), ...BACK_FILES]);
    const shipped = readdirSync(join(DIR, 'cards')).map((f) => `cards/${f}`);
    expect(shipped.filter((f) => !used.has(f))).toEqual([]);
  });

  it('has a model for every power up and the neutral Rival piece', () => {
    const nodes = glbNodes(MODELS.powers);
    for (const id of ALL_POWERS) expect(nodes).toContain(pieceNode(id));
    expect(nodes).toContain(pieceNode(null));
  });

  it('ships the table and a CHIN button whose key can move', () => {
    expect(glbNodes(MODELS.env).length).toBeGreaterThan(0);
    expect(glbNodes(MODELS.chin)).toContain(CHIN_KEY_NODE);
  });
});
