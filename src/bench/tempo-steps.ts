/**
 * D351: the MORE BACH and CHORALES pieces' three tempi, SLOW · DEFAULT · FAST, one button on the pop-up
 * cycling them (the owner: "a button which pressed cycles around 3 options slow default fast … switching
 * tempo also switches sound preset … whatever sounds best for each tempo option"), the choice kept for
 * each piece on the device.
 *
 * The tempi, in quarter notes a minute, from the piece's DEFAULT (tempi.ts: the editorial reference,
 * lowered so the busiest line keeps to 5.5 notes a second):
 *   - SLOW 0.75× the default; FAST 1.25×, but no faster than the 5.5 notes a second the game's load
 *     allows (D312) for the busiest line, and never less than 1.12× the default: where the default
 *     already sits at the cap (most quick concerto movements) FAST passes it by at most 12%;
 *   - a chorale ♩ 48 · 60 · 76 (0.8× and 1.27× of its ♩ 60; 𝅗𝅥 32 · 40 · 51 in 3/2).
 * Judging follows the tempo played (the game's windows are in time).
 *
 * The sounds: D351 and D356 played SLOW and FAST in sounds of their own, by the kind of piece. D434 (the owner:
 * "keep each fugue own sound at every tempo"): no longer: every step plays the piece's own sound (piece-sound.ts),
 * or the one the player chose for it. The tempo changes; the sound does not.
 */
import { lang, type Lang } from "../i18n/index.ts";
import { MORE_INDEX, CHORALE_INDEX } from "../touch/fugue.ts";
import { MORE_TEMPO, PRELUDE_TEMPO, TEMPO, fastTempo, openingStep, type PieceTempo } from "../touch/tempi.ts";

export type TempoStep = "slow" | "default" | "fast";
export const TEMPO_STEPS: readonly TempoStep[] = ["slow", "default", "fast"];
/** The button's words, in each language (the dictionaries' DEFAULT is the tuning's: feminine in Spanish). */
export const STEP_WORDS: Record<Lang, Record<TempoStep, string>> = {
  en: { slow: "SLOW", default: "DEFAULT", fast: "FAST" },
  pt: { slow: "LENTO", default: "PADRÃO", fast: "RÁPIDO" },
  es: { slow: "LENTO", default: "NORMAL", fast: "RÁPIDO" },
};
export const stepWord = (s: TempoStep): string => STEP_WORDS[lang()][s];

/** The game's load (D312): the busiest line at most 5.5 notes a second. */
export const STEP_LOAD = 5.5;
export const SLOW_SHARE = 0.75;
// D481: FAST_SHARE, FAST_MIN_SHARE, FAST_LOAD (and fastTempo) live in tempi.ts since D594 (the opening tempo reads them).
export { FAST_SHARE, FAST_MIN_SHARE, FAST_LOAD, OPENING_STEP, openingStep } from "../touch/tempi.ts";
/** A chorale: ♩ 48 · 60 · 76. */
export const CHORALE_SHARES = { slow: 48 / 60, fast: 76 / 60 } as const;

const COLLECTION = new Map<string, string>(MORE_INDEX.map(([id, c]) => [id, c]));
const CHORALES = new Set(CHORALE_INDEX);

/** D356: a fugue of the Well-Tempered Clavier (Book I or II). */
export const isWtcFugue = (id: string): boolean => /^wtc[12]f\d\d$/.test(id);

/** The kinds the tempi are chosen by (a chorale's own; D351: and once the sounds). */
export type StepKind = "wtc" | "aof" | "ric3" | "ric6" | "mo" | "inv" | "sin" | "duet" | "keyboard" | "goldberg" | "suite" | "little" | "orgel" | "leipzig" | "ochorale" | "schuebler" | "concerto" | "hconcerto" | "motet" | "cantata" | "mass" | "chorale" | "cu3" | "ofugue";
export function stepKind(id: string): StepKind | null {
  if (CHORALES.has(id)) return "chorale";
  if (isWtcFugue(id)) return "wtc";
  if (id === "bwv1080-14") return "aof";
  if (id === "bwv1079-ric3") return "ric3";
  if (id === "bwv1079-ric6") return "ric6";
  const c = COLLECTION.get(id);
  // D964: the Musical Offering's canons and trio sonata.
  if (c === "mo") return "mo";
  // D751: and the Four Duets. D1129: and Clavier-Übung III (the St Anne fugue).
  return c === "aof" || c === "inv" || c === "sin" || c === "duet" || c === "keyboard" || c === "goldberg" || c === "suite" || c === "little" || c === "orgel" || c === "leipzig" || c === "ochorale" || c === "schuebler" || c === "concerto" || c === "hconcerto" || c === "motet" || c === "cantata" || c === "mass" || c === "cu3" || c === "ofugue" ? c : null;
}

/** A piece's tempo record (the WTC's file for its fugues and the unfinished fugue, else MORE BACH's). */
const recordOf = (id: string): PieceTempo | undefined => TEMPO[id] ?? MORE_TEMPO[id] ?? PRELUDE_TEMPO[id];

/** The three tempi of a MORE BACH or CHORALES piece or (D356) a WTC fugue (quarter notes a minute), or null for any other. */
export function stepTempi(id: string): Record<TempoStep, number> | null {
  const t = recordOf(id);
  const kind = stepKind(id);
  if (!t || !kind) return null;
  const d = t.normal;
  if (kind === "chorale") return { slow: Math.round(d * CHORALE_SHARES.slow), default: d, fast: Math.round(d * CHORALE_SHARES.fast) };
  // The busiest line at DEFAULT, in notes a second: FAST's cap is the tempo where it reaches FAST_LOAD (tempi.ts fastTempo).
  return { slow: Math.round(d * SLOW_SHARE), default: d, fast: fastTempo(t) };
}

/** The tempo in the meter's beat, for the button ("♩. 44"). */
export function stepBeat(id: string, bpm: number): string {
  const t = recordOf(id);
  if (!t) return `♩ ${bpm}`;
  const per = t.normal ? t.unitBpm.normal / t.normal : 1;
  return `${t.unit} ${Math.round(bpm * per)}`;
}

/**
 * D356: where the tempo button is shown: every MORE BACH and CHORALES piece and every WTC fugue in the
 * unlocked view (`full`, tb-unlock-all); in the friends' view a WTC fugue once finished with an A or
 * better (`gradedA`: lite.ts tempoEarned).
 */
// D863: no tempo lock (the owner: "Don't put any fugue tempo locks. Unlock the tempos from the beginning"): every piece
// with tempi offers them from the start; `full` and `gradedA` kept for the callers, no longer deciding.
export const tempoOpen = (id: string, _full: boolean, _gradedA: boolean): boolean => !!stepTempi(id);

export const nextStep = (s: TempoStep): TempoStep => TEMPO_STEPS[(TEMPO_STEPS.indexOf(s) + 1) % TEMPO_STEPS.length];

/** Kept on the device, a step for each piece (where none, the step it opens on: DEFAULT, or D594's FAST, tempi.ts OPENING_STEP). */
export const TEMPO_STEP_KEY = "tb-lite-tempo-v1";
export function readSteps(): Record<string, TempoStep> {
  try {
    const o = JSON.parse(localStorage.getItem(TEMPO_STEP_KEY) ?? "{}") as Record<string, unknown>;
    return Object.fromEntries(Object.entries(o).filter(([, v]) => v === "slow" || v === "fast" || v === "default")) as Record<string, TempoStep>;
  } catch {
    return {};
  }
}
/** D863: a piece's tempo step forgotten (back to what it opens on) when another piece is chosen. */
export function forgetStep(id: string): Record<string, TempoStep> {
  const next = { ...readSteps() };
  delete next[id];
  try {
    localStorage.setItem(TEMPO_STEP_KEY, JSON.stringify(next));
  } catch {
    /* this visit only */
  }
  return next;
}

export function saveStep(id: string, step: TempoStep): Record<string, TempoStep> {
  const next = { ...readSteps() };
  // D594: what the piece opens on is not stored; DEFAULT is, on a piece that opens on FAST.
  if (step === openingStep(id)) delete next[id];
  else next[id] = step;
  try {
    localStorage.setItem(TEMPO_STEP_KEY, JSON.stringify(next));
  } catch {
    /* this visit only */
  }
  return next;
}
