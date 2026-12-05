/**
 * D1584, D1650 (the players' default reading for the pieces it serves; the READING chip in the piece's card chooses THE GAME'S instead): FIGURE RULES, the thin-texture figure engine's readings (tools/touch/thin/
 * figure-engine.py, D1581; docs/research/thin-textures/ROUND-2-PLAN.md) for the WTC preludes it serves, the Inventions,
 * Sinfonias and Duets. Lengths only: marks, slurs and breaths, never a note added or removed and no level tied to the score
 * (whole-reading.ts bandDb skips a lengthsOnly reading's mark and slur loudness). Chosen per device in the piece's card
 * (PlayPop: READING), where the owner plays, never behind a settings switch; D1650: on for every player unless the chip says otherwise.
 * Each family its own values (D1583): the modern sounds (NOT_PERIOD: PIANO, STRING CONSORT, ...; D1188) the modern values,
 * the plucked bands the plucked ones (no slurs: a fresh pluck per note, breaths only), every other sound the period values.
 */
import type { Reading } from "./readings.ts";

export const FIGURES_KEY = "tb-figures-v1";
/** D1583: the bands of plucked strings alone (a fresh pluck per note). */
export const PLUCKED_FIGURES: ReadonlySet<string> = new Set(["guitarQuartet"]);
/** The readings by piece and values, once loaded. */
export const FIGURE_READINGS = new Map<string, Record<string, Reading>>();
let loading: Promise<void> | null = null;
/** Brings the readings in (once; later calls share the first). */
export function loadFigureReadings(): Promise<void> {
  loading ??= import("./figure-readings-data.ts").then((m) => {
    for (const [id, r] of Object.entries(m.FIGURE_READINGS_DATA as unknown as Record<string, Record<string, Reading>>)) FIGURE_READINGS.set(id, r);
  });
  loading.catch(() => (loading = null));
  return loading;
}
let chosen: boolean | null = null;
/** D1650: whether this device plays by FIGURE RULES: the default for every player (stored "0" = the player chose THE GAME'S). */
export function figuresChosen(): boolean {
  if (chosen === null) {
    try {
      chosen = localStorage.getItem(FIGURES_KEY) !== "0";
    } catch {
      chosen = true;
    }
    if (chosen) void loadFigureReadings();
  }
  return chosen;
}
export function chooseFigures(on: boolean) {
  chosen = on;
  try {
    localStorage.setItem(FIGURES_KEY, on ? "1" : "0");
  } catch {
    /* no storage: this page only */
  }
  if (on) void loadFigureReadings();
}
/** Whether a piece has FIGURE RULES (known before the chunk loads: the engine's 56 pieces). */
export const hasFigures = (id: string): boolean => FIGURE_PIECES.has(id);
/** The values a sound plays FIGURE RULES by (D1583). */
export const figuresFor = (sound: string | null | undefined, notPeriod: (s?: string | null) => boolean): "figures" | "figuresModern" | "figuresPlucked" =>
  sound && PLUCKED_FIGURES.has(sound) ? "figuresPlucked" : notPeriod(sound) ? "figuresModern" : "figures";
/** The FIGURE RULES reading a piece plays by on a sound (null: not chosen, no such piece, or not yet loaded). */
export function figureReading(id: string, sound: string | null | undefined, notPeriod: (s?: string | null) => boolean): Reading | null {
  if (!figuresChosen()) return null;
  return FIGURE_READINGS.get(id)?.[figuresFor(sound, notPeriod)] ?? null;
}
/** The pieces tools/touch/readings.ts wrote FIGURE RULES for (test/d1584-figure-readings checks the list against the data). */
export const FIGURE_PIECES: ReadonlySet<string> = new Set(
  "bwv772 bwv773 bwv774 bwv775 bwv776 bwv777 bwv778 bwv779 bwv780 bwv781 bwv782 bwv783 bwv784 bwv785 bwv786 bwv787 bwv788 bwv789 bwv790 bwv791 bwv792 bwv793 bwv794 bwv795 bwv796 bwv797 bwv798 bwv799 bwv800 bwv801 bwv802 bwv803 bwv804 bwv805 wtc1p05 wtc1p07 wtc1p09 wtc1p11 wtc1p14 wtc1p16 wtc1p18 wtc1p19 wtc1p20 wtc1p22 wtc1p23 wtc2p01 wtc2p02 wtc2p04 wtc2p07 wtc2p08 wtc2p09 wtc2p10 wtc2p11 wtc2p12 wtc2p18 wtc2p24".split(" "),
);
