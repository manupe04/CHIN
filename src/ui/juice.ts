/**
 * Small helpers for the table. The card tilt that lived here is gone with the pixel look: the art rules forbid
 * rotating a card, so a held card only moves (see src/ui/table/flight.ts).
 */
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
