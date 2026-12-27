import { BASICS, LESSONS } from '../../../game/tutorial';

/** How many lessons the tutorial has: the basic run, plus the optional ones offered when it ends. */
export const lessonCounts = () => ({ total: LESSONS.length, basics: BASICS.length, optional: LESSONS.length - BASICS.length });
