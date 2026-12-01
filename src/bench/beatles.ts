/**
 * D1261, ABBEY ROAD AS "THE BEATLES PLAYING BACH" (developer view only, OFF for every player; the owner, 1 Dec 2026, "choose best").
 * The line-up chosen on D1260's four questions: George's guitar (the Gretsch, left) on the top voice in place of the Moog (a quartet
 * of four men; the Moog stays today's); John's electric guitar second (right, a little crunch); the ROCK PIANO on the tenor in place
 * of the Hammond (its percussive onset sounds a tenor line, the weak seat of the inner-voices audit; a Beatles instrument, Paul's and
 * George Martin's); Paul's bass with its long notes held (the double bass's hold, D1095, which the owner chose, D1103). The trumpet
 * stays on five voices. On only on an unlocked device whose BEATLES switch is on; the page reloads. Notes none added.
 */
import { PRESETS } from "../touch/sound/presets.ts";
import type { Slot } from "../touch/sound/presets.ts";
import { unlocked } from "./unlock.ts";

export const BEATLES_KEY = "tg-beatles-v1";
export function beatlesStored(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(BEATLES_KEY) === "on";
  } catch {
    return false;
  }
}
export function saveBeatles(on: boolean) {
  try {
    if (on) localStorage.setItem(BEATLES_KEY, "on");
    else localStorage.removeItem(BEATLES_KEY);
  } catch {
    /* this visit only */
  }
}
/** The Beatles' line-up by voice count (top voice first). */
export const BEATLES_BY: Readonly<Record<number, readonly Slot[]>> = {
  1: [["a2Guitar", 0]],
  2: [["a2Guitar", 0], ["a3Bass", 0]],
  3: [["a2Guitar", 0], ["a3John", 0], ["a3Bass", 0]],
  4: [["a2Guitar", 0], ["a3John", 0], ["a3Keys", 0, 1.2], ["a3Bass", 0]],
  5: [["a2Guitar", 0], ["a3John", 0], ["a2Trumpet", 0], ["a3Keys", 0], ["a3Bass", 0]],
};
/** At the page's start: ABBEY ROAD's line-up replaced on an unlocked device whose switch is on. Returns whether it is. */
export function applyBeatles(): boolean {
  const on = unlocked() && beatlesStored();
  if (on) {
    const ab = PRESETS.find((p) => p.id === "abbeyRoad");
    if (ab) {
      ab.by = BEATLES_BY;
      // The pieces with seats of their own (the many-voice pieces, I/4's five): the same players in the same seats.
      const as: Record<string, string> = { a2Moog: "a2Guitar", a2Guitar: "a3John", a2Hammond: "a3Keys", a2Bass: "a3Bass" };
      if (ab.pieces) {
        ab.pieces = Object.fromEntries(
          Object.entries(ab.pieces).map(([id, byCount]) => [id, Object.fromEntries(Object.entries(byCount).map(([n, slots]) => [n, (slots as readonly Slot[]).map((sl): Slot => [(as[sl[0]] ?? sl[0]) as Slot[0], ...sl.slice(1)] as unknown as Slot)]))]),
        ) as typeof ab.pieces;
      }
    }
  }
  return on;
}
