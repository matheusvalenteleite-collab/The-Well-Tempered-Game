/**
 * D1780 (owner, 5 Dec: "make figure rules default for where it fits, and off for where game is better"): the pieces whose
 * DEFAULT reading is THE GAME'S, by sound family; every other served piece defaults to FIGURE RULES. Data only: the verdicts and
 * their reasons are in docs/research/thin-textures/PER-PIECE-DEFAULT.md. The READING chip still switches any piece, any family.
 * Families are figuresFor()'s: "figures" (period values), "figuresModern" (D1188's modern sounds), "figuresPlucked".
 */
export type FigureFamily = "figures" | "figuresModern" | "figuresPlucked";
const ALL: readonly FigureFamily[] = ["figures", "figuresModern", "figuresPlucked"];
const MODERN: readonly FigureFamily[] = ["figuresModern"];
export const GAME_DEFAULT: Readonly<Record<string, readonly FigureFamily[]>> = {
  // every family: FIGURE RULES touches nothing or leaves a voice plain for bars (D1781)
  wtc1p05: ALL,
  wtc1p18: ALL,
  wtc1p22: ALL,
  wtc1p23: ALL,
  bwv774: ALL,
  // modern values only: the density flag (a voice on one touch for more than four bars; D1782)
  wtc2p07: MODERN,
  wtc2p09: MODERN,
  wtc2p10: MODERN,
  wtc2p18: MODERN,
  bwv775: MODERN,
  bwv777: MODERN,
  bwv781: MODERN,
  bwv794: MODERN,
  bwv802: MODERN,
  bwv805: MODERN,
};
