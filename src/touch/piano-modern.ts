/**
 * D1881, A MODERN PIANIST'S TOUCH IN BACH (trial, MECH.pianoArtic, off by default: players hear no change until the owner chooses).
 *
 * On the PIANO sound only, the band's held lengths set by the texture's note values instead of D309's corpus table (practice.ts):
 *  - the running value (the shortest note sounding in any voice while the note lasts) joined, the key held a little into the next
 *    (finger legato; the overlap grows with the time between onsets, Repp 1995/1996, Jacobs & Bullock 1998);
 *  - a value longer than the running one let go: held PIANO_MODERN.larger of the time to the next note (a leap, a walking bass a
 *    little shorter; on the bar's first beat a little longer, the metre heard in the length); a repeated note a little over half;
 *  - a note of two beats or more held almost to the next (tenuto);
 *  - a reading's own staccato (a Busoni dot) kept as it is (the caller skips shapes already "detach" or "short");
 *  - "pedal" adds a discreet syncopated pedal on the longer values only (PIANO_MODERN.pedal.minIoiS or more to the next): such a
 *    note sounds on to the next onset, its dampers slower (Play.dampMul, D405's cap); never on the running value, where it would
 *    blur the lines (Schiff, "The pedal can do damage in Bach"), and never across a written rest.
 * Lengths and the dampers only: no note added or removed, no level changed.
 */
import type { OtherNote } from "./voice-mode.ts";

export type PianoArtic = "off" | "modern" | "pedal";

export const PIANO_MODERN = {
  /** The running value's overlap into the next note (s): min + k·IOI, at most max. */
  over: { min: 0.012, k: 0.05, max: 0.04 },
  /** A note up to this many times the running value counts as running (a dotted figure joined). */
  runTol: 1.5,
  /** Share of the IOI a longer value is held: a step, a leap (a fourth or more), the bass, a repeated note, on the bar's first beat. */
  larger: 0.65,
  leap: 0.55,
  bass: 0.58,
  repeat: 0.55,
  strong: 0.78,
  /** Two beats or longer: held this share of the IOI. */
  long: 0.93,
  /** A gap never shorter than this (s; else joined) nor longer than this share of the IOI. */
  minGapS: 0.035,
  maxGapShare: 0.5,
  /** "pedal": on a longer value (not the running one) whose IOI is at least minIoiS, a syncopated pedal: the note sounds on to the
   *  next onset (the pedal changed as the next key goes down, the running value's small overlap), its dampers this many times slower
   *  (D405 caps it at 1.8, 1.3 from C6). */
  pedal: { mul: 1.8, minIoiS: 0.3 },
} as const;

export interface ModernHold {
  hold: number;
  over: number;
  dampMul?: number;
  /** Before a written rest: the phrasing's own length kept (no pedal). */
  keep?: true;
}

export interface ModernOpts {
  mode: PianoArtic;
  /** Ticks per beat; a tick's place in its bar (0 on the bar's first beat). */
  beat: number;
  inBar: (tick: number) => number;
  /** Seconds per tick at a tick. */
  sptAt: (tick: number) => number;
  /** The lowest voice. */
  bass: number;
}

/**
 * Each note's held share (Shape.hold), its overlap (Shape.over) and, under "pedal", its dampers' slowing; null where the note is left
 * as the phrasing made it (the voice's last note). `score` is every note of the piece (the running value counts the player's too).
 */
export function modernHolds(notes: readonly OtherNote[], score: readonly OtherNote[], o: ModernOpts): (ModernHold | null)[] {
  if (o.mode === "off") return notes.map(() => null);
  const P = PIANO_MODERN;
  // The score's onsets sorted, each with the shortest note starting there.
  const byOn = new Map<number, number>();
  for (const s of score) byOn.set(s.on, Math.min(byOn.get(s.on) ?? Infinity, s.dur));
  const ons = [...byOn.keys()].sort((a, b) => a - b);
  const runningIn = (from: number, to: number) => {
    let lo = 0;
    let hi = ons.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (ons[m] < from) lo = m + 1;
      else hi = m;
    }
    let r = Infinity;
    for (let k = lo; k < ons.length && ons[k] < to; k++) r = Math.min(r, byOn.get(ons[k])!);
    return r;
  };
  // The next note of the same voice.
  const byVoice = new Map<number, number[]>();
  notes.forEach((n, i) => byVoice.set(n.voice, [...(byVoice.get(n.voice) ?? []), i]));
  const next = new Map<number, number>();
  for (const idx of byVoice.values()) {
    idx.sort((a, b) => notes[a].on - notes[b].on);
    for (let k = 0; k + 1 < idx.length; k++) {
      let m = k + 1;
      while (m < idx.length && notes[idx[m]].on === notes[idx[k]].on) m++;
      if (m < idx.length) next.set(idx[k], idx[m]);
    }
  }
  return notes.map((n, i) => {
    const j = next.get(i);
    if (j === undefined) return null;
    const after = notes[j];
    const ioiT = after.on - n.on;
    const ioi = ioiT * o.sptAt(n.on);
    // Before a written rest the phrasing's length is kept, and no pedal: the rest is heard.
    if (after.on > n.on + n.dur) return { hold: 1, over: 0, keep: true };
    const running = runningIn(n.on, after.on);
    const interval = Math.abs(after.midi - n.midi);
    const over = Math.min(P.over.max, P.over.min + P.over.k * ioi);
    if (interval > 0 && ioiT <= running * P.runTol + 1e-9) return { hold: ioiT / n.dur, over };
    // "pedal": a longer value sounds on to the next onset under a syncopated pedal (never the running value: no blur in the runs).
    if (o.mode === "pedal" && ioi >= P.pedal.minIoiS) return { hold: ioiT / n.dur, over, dampMul: P.pedal.mul };
    let share: number;
    if (ioiT >= 2 * o.beat) share = P.long;
    else if (interval === 0) share = P.repeat;
    else if (n.voice === o.bass) share = P.bass;
    else if (interval >= 5) share = P.leap;
    else share = P.larger;
    if (interval !== 0 && ioiT < 2 * o.beat && o.inBar(n.on) === 0) share = Math.max(share, P.strong);
    let gap = (1 - share) * ioi;
    if (gap < P.minGapS) return { hold: ioiT / n.dur, over: 0 };
    gap = Math.min(gap, P.maxGapShare * ioi);
    return { hold: ((1 - gap / ioi) * ioiT) / n.dur, over: 0 };
  });
}
