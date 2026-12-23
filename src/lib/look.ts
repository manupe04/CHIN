/**
 * The accessibility choice a person makes about how the game looks: not relying on colour.
 * The game has one identity, the bodegón, so there is no theme, felt or text size to choose; its looks live in
 * the CSS.
 */

export interface Look {
  /** Adds shape and contrast to what would otherwise be told apart by colour alone. */
  noColor: boolean;
}

export const defaultLook = (): Look => ({ noColor: false });

/**
 * Completes and fixes a saved look, which may be incomplete or from another version. Older saves also carry
 * `theme`, `felt` or `text`: they are ignored, not an error, and are gone the next time it is saved.
 */
export function cleanLook(saved: Partial<Look> | null | undefined): Look {
  return { noColor: saved?.noColor === true };
}

/** Applies the look to the page. */
export function applyLook(look: Look, root: HTMLElement = document.documentElement) {
  root.classList.toggle('nocolor', look.noColor);
  // The bodegón is always a dark room.
  root.style.colorScheme = 'dark';
}
