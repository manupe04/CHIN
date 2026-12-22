import type { FigureArt, FigureRank } from '../types';
import { SOTA } from './sota';
import { CABALLO } from './caballo';
import { REY } from './rey';

export const FIGURES: Record<FigureRank, FigureArt> = { 10: SOTA, 11: CABALLO, 12: REY };
