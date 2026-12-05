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
import { GAME_DEFAULT } from "./figure-defaults.ts";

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
/** D1780: an explicit choice for every piece at once (tests, and a 3.86 device that stored "0"); null = each piece's own default. */
let chosen: boolean | null | undefined;
/** D1780: the pieces this device chose a reading for by the READING chip (stored). */
let perPiece: Record<string, boolean> | null = null;
export const FIGURES_PIECE_KEY = "tb-figures-piece-v1";
function readStore() {
  if (chosen !== undefined) return;
  chosen = null;
  perPiece = {};
  try {
    if (localStorage.getItem(FIGURES_KEY) === "0") chosen = false;
    for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(FIGURES_PIECE_KEY) ?? "{}") as Record<string, unknown>)) if (typeof v === "boolean") perPiece[k] = v;
  } catch {
    /* no storage or a bad value: the defaults */
  }
}
/** D1780: whether FIGURE RULES is this piece's default on this sound (data: figure-defaults.ts). */
export function figuresDefault(id: string, sound: string | null | undefined, notPeriod: (s?: string | null) => boolean): boolean {
  return !GAME_DEFAULT[id]?.includes(figuresFor(sound, notPeriod));
}
/** D1780: whether this device plays the piece by FIGURE RULES now: the chip's choice for the piece, else the all-pieces choice, else the default. */
export function figuresOn(id: string, sound: string | null | undefined, notPeriod: (s?: string | null) => boolean): boolean {
  readStore();
  const on = perPiece![id] ?? chosen ?? figuresDefault(id, sound, notPeriod);
  if (on) void loadFigureReadings();
  return on;
}
/** The all-pieces choice (false: THE GAME'S everywhere; null: each piece's default). */
export function figuresChosen(): boolean {
  readStore();
  return chosen ?? true;
}
/** D1780: a piece's reading chosen by the chip (on = FIGURE RULES), or with no id every piece's (true clears all choices: each default again). */
export function chooseFigures(on: boolean, id?: string) {
  readStore();
  if (id) perPiece![id] = on;
  else {
    chosen = on ? null : false;
    perPiece = {};
  }
  try {
    if (!id) localStorage.setItem(FIGURES_KEY, on ? "1" : "0");
    localStorage.setItem(FIGURES_PIECE_KEY, JSON.stringify(perPiece));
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
  if (!figuresOn(id, sound, notPeriod)) return null;
  return FIGURE_READINGS.get(id)?.[figuresFor(sound, notPeriod)] ?? null;
}
/** The pieces tools/touch/readings.ts wrote FIGURE RULES for (test/d1584-figure-readings checks the list against the data). */
export const FIGURE_PIECES: ReadonlySet<string> = new Set(
  "bwv772 bwv773 bwv774 bwv775 bwv776 bwv777 bwv778 bwv779 bwv780 bwv781 bwv782 bwv783 bwv784 bwv785 bwv786 bwv787 bwv788 bwv789 bwv790 bwv791 bwv792 bwv793 bwv794 bwv795 bwv796 bwv797 bwv798 bwv799 bwv800 bwv801 bwv802 bwv803 bwv804 bwv805 wtc1p05 wtc1p07 wtc1p09 wtc1p11 wtc1p14 wtc1p16 wtc1p18 wtc1p19 wtc1p20 wtc1p22 wtc1p23 wtc2p01 wtc2p02 wtc2p04 wtc2p07 wtc2p08 wtc2p09 wtc2p10 wtc2p11 wtc2p12 wtc2p18 wtc2p24".split(" "),
);
