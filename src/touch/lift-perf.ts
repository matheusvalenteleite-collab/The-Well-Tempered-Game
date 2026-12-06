/**
 * LIFT STUDY, version D (the performer's lift: time and touch, no decibels; listening-page renders only, PERF.on false in the game).
 * At each subject entry, for the band's other voices (never a note added or dropped):
 *  (i) a note of another voice still sounding when the entry's first note strikes ends CLEAR_MS early (at most CLEAR_CAP of its length);
 *  (ii) in the entry's first bar the other voices' notes are shortened by DETACH_FRAC of their length (at most DETACH_MAX_MS);
 *  (iii) the entering band voice's first note sounds EARLY_MS early (its end where it was).
 * The player's own entries get (i) and (ii) only (their onset is the thumb's).
 */
import type { TouchFugue } from "./fugue.ts";
import { PERF } from "./player-lift.ts";
import type { SubjectCues } from "./subject-fx.ts";

export interface Head { voice: number; on: number; barEnd: number }
const heads = new WeakMap<SubjectCues, Head[]>();
export function headsOf(f: TouchFugue, cues: SubjectCues): Head[] {
  let h = heads.get(cues);
  if (!h) {
    h = [];
    for (const s of cues.notes.values()) {
      if (!s.head) continue;
      const i = f.bars.findIndex((b, k) => b.on <= s.on && (k + 1 >= f.bars.length || f.bars[k + 1].on > s.on));
      h.push({ voice: s.voice, on: s.on, barEnd: i >= 0 && i + 1 < f.bars.length ? f.bars[i + 1].on : s.on + f.tpq * 4 });
    }
    heads.set(cues, h);
  }
  return h;
}
/** For a band note of `voice` at tick `on` of `lenS` seconds: how much shorter it ends (cutS) and how much earlier it starts (earlyS). */
export function liftPerf(f: TouchFugue, cues: SubjectCues, timeAt: (t: number) => number, voice: number, on: number, lenS: number): { cutS: number; earlyS: number } {
  let cutS = 0, earlyS = 0;
  const t0 = timeAt(on);
  for (const e of headsOf(f, cues)) {
    if (e.voice === voice) {
      if (e.on === on) earlyS = PERF.earlyMs / 1000;
      continue;
    }
    if (on < e.on && t0 + lenS > timeAt(e.on)) cutS = Math.max(cutS, Math.min(PERF.clearMs / 1000, PERF.clearCap * lenS));
    else if (on >= e.on && on < e.barEnd) cutS = Math.max(cutS, Math.min(PERF.detachFrac * lenS, PERF.detachMaxMs / 1000));
  }
  return { cutS, earlyS };
}
