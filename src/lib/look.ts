/**
 * The accessibility choices a person makes about how the game looks: text size and not relying on colour.
 * The game has one identity, the bodegón, so there is no theme or felt to choose; its colours live in the CSS.
 */

export const SIZES = [0, 1, 2] as const;

export type Size = (typeof SIZES)[number];

export interface Look {
  /** Text size: normal, large or very large. */
  text: Size;
  /** Adds shape and contrast to what would otherwise be told apart by colour alone. */
  noColor: boolean;
}

export const defaultLook = (): Look => ({ text: 0, noColor: false });

/** How much the text grows at each step. */
export const TEXT_SCALE = [1, 1.12, 1.25];

const oneOf = <T>(v: unknown, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

/**
 * Completes and fixes a saved look, which may be incomplete or from another version. A save from the art deco
 * version also carries `theme` and `felt`: they are ignored, not an error, and are gone the next time it is saved.
 */
export function cleanLook(saved: Partial<Look> | null | undefined): Look {
  const d = defaultLook();
  return {
    text: oneOf(saved?.text, SIZES, d.text),
    noColor: saved?.noColor === true,
  };
}

/** The CSS variables that go with a look. */
export function lookVars(look: Look): Record<string, string> {
  return { '--ts': String(TEXT_SCALE[look.text]) };
}

/** Applies the look to the page. */
export function applyLook(look: Look, root: HTMLElement = document.documentElement) {
  for (const [name, value] of Object.entries(lookVars(look))) root.style.setProperty(name, value);
  root.classList.toggle('nocolor', look.noColor);
  // The bodegón is always a dark room.
  root.style.colorScheme = 'dark';
}
