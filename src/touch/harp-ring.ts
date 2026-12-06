/**
 * D1880, THE HARPIST'S DAMPING (trial; MECH.harpRing, off for every player until the owner has listened). How a harpist lets a
 * Bach line ring and where they stop it (docs/reports/INSTRUMENT-NEXT.md): a harp string is not stopped at its written end; it rings
 * until a hand stops it, and the harpist stops it where it would blur the harmony: a string a step away from a new note (Sherman,
 * "Bach to the Basics", Harp Column, Mar-Apr 2024: single-finger muffles in stepwise lines, open-hand muffles at a change of harmony;
 * Salzedo, Modern Study of the Harp, 1921: sounds that would clash with the next harmony muffled at once), and a string struck again
 * (re-plucking a sounding string stops it: Mills, "Writing for the Harp in the Orchestra", NZSO). A leap, a broken chord, leaves the
 * strings ringing together. Only how long each band note sounds changes: never a note added, never its loudness.
 *   "clash": each note rings on past its written end, at most a beat more, until a note a semitone or a tone away (any octave, any
 *            voice) or the same string is struck; a note before a rest stops at its written end (a fugue's rests heard).
 *   "resonant": as "clash", up to two beats, and through a rest too (Salzedo's laissez vibrer: a rest on a harp part often rings).
 */
import type { TouchFugue } from "./fugue.ts";

export type HarpRing = "off" | "clash" | "resonant";

/** The band's notes' sounding ends (ticks), "voice:on" → end, where a harpist's ring takes the note past its written end. */
export function harpRingEnds(f: TouchFugue, how: HarpRing): Map<string, number> {
  const out = new Map<string, number>();
  if (how === "off") return out;
  const cap = (how === "resonant" ? 2 : 1) * f.tpq;
  // Every onset of the piece, in time, for the clash scan.
  const all = f.voices.flatMap((v) => v.map(([on, , midi]) => [on, midi] as [number, number])).sort((a, b) => a[0] - b[0]);
  const firstAtOrAfter = (t: number) => {
    let lo = 0;
    let hi = all.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (all[m][0] < t) lo = m + 1;
      else hi = m;
    }
    return lo;
  };
  f.voices.forEach((v, vi) => {
    v.forEach(([on, dur, midi], i) => {
      const end = on + dur;
      const nx = v[i + 1];
      if (how === "clash" && (!nx || nx[0] > end)) return; // a rest after it: stopped as written
      let to = end + cap;
      for (let k = firstAtOrAfter(end); k < all.length && all[k][0] < to; k++) {
        const [o, m] = all[k];
        const pc = Math.abs(m - midi) % 12;
        if (m === midi || pc === 1 || pc === 2 || pc === 10 || pc === 11) {
          to = o;
          break;
        }
      }
      if (to > end) out.set(`${vi}:${on}`, to);
    });
  });
  return out;
}

/** D1880: a ringing harp string stopped by a hand laid on it (Salzedo: "instantaneously"): its release's time constant, s (the recording's held-note release is 0.25). */
export const HARP_DAMP_TAU = 0.05;
