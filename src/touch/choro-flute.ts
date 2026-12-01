/**
 * D1177 (D1174's prototype made the game's): CHORINHO's flute (PATCHES.c2Flute, Patch.choroFlute) played as a choro flautist
 * plays it, its articulation and vibrato chosen BY THE PIECE (measurable facts only: its pace at its own tempo, its note values
 * against the beat, its character where character.ts has one); never by the player's right or wrong, never a note added.
 * `MECH.choroFlute` "off" in the developer view gives back the old sound (and PSYCH's old onsets) for comparison.
 *
 * The fault D1174 answered (measured): the flute's joined notes were a string player's BOW CHANGE (Patch.bow = WIND_TONGUE has
 * no `join`, so bowEntry fell back to STRING_BOW_CHANGE), a dip of a median 16 dB at every joined note of II/1's line, entered
 * 20 ms into a recording that swells in slowly; its detached notes entered at the recording's very start (E4 and C4 take 155 and
 * 215 ms to reach -6 dB): a puff of breath at each note.
 *
 * What a choro flautist does (Coelho and Koidin, "The Brazilian Choro", The Flutist Quarterly, Fall 2005, with Altamiro
 * Carrilho's interview of 1997): articulation "similar to that of baroque music. Rarely are sweeping slurs used. For the most
 * part, all tongued, slur three/tongue one, or slur two/tongue two"; a "dry" articulation in fast choros, more legato in slow
 * ones; double tonguing essential; a light, rounded tone; vibrato as the style asks, more of it in a slow choro. So:
 *
 * THE PIECE'S STYLE (choroStyleOf): its PACE, the median time between one note and the next in any voice at the piece's own
 * tempo (tempi.ts, not the player's practice tempo), a lively fugue's read 15% quicker, a stile-antico one's 20% slower
 * (character.ts, D309). Under 0.20 s "fast"; 0.35 s or more "slow"; between, "moderate". (CHORINHO's pieces: II/1 fugue 0.15
 * fast, Goldberg 12 0.19 fast; II/1 prelude 0.31, Sinfonia 6 0.29 moderate; the Canon perpetuus 0.36, Goldberg 9 0.46 slow.)
 *
 * THE TONGUE, NOTE BY NOTE (choroTongued): a note after a silence is always tongued; a joined note worth half a beat or more is
 * tongued too (a legato "d", the baroque way); the running notes (shorter than half a beat) in groups of four of their value
 * (three in a compound beat), counted from the beat as the bar lays it:
 *   fast      slur two, tongue two     T s T T  (compound T s T)   drier tongue, little vibrato
 *   moderate  slur three, tongue one   T s s T  (compound T s s)   the prototype's tongue, light vibrato on long notes
 *   slow      the group under one slur T s s s  (compound T s s)   a soft tongue, more vibrato, on shorter "long" notes
 * A tongued note in a joined line: the note before stops (30 ms), the new one checked an instant by the tongue (TONGUE), entered
 * where its recording speaks (never in its breath swell); a slurred one: the fingers change the note under the air (D427's slur).
 *
 * THE VIBRATO (choroVib): only on notes long enough for a flautist to use it (VIB.min s of their real length), coming in after
 * the note has spoken, the air and the pitch together; depth, rate and onset moved a little from note to note (a fixed hash of
 * the note: its pitch and onset).
 *
 * The player's own CHORINHO flute follows the same piece's style: a two-thumb JOIN tongued, a SET-AND-RELEASE slurred, a
 * detached note entered where it speaks, the vibrato on long notes.
 *
 * Built to generalise (a later job, the owner: "the other wind instruments should learn the same things"): the style and the
 * pattern are the piece's, not the flute's; a wind would need its own TONGUE and VIB rows (a reed's tongue, a brass player's) and a
 * Patch flag; nothing but c2Flute (and k2Tron's onsets, Patch.speaks) reads this today.
 */
import { MECH } from "../bench/mechanics.ts";
import type { Patch } from "./sound/patch-types.ts";
import { CHARACTER } from "./character.ts";

export type ChoroStyle = "fast" | "moderate" | "slow";

export const CHORO_FLUTE = {
  /** A tongued note after a silence enters its recording this long before it speaks (Loaded.speech: -6 dB of its steady level: a little of its onset kept)... */
  before: 0.012,
  /** ...a tongued note in a joined line this long after (the air never stopped: none of the recording's swell from silence; measured, D1174). */
  after: 0.02,
  /** ...and never further in than this (s; a slur's own entry). */
  maxSkip: 0.25,
  /** The style's bounds: the piece's pace (s) under `fast` is fast, at or over `slow` slow. */
  pace: { fast: 0.2, slow: 0.35 },
  /** Character (D309) on the pace: a lively piece read quicker, a stile-antico one slower. */
  character: { lively: 0.85, neutral: 1, antico: 1.2 },
} as const;

/**
 * The tongue in a joined line, by the style: the note before stops (the "bow" give-way, 30 ms), the new one held `still` s at
 * `floor` of its level, then up over `a` s, with a small accent. Moderate is D1174's prototype (the owner's B and C).
 */
export const TONGUE: Record<ChoroStyle, { still: number; floor: number; a: number; accentDb: number; accentS: number }> = {
  fast: { still: 0.007, floor: 0.35, a: 0.01, accentDb: 0.8, accentS: 0.05 },
  moderate: { still: 0.005, floor: 0.5, a: 0.012, accentDb: 0.5, accentS: 0.06 },
  slow: { still: 0.004, floor: 0.65, a: 0.016, accentDb: 0.3, accentS: 0.08 },
};

/**
 * The vibrato, by the style: the pitch ±`cents` at `rate` Hz and the air ±`air` of its level, from `delay` s into a note of
 * `min` s or more, growing over `grow` s. Moderate a little lighter than the prototype's C (9 cents, 7%, from 0.5 s).
 */
export const VIB: Record<ChoroStyle, { cents: number; air: number; rate: number; delay: number; grow: number; min: number }> = {
  fast: { cents: 5, air: 0.04, rate: 5.4, delay: 0.32, grow: 0.3, min: 1.0 },
  moderate: { cents: 7.5, air: 0.06, rate: 5.2, delay: 0.28, grow: 0.35, min: 0.55 },
  slow: { cents: 11, air: 0.085, rate: 4.9, delay: 0.22, grow: 0.4, min: 0.4 },
};
/** The prototype's C, kept for comparison (MECH.choroFlute "choroVib"). */
const VIB_C = { cents: 9, air: 0.07, rate: 5.2, delay: 0.28, grow: 0.35, min: 0.5 };
/** How much a note's vibrato may differ from the next: depth ±, rate ±, onset + (s). */
export const VIB_SPREAD = { depth: 0.15, rate: 0.04, delay: 0.04 };

/** Whether this patch's notes are played as a choro flautist plays them (the switch not off, CHORINHO's flute). */
export const choroFluteOn = (pt: Patch | null | undefined): boolean => MECH.choroFlute !== "off" && !!pt?.choroFlute;

/** D1177: PSYCH's flute (k2Tron, the same recordings): a detached note entered where its recording speaks (Patch.speaks); nothing else. */
export const speaksOn = (pt: Patch | null | undefined): boolean => MECH.choroFlute !== "off" && !!pt?.speaks;

/** Where a tongued note enters its recording (s past the onset): after a silence just before it speaks, in a joined line just after. */
export const choroSkip = (speech: number | undefined, joined = false): number => Math.max(0, Math.min(CHORO_FLUTE.maxSkip, (speech ?? 0) + (joined ? CHORO_FLUTE.after : -CHORO_FLUTE.before)));

/** The piece's pace (s): the median time between one note and the next in any voice, at `bpm` (quarter notes of `tpq` ticks a minute, tempi.ts). */
export function choroPace(f: { voices: readonly (readonly (readonly number[])[])[]; tpq: number }, bpm: number): number {
  const d: number[] = [];
  for (const v of f.voices) for (let k = 0; k + 1 < v.length; k++) {
    const g = v[k + 1][0] - v[k][0];
    if (g > 0) d.push(g);
  }
  if (!d.length || !(bpm > 0)) return 0.3;
  d.sort((a, b) => a - b);
  return (d[Math.floor(d.length / 2)] / f.tpq) * (60 / bpm);
}

const styles = new Map<string, ChoroStyle>();
/** The piece's style (fast, moderate, slow): its pace at its own tempo, with its character (D309) where it has one. */
export function choroStyleOf(f: { id: string; voices: readonly (readonly (readonly number[])[])[]; tpq: number }, bpm: number): ChoroStyle {
  const key = `${f.id}@${Math.round(bpm)}`;
  const had = styles.get(key);
  if (had) return had;
  const ch = CHARACTER[f.id]?.[0] ?? "neutral";
  const pace = choroPace(f, bpm) * CHORO_FLUTE.character[ch];
  const s: ChoroStyle = pace < CHORO_FLUTE.pace.fast ? "fast" : pace >= CHORO_FLUTE.pace.slow ? "slow" : "moderate";
  styles.set(key, s);
  return s;
}

let now: ChoroStyle = "moderate";
/** The piece being played (ProtoGame sets it): the player's own notes and the chip read it. */
export const setChoroStyle = (s: ChoroStyle): void => void (now = s);
export const choroStyleNow = (): ChoroStyle => now;

/**
 * D1182: a running note's place in its group (four of its value from the beat, three in a compound beat; wind-art.ts reads it too):
 * 0 the group's first; -1 not a running note (no value, or worth half a beat or more).
 */
export function runIndex(pos: number, dur: number, beat: number): number {
  if (!(dur > 0) || dur * 2 >= beat) return -1;
  let g = beat;
  while (g / dur > 4 && Math.round(g / dur) % 2 === 0) g /= 2;
  return Math.floor(((pos % g) + 0.5) / dur);
}

/**
 * Whether a JOINED note is tongued (else slurred from the note before). `pos`: ticks since its bar began (fugue.ts inBar);
 * `dur`: its written value; `beat`: the beat's ticks (fugue.ts beatOf). MECH.choroFlute "choro"/"choroVib" (D1174's prototype,
 * kept for comparison): tongued on every eighth's place.
 */
export function choroTongued(pos: number, dur: number, beat: number, tpq: number, style: ChoroStyle = now): boolean {
  if (MECH.choroFlute === "choro" || MECH.choroFlute === "choroVib") return pos % Math.max(1, Math.round(tpq / 2)) === 0;
  const i = runIndex(pos, dur, beat);
  if (i <= 0) return true;
  return style === "fast" ? i !== 1 : style === "moderate" ? i >= 3 : false;
}

/** The tongue's shape in a joined line (sampled-note's bow entry), the style's. */
export const choroTongue = (style: ChoroStyle = now) => (MECH.choroFlute === "choro" || MECH.choroFlute === "choroVib" ? TONGUE.moderate : TONGUE[style]);

/**
 * The vibrato of a note `len` s long (null: none), the style's, moved a little by `seed` (the note's pitch and onset: a fixed
 * hash, the same every time). "choro" (the prototype's B): none; "choroVib" (its C): C's, unvaried.
 */
export function choroVib(len: number, seed: number, style: ChoroStyle = now): { cents: number; air: number; rate: number; delay: number; grow: number } | null {
  if (MECH.choroFlute === "choro") return null;
  if (MECH.choroFlute === "choroVib") return len >= VIB_C.min ? VIB_C : null;
  const v = VIB[style];
  if (len < v.min) return null;
  let h = Math.imul(Math.round(seed) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const r = () => ((h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0), (h / 2 ** 32) * 2 - 1);
  const k = 1 + VIB_SPREAD.depth * r();
  return { cents: v.cents * k, air: v.air * k, rate: v.rate * (1 + VIB_SPREAD.rate * r()), delay: v.delay + VIB_SPREAD.delay * (r() + 1) / 2, grow: v.grow };
}
