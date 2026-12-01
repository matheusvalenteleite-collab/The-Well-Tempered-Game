import type { LaneNote } from "./lanes.ts";

/**
 * D1171, D1221: THE RETURN GAUGE. During a long rest of the player's voice (the Mass's choruses above all), a thin ring in the
 * player's colour at the place where its next note will arrive (the playhead, at that note's height) fills with the music's own
 * clock and is full exactly as the note starts, then fades. No numbers, no words, no blinking (the standing rules).
 *
 * Pure: from the player's notes (one list, or two with TWO VOICES), the tick now and the ticks per second.
 */

/** Rests shorter than this (seconds) show nothing. */
export const GAUGE_MIN_S = 5;
/** The ring fades in over this long (s) as the rest starts, and out over this long once the note has arrived. */
export const GAUGE_FADE_IN_S = 0.4;
export const GAUGE_FADE_OUT_S = 0.35;
/** The ring's opacity while the entry is far, and in its last bar (a little brighter; a steady rise, never a blink). */
export const GAUGE_ALPHA_FAR = 0.72;
export const GAUGE_ALPHA_NEAR = 1;

export interface Gauge {
  /** The note the player comes back on. */
  next: LaneNote;
  /** 0..1, how full the ring is. */
  fill: number;
  /** 0..1, the ring's opacity (fade in, far/near, fade out). */
  alpha: number;
}

/** Index of the first note starting after `tick` (notes sorted by onset). */
function firstAfter(notes: readonly LaneNote[], tick: number): number {
  let lo = 0;
  let hi = notes.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (notes[m].on <= tick) lo = m + 1;
    else hi = m;
  }
  return lo;
}

/** The latest end of the notes before index `i` (a few looked back: a line's notes overlap little). */
function endBefore(notes: readonly LaneNote[], i: number): number {
  let end = -Infinity;
  for (let k = i - 1; k >= 0 && k >= i - 8; k--) end = Math.max(end, notes[k].on + notes[k].dur);
  return end;
}

/**
 * The gauge now, or null (a note sounding, a short rest, the piece over). `start` is where the piece's music starts (a rest
 * before the player's first note counts from there). `barTicks` for the last bar's brighter ring.
 */
export function restGauge(lists: readonly (readonly LaneNote[] | null | undefined)[], now: number, tps: number, barTicks: number, start = 0): Gauge | null {
  if (!(tps > 0)) return null;
  let best: Gauge | null = null;
  let resting = true;
  let arrived: Gauge | null = null;
  for (const notes of lists) {
    if (!notes || !notes.length) continue;
    const i = firstAfter(notes, now);
    // The note that started last (at or before now): sounding means no rest; just arrived after a long rest means the fade out.
    if (i > 0) {
      const cur = notes[i - 1];
      const prevEnd = Math.max(start, endBefore(notes, i - 1));
      if (now < cur.on + cur.dur && now - cur.on < GAUGE_FADE_OUT_S * tps && (cur.on - prevEnd) / tps >= GAUGE_MIN_S)
        arrived = { next: cur, fill: 1, alpha: GAUGE_ALPHA_NEAR * (1 - (now - cur.on) / (GAUGE_FADE_OUT_S * tps)) };
      if (endBefore(notes, i) > now) {
        resting = false;
        continue;
      }
    }
    if (i >= notes.length) continue;
    const next = notes[i];
    const from = Math.max(start, endBefore(notes, i));
    const len = next.on - from;
    if (len / tps < GAUGE_MIN_S || now < from) continue;
    const fill = Math.min(1, Math.max(0, (now - from) / len));
    const fadeIn = Math.min(1, (now - from) / (GAUGE_FADE_IN_S * tps));
    const near = next.on - now <= barTicks;
    const g = { next, fill, alpha: fadeIn * (near ? GAUGE_ALPHA_NEAR : GAUGE_ALPHA_FAR) };
    if (!best || next.on < best.next.on) best = g;
  }
  if (arrived) return arrived;
  return resting ? best : null;
}
