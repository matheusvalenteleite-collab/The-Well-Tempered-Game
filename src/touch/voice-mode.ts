/**
 * Playing a voice (D160; D167; D169): the player plays one voice of a piece (a fugue's voice, a
 * prelude's hand) while the others play by themselves around it, from a chosen point in the piece to
 * its end. The point is a share of the piece (0 to 99%), taken back to the start of its bar; the
 * count-in is the four beats before it.
 */
import { preludeExcluded } from "./prelude-plan.ts";
import { barAt, barStart, countInStart, beatOf, type TouchFugue, entryShape, everyNote } from "./fugue.ts";
import { laneNotes, type LaneNote } from "./lanes.ts";
import type { Span } from "./box-fx.ts";

export interface Level {
  voice: number;
  notes: LaneNote[];
  /** From the count-in (four beats before the starting bar) to a beat past the end. */
  start: number;
  end: number;
  /** The tick play starts at (a bar's start), and of the voice's first note from there. */
  from: number;
  first: number;
}

/** The start of the bar at a share of the piece (0 to 0.99). */
export function startTick(f: TouchFugue, share: number): number {
  // From the beginning: the very first note (an upbeat before bar 1 included; D184).
  if (share <= 0) return 0;
  return barStart(f, barAt(f, Math.max(0, Math.min(0.99, share)) * f.length));
}

/**
 * D864: lines not offered because they are dull to play (the owner: "we should avoid making those boring bass lines
 * playable, and focus on the fun ones; it's best to avoid offering a boring line"). From the boring-lines audit: no
 * subject entries, and a dullness beyond every WTC fugue voice or 40% repeated pitches. They still sound, by the game.
 */
export const DULL_VOICES: Readonly<Record<string, readonly number[]>> = {
  "bwv998-1": [1], // the Prelude's left hand: 0.5 notes a second, mostly long notes and rests
  "bwv1065-2": [1, 3, 5, 7], // the four harpsichords' left hands: 66-77% repeated pitches
  "bwv54-1": [2, 3, 5], // the violas' and the continuo's throbbing quavers: 57-62% repeated pitches
  "bwv1063-2": [1], // Harpsichord I's left hand: 53% repeated pitches
  // D964: the Musical Offering's (the yardstick on the new pieces): canon 3b's bass, the royal theme in long notes as a
  // cantus firmus (0.59 notes a second); the trio sonata's slow movements' continuo, throbbing (the Largo's 39% repeated
  // pitches; the Andante's bars repeating the bar before, 17%, and made of their first half twice, 17%).
  "bwv1079-3b": [2],
  "bwv1079-8a": [2],
  "bwv1079-8c": [2],
};

/** The voices that still sing from a tick on. */
export function voicesFrom(f: TouchFugue, from: number): number[] {
  // D340: only the voices the piece offers (the concerto's two solo violins); D864: never a dull one.
  // D881: and a planned prelude's voices it does not offer (prelude-plan.ts).
  const dull = [...(DULL_VOICES[f.id] ?? []), ...preludeExcluded(f.id, f.voices.length)];
  return f.voices.map((_, v) => v).filter((v) => (!f.playable || f.playable.includes(v)) && !dull.includes(v) && f.voices[v].some(([on]) => on >= from));
}

export function level(f: TouchFugue, voice: number, from: number): Level {
  const raw = f.voices[voice].filter(([on]) => on >= from);
  if (!raw.length) throw new Error(`voice ${voice} of ${f.id} is silent from ${from}`);
  const beat = beatOf(f).ticks;
  const notes = laneNotes(raw, beat, voice);
  return {
    voice,
    notes,
    start: countInStart(f, from),
    end: f.length + beat,
    from,
    first: raw[0][0],
  };
}

/** A note of a voice the player does not play. */
export interface OtherNote {
  on: number;
  dur: number;
  midi: number;
  step: number;
  voice: number;
  /** D363: a band-only voice's note (TouchFugue.bandVoices), `voice` its parent's: the band's whoever plays the parent. */
  band?: true;
  /** D1088: a doubling instrument's note (BandVoice.as): its seat in the piece's line-up, its gain; `pan` where several are merged into one (proto-game.ts mergeDoublings). */
  as?: { seat: number; gain: number; pan?: number };
  /** D2092: the voices a merged doubling (mergeDoublings) sounds with, where they are more than `voice`. */
  with?: number[];
  /** D1102: a band-only note's own ornament signs (BandVoice.orn). */
  orn?: string;
  /** D1292: begun before the run's start tick and still sounding there: sounded from the start tick for what is left of it (LISTEN's jumps). */
  carried?: true;
}

/**
 * The other voices' notes from a tick on, to play by themselves (D167). D363: with the band-only
 * voices' notes, every one (the played voice's divisi too), each as its parent voice (`band` set):
 * whoever filters the band by the voices played keeps them.
 */
export function accompaniment(f: TouchFugue, from: number, played: number, carry = false): OtherNote[] {
  const out: OtherNote[] = [];
  // D1292: with `carry`, a note begun before `from` and sounding past it is kept, from `from` for what is left of it (no ornament: its
  // signs belong to its onset). Only LISTEN asks it (Options.carry); every other run starts with the notes begun at or after `from`.
  const held = (on: number, dur: number) => carry && on < from && on + dur > from;
  f.voices.forEach((notes, v) => {
    if (v === played) return;
    for (const [on, dur, midi, step] of notes) {
      if (on >= from) out.push({ on, dur, midi, step, voice: v });
      else if (held(on, dur)) out.push({ on: from, dur: on + dur - from, midi, step, voice: v, carried: true });
    }
  });
  for (const b of f.bandVoices ?? []) {
    const orn = b.orn ? new Map(b.orn.map(([on, midi, signs]) => [`${on}:${midi}`, signs])) : null;
    for (const [on, dur, midi, step] of b.notes) {
      if (on < from) {
        if (held(on, dur)) out.push({ on: from, dur: on + dur - from, midi, step, voice: b.of, band: true, carried: true, ...(b.as ? { as: b.as } : {}) });
        continue;
      }
      const signs = orn?.get(`${on}:${midi}`);
      out.push({ on, dur, midi, step, voice: b.of, band: true, ...(b.as ? { as: b.as } : {}), ...(signs ? { orn: signs } : {}) });
    }
  }
  return out.sort((a, b) => a.on - b.on);
}


/** Every note of the piece, as the music box draws it: the steps' range, for one fixed ladder. */
export function stepRange(f: TouchFugue): { lo: number; hi: number } {
  let lo = Infinity;
  let hi = -Infinity;
  for (const n of everyNote(f)) (lo = Math.min(lo, n[3])), (hi = Math.max(hi, n[3]));
  return { lo, hi };
}

/** The subject's notes, as "voice:onset", and each entry's first note (D174: the music box marks them). */
export function subjectMarks(f: TouchFugue): { subject: Set<string>; entries: { voice: number; on: number; step: number }[] } {
  const subject = new Set<string>();
  const entries: { voice: number; on: number; step: number }[] = [];
  for (const e of f.entries) {
    for (const [on] of e.notes) subject.add(`${e.voice}:${on}`);
    const first = f.voices[e.voice].find((n) => n[0] === e.on);
    if (first) entries.push({ voice: e.voice, on: e.on, step: first[3] });
  }
  return { subject, entries };
}

/** D186: each entry whole, for the box to draw (its notes as staff steps, the top of a chord). */
export function entrySpans(f: TouchFugue): Span[] {
  const stepsOf = (voice: number) => {
    const steps = new Map<number, number>();
    for (const [on, , , step] of f.voices[voice]) steps.set(on, Math.max(step, steps.get(on) ?? -Infinity));
    return steps;
  };
  // D493: a fugue of several subjects numbers them all, the first too (its flags read SUBJECT 1, 2, 3).
  const multi = f.entries.some((e) => e.theme);
  const entries: Span[] = f.entries.map((e) => {
    const steps = stepsOf(e.voice);
    const seen = new Set<number>();
    const path = e.notes.filter(([on]) => steps.has(on) && !seen.has(on) && (seen.add(on), true)).map(([on, dur]) => ({ on, dur, step: steps.get(on)! }));
    return { voice: e.voice, on: e.on, end: e.end, form: e.form, key: e.key, path, shape: entryShape(e), theme: e.theme ?? (multi ? 1 : undefined), inverted: e.inverted, scale: e.scale };
  });
  // D194: the countersubjects, drawn beside their entries (silver).
  const counters: Span[] = (f.countersubject ?? []).map((c) => {
    const path = f.voices[c.voice]
      .filter(([on]) => on >= c.on && on < c.end)
      .filter(([on], i, a) => !(i > 0 && a[i - 1][0] === on))
      .map(([on, dur, , step]) => ({ on, dur, step }));
    return { voice: c.voice, on: c.on, end: c.end, form: "counter", key: f.entries[c.entry]?.key ?? f.key, path };
  });
  return [...entries, ...counters.filter((c) => c.path.length)];
}
