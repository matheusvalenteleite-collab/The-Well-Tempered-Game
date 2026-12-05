/**
 * D1480 (D1460's design, built): the piece card's TEMPO slider. One function for every piece's range, so the card,
 * LISTEN and the tests cannot disagree.
 *
 * The centre of the bar is the tempo PLAY plays today (`tempoOf`), so every piece opens exactly as before. A rate is a
 * share of the centre (1 = the centre): from FLOOR (40%, never under ♩ 20) to a ceiling by load (the busiest line at most
 * CEIL_LOAD notes a second, 200% at most, never under 150%), in steps of 5% of the centre. The tempo played is the nearest
 * whole quarter-note tempo. Pre-made sounds (a recording cannot be stretched, recorded-band.ts) keep today's three steps.
 * A WTC fugue played under APART_BELOW of its NORMAL tempo (D1494; not the tempo it opens on) is kept apart from the best (D356's SLOW rule, now by the number).
 */
import { MORE_TEMPO, PRELUDE_TEMPO, TEMPO, tempoOf, type PieceTempo } from "../touch/tempi.ts";
import { RECORDED_SOUNDS } from "./listen.ts";
import { stepBeat, stepTempi, type TempoStep } from "./tempo-steps.ts";

export const FLOOR_SHARE = 0.4;
export const MIN_BPM = 20;
export const CEIL_SHARE = 2;
export const CEIL_MIN_SHARE = 1.5;
/** The busiest line's notes a second at the ceiling (the owner's cap on what a thumb is asked). */
export const CEIL_LOAD = 10;
export const STEP_SHARE = 0.05;
/** D1601: a piece whose load cap leaves its top tempo under the recordings' fast end gets its ceiling (a share of the centre) set by hand.
 *  I/15 (the G major gigue, owner 5 Dec: "slow even at the highest possible tempo"): the cap gave 180% = ♩ 99, 1.19 times the recordings' median (83);
 *  200% = ♩ 110 is the fast end of the recordings (range 54-109). Nothing else changes. */
export const CEIL_OVERRIDE: Record<string, number> = { wtc1p15: 2 };
/** Shades on the bar: the game's own load (D312) and today's FAST limit (D481). */
export const LOAD_PLAIN = 5.5;
export const LOAD_BROWN = 7.5;
/** A WTC fugue under this share of the centre is kept apart from the best (D356, by the number). */
export const APART_BELOW = 0.85;

const r2 = (x: number): number => Math.round(x * 100) / 100;
const recordOf = (id: string): PieceTempo | undefined => TEMPO[id] ?? MORE_TEMPO[id] ?? PRELUDE_TEMPO[id];

/** Every piece with a tempo record (the fugues, MORE BACH, CHORALES, the preludes) has the control. */
export const hasTempoRange = (id: string): boolean => !!recordOf(id);

export interface TempoRange {
  /** The tempo PLAY plays today (quarter notes a minute). */
  centre: number;
  /** The lowest and highest rate (shares of the centre, multiples of 5%, 100% always between). */
  min: number;
  max: number;
  /** The busiest line's notes a second at the centre (0 where unknown). */
  busiest: number;
}

export function rangeOf(id: string): TempoRange {
  const centre = tempoOf(id);
  const rec = recordOf(id);
  const busiest = rec && rec.normal > 0 && rec.busiest > 0 ? (rec.busiest * centre) / rec.normal : 0;
  const ceil = CEIL_OVERRIDE[id] ?? (busiest > 0 ? Math.min(CEIL_SHARE, Math.max(CEIL_MIN_SHARE, CEIL_LOAD / busiest)) : CEIL_SHARE);
  const floor = Math.max(FLOOR_SHARE, (MIN_BPM - 0.5) / centre); // the whole-number tempo played is never under ♩ 20
  return {
    centre,
    min: r2(Math.min(1, Math.ceil(floor / STEP_SHARE - 1e-9) * STEP_SHARE)),
    max: r2(Math.max(1, Math.floor(ceil / STEP_SHARE + 1e-9) * STEP_SHARE)),
    busiest,
  };
}

/** Every stop of the bar, as rates. */
export function stopsOf(r: TempoRange): number[] {
  const out: number[] = [];
  for (let i = Math.round(r.min / STEP_SHARE); i <= Math.round(r.max / STEP_SHARE); i++) out.push(r2(i * STEP_SHARE));
  return out;
}

/** The nearest stop (a rate), kept inside the range. */
export const snapRate = (r: TempoRange, rate: number): number => r2(Math.max(r.min, Math.min(r.max, Math.round(rate / STEP_SHARE) * STEP_SHARE)));
/** One stop slower (-1) or faster (+1). */
export const nudgeRate = (r: TempoRange, rate: number, d: number): number => snapRate(r, Math.round(rate / STEP_SHARE) * STEP_SHARE + d * STEP_SHARE);
/** Bar position 0..1 of a rate: the centre in the middle, each half linear. */
export const xOfRate = (r: TempoRange, rate: number): number => {
  const q = Math.max(r.min, Math.min(r.max, rate));
  return q <= 1 ? (r.min >= 1 ? 0.5 : (0.5 * (q - r.min)) / (1 - r.min)) : 0.5 + (0.5 * (q - 1)) / Math.max(1e-9, r.max - 1);
};
/** The stop under a bar position 0..1. */
export function rateAtX(r: TempoRange, x: number): number {
  const u = Math.max(0, Math.min(1, x));
  return snapRate(r, u <= 0.5 ? r.min + (1 - r.min) * (u / 0.5) : 1 + (r.max - 1) * ((u - 0.5) / 0.5));
}

/** The tempo played at a rate (quarter notes a minute, whole). */
export const bpmAtRate = (centre: number, rate: number): number => Math.max(MIN_BPM, Math.round(centre * rate));
/** The busiest line's notes a second at a rate. */
export const loadAtRate = (r: TempoRange, rate: number): number => r.busiest * rate;
/** The bar's shades begin at these rates (the busiest line passes 5.5, then 7.5 notes a second), or Infinity where never. */
export const brownFrom = (r: TempoRange): number => (r.busiest > 0 ? Math.max(1, LOAD_PLAIN / r.busiest) : Infinity);
export const redFrom = (r: TempoRange): number => (r.busiest > 0 ? Math.max(1, LOAD_BROWN / r.busiest) : Infinity);

/** Today's SLOW and FAST (and, on a piece that opens on FAST, its NORMAL) as marks on the bar: rates and words. */
export function marksOf(id: string, r: TempoRange): { rate: number; word: TempoStep }[] {
  const s = stepTempi(id);
  if (!s) return [];
  const out: { rate: number; word: TempoStep }[] = [];
  for (const w of ["slow", "default", "fast"] as const) {
    const rate = s[w] / r.centre;
    if (Math.abs(rate - 1) > 0.01 && rate >= r.min - 1e-6 && rate <= r.max + 1e-6) out.push({ rate, word: w });
  }
  return out;
}

/** The reading in the piece's own beat ("♩. 53"), from a tempo in quarter notes a minute. */
export function beatText(id: string, bpm: number): string {
  return stepBeat(id, bpm);
}

/** Pre-made sounds (a recording per tempo step) keep the three steps. */
export const usesSteps = (sound: string): boolean => RECORDED_SOUNDS.has(sound);

/**
 * The tempo played on a pre-made sound: the nearest of the piece's three steps to the rate chosen (where the piece has none, the centre).
 * Returns the step and its tempo.
 */
export function nearestStep(id: string, centre: number, rate: number): { step: TempoStep; bpm: number } {
  const s = stepTempi(id);
  if (!s) return { step: "default", bpm: centre };
  const want = centre * rate;
  let best: TempoStep = "default";
  for (const w of ["slow", "default", "fast"] as const) if (Math.abs(s[w] - want) < Math.abs(s[best] - want)) best = w;
  return { step: best, bpm: s[best] };
}

/** True where a run at this rate of the centre is kept apart from the best (a WTC fugue under 85%: D356's rule, by the number). */
export const keptApart = (isWtc: boolean, rate: number): boolean => isWtc && rate < APART_BELOW - 1e-9;

/**
 * D1494 (the coordinator's ruling, 5 Dec): "kept apart" counts against the piece's NORMAL tempo (its record's `normal`), not the tempo it
 * opens on (a piece that opens on FAST has a centre above normal: 85% of that would keep a normal-tempo run apart). `rate` is over the
 * centre; this is the same run's share of the normal tempo.
 */
export const shareOfNormal = (id: string, rate: number): number => {
  const normal = TEMPO[id]?.normal ?? MORE_TEMPO[id]?.normal ?? PRELUDE_TEMPO[id]?.normal;
  return normal && normal > 0 ? r2((tempoOf(id) * rate) / normal) : rate;
};

/** The rate a tempo is, over the centre (rounded to a hundredth, so 85% is exact). */
export const rateOfBpm = (centre: number, bpm: number): number => r2(bpm / centre);

/** Kept on the device: a rate for each piece (D863: forgotten when another piece is chosen). The old step key (v1) is left alone. */
export const TEMPO_RATE_KEY = "tb-lite-tempo-v2";
export function readRates(): Record<string, number> {
  try {
    const o = JSON.parse(localStorage.getItem(TEMPO_RATE_KEY) ?? "{}") as Record<string, unknown>;
    return Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === "number" && v > 0 && v <= 4)) as Record<string, number>;
  } catch {
    return {};
  }
}
function writeRates(o: Record<string, number>): void {
  try {
    localStorage.setItem(TEMPO_RATE_KEY, JSON.stringify(o));
  } catch {
    /* this visit only */
  }
}
export function saveRate(id: string, rate: number): Record<string, number> {
  const next = { ...readRates() };
  if (Math.abs(rate - 1) < 1e-9) delete next[id];
  else next[id] = r2(rate);
  writeRates(next);
  return next;
}
export function forgetRate(id: string): Record<string, number> {
  const next = { ...readRates() };
  delete next[id];
  writeRates(next);
  return next;
}
