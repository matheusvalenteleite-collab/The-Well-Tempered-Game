/**
 * D1124, THE HARP'S SLIDE AS A HARPIST'S GLISSANDO (behind MECH.harpGliss, off: today's). D1108's rule: a classical instrument
 * plays only as its players can. A harpist cannot bend, slur or slide a pitch; the hand can sweep across the strings, each
 * string sounding as the pedals set it. FLUTE & HARP's harp (the recording `seaHarp`, the only classical plucked instrument
 * the game has) therefore answers the player's gestures so:
 *
 *   SLIDE over a fourth or more: the strings strictly between the two notes, in the direction of travel, each sounding as the
 *     thumb passes it (timed by the thumb, as the strings' glissando is, D1073), none before its share of the time left
 *     before the note slid to (a slow drag a slow sweep), each a short pluck `db` under the struck notes left to its own decay; the note slid on to then plucked as usual, on its arrival (judged as before).
 *     The strings are one per letter (a harp's seven), each as the pedals stand: the accidental in force in the arrival's
 *     bar, else the key at that moment (fugue.ts keyAt: its signature).
 *   SLIDE over a second or a third: nothing to sweep: a fresh pluck.
 *   JOIN (thumb to thumb) and any slide: the new string plucked, the one before left ringing `ringS` (a harp's strings ring
 *     on unless damped), never stopped at the strike.
 *   Never a pitch slide, a portamento or a slur on the harp. The glissando's strings are the player's gesture, not notes of
 *     the score: they sound only when the thumb slides.
 */
import { couleFill } from "./glenn.ts";
import { MECH } from "./mechanics.ts";

export const HARP_GLISS = {
  /** The glissando's strings this far under the struck notes (dB): a sweep, lighter than a pluck. */
  db: -10,
  /** From this interval (semitones) up a glissando (a fourth); under it a fresh pluck. */
  fromSemis: 5,
  /** The strings spread over this share of the thumb's way to where the slide arrives (slideReach); the rest of it, the arrival's. */
  by: 0.85,
  /** None of them before its time: the sweep spread from its start to this long before the note slid to may sound (s: the earlier of its time and its window's opening). */
  leadS: 0.04,
  /** The strings the thumb passes between two of its moves spread over that time, at most this long (s)... */
  spreadMaxS: 0.04,
  /** ...each at least this far after the one before (s). */
  minGapS: 0.012,
  /** A glissando string's sounding time (s): its own decay within it, then let go. */
  stringS: 0.6,
  /** The string given way to (a join, a slide's departure) rings on this long (s) after the new pluck. */
  ringS: 0.8,
} as const;

/** D1124: the harp (FLUTE & HARP's recording). */
export const isHarp = (patch: { sample?: string } | null | undefined): boolean => patch?.sample === "seaHarp";
/** D1124: the harpist's gestures in force for this voice's patch (MECH.harpGliss, under Glenn's mechanics). */
export const harpNow = (patch: { sample?: string } | null | undefined): boolean => MECH.glenn && MECH.harpGliss && isHarp(patch);

/**
 * D1124: the strings a slide from `from` to `to` sweeps: those strictly between, in the order the hand travels, one per
 * letter, each `alter`ed as the pedals stand (semitones, by letter 0 C … 6 B). Under a fourth: none (a fresh pluck).
 */
export function harpGliss(from: { step: number; midi: number }, to: { step: number; midi: number }, alter: (letter: number) => number): number[] {
  if (Math.abs(to.midi - from.midi) < HARP_GLISS.fromSemis) return [];
  return couleFill(from, to, alter);
}

/**
 * D1124: how many of the glissando's `n` strings the hand has passed, the thumb `u` of its way (0 at the note slid from, 1 where
 * the game takes the slide as arrived and plucks the note: slide-rule.ts slideReach): the strings spread evenly over the first
 * `HARP_GLISS.by` of that way, so the last has sounded before the arrival.
 */
export function harpPassed(n: number, u: number): number {
  if (n <= 0 || !(u > 0)) return 0;
  return Math.min(n, Math.floor((u / HARP_GLISS.by) * n + 1e-9));
}

/**
 * D1124: how many of the `n` strings may have sounded by time `now`, the sweep begun at `t0` and to be over by `end` (s, one
 * clock): a slow drag's sweep spread over the time before the note slid to, not bunched as the thumb sets off; past `end`
 * (a late slide), all of them as the thumb passes them.
 */
export function harpDue(n: number, t0: number, end: number, now: number): number {
  if (n <= 0 || now < t0) return 0;
  if (!(end > t0) || now >= end) return n;
  // The first at once, the last at `end`.
  return n === 1 ? 1 : Math.min(n, 1 + Math.floor(((n - 1) * (now - t0)) / (end - t0) + 1e-9));
}

/** D1124: the onsets (s after now) of `n` strings passed between two moves `dtS` apart: spread over that time, each at least minGapS apart. */
export function harpSpread(n: number, dtS: number): number[] {
  if (n <= 0) return [];
  const span = Math.max(0, Math.min(HARP_GLISS.spreadMaxS, Number.isFinite(dtS) ? dtS : 0));
  const gap = Math.max(HARP_GLISS.minGapS, span / n);
  return Array.from({ length: n }, (_, k) => k * gap);
}
