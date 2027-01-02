/**
 * D2172: a fault in a loop of the game (its clock, its painting) stopped the loop without a word: a frozen screen.
 * Wrapped in `safely`, it is told to the error screen (src/bench/ErrorScreen.tsx), or thrown on where there is none.
 */
let tell: ((e: unknown) => void) | null = null;
export const onFatal = (f: ((e: unknown) => void) | null) => void (tell = f);

export function fatal(e: unknown) {
  if (!tell) throw e;
  console.error(e);
  tell(e);
}

/** The loop's turn, its faults told. */
export const safely = (f: () => void) => () => {
  try {
    f();
  } catch (e) {
    fatal(e);
  }
};
