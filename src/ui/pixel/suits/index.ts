import type { PipSuit } from '../palette';
import type { SuitArt } from '../types';
import { ORO } from './oro';
import { COPA } from './copa';
import { ESPADA } from './espada';
import { BASTO } from './basto';

export const SUITS: Record<PipSuit, SuitArt> = { oro: ORO, copa: COPA, espada: ESPADA, basto: BASTO };
