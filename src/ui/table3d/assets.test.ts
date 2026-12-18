import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildDeck } from '../../engine/rules';
import { ALL_POWERS } from '../../engine/types';
import { BACK_FILE, CHIN_KEY_NODE, MODELS, cardFile, pieceNode } from './assets';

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

  it('has a texture for every card the engine can deal, and for the back', () => {
    const files = new Set(buildDeck(2).map(cardFile));
    expect(files.size).toBe(49);
    for (const f of [...files, BACK_FILE]) expect(existsSync(join(DIR, f)), f).toBe(true);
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
