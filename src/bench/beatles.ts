/**
 * D1261, ABBEY ROAD AS "THE BEATLES PLAYING BACH" (developer view only, OFF for every player; the owner, 1 Dec 2026, "choose best").
 * The line-up chosen on D1260's four questions: George's guitar (the Gretsch, left) on the top voice in place of the Moog (a quartet
 * of four men; the Moog stays today's); John's electric guitar second (right, a little crunch); the ROCK PIANO on the tenor in place
 * of the Hammond (its percussive onset sounds a tenor line, the weak seat of the inner-voices audit; a Beatles instrument, Paul's and
 * George Martin's); Paul's bass with its long notes held (the double bass's hold, D1095, which the owner chose, D1103). The trumpet
 * stays on five voices. On only on an unlocked device whose BEATLES switch is on; the page reloads. Notes none added.
 */
import { BAND_CHAINS } from "../touch/band-fx.ts";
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
/**
 * The two lanes the line-up adds (John's hollow-body guitar right with a little crunch; the piano a little right). They take the place
 * of the Moog's and the organ's lanes, which the line-up does not use: the band's chain stays within CHAIN_CAP (D540).
 */
export const BEATLES_LANES = {
  john: [{ kind: "eq", bands: [{ type: "peaking", hz: 1200, db: 2.5, q: 0.9 }, { type: "lowpass", hz: 5200, q: 0.7 }] }, { kind: "tape", drive: 1.9 }, { kind: "place", pan: 0.7 }],
  keys: [{ kind: "tape", drive: 1.3, rolloff: 7500 }, { kind: "place", pan: 0.25 }],
} as const;
/** The mix trim (1.5 dB down) that keeps the band at today's loudness. */
export const BEATLES_TRIM = 10 ** (-1.5 / 20);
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
      // The band as loud as today's on a phone (measured over five pieces, whole: +0.4 to +2.2 LU, mean 1.5; D1261).
      if (ab.gain !== undefined) ab.gain *= BEATLES_TRIM;
      if (ab.phoneGain !== undefined) ab.phoneGain *= BEATLES_TRIM;
      const lanes = BAND_CHAINS.abbeyRoad.lanes as Record<string, unknown>;
      delete lanes.moog;
      delete lanes.organ;
      Object.assign(lanes, BEATLES_LANES);
      // The pieces with seats of their own (the many-voice pieces, I/4's five): the same players in the same seats.
      const as: Record<string, string> = { a2Moog: "a2Guitar", a2Guitar: "a3John", a2Hammond: "a3Keys", a2Bass: "a3Bass" };
      if (ab.pieces) {
        ab.pieces = Object.fromEntries(
          Object.entries(ab.pieces).map(([id, byCount]) => [id, Object.fromEntries(Object.entries(byCount).map(([n, slots]) => [n, (slots as readonly Slot[]).map((sl): Slot => [(as[sl[0]] ?? sl[0]) as Slot[0], ...sl.slice(1)] as unknown as Slot)]))]),
        ) as typeof ab.pieces;
        // I/4's five voices (John 8.3 and the bass 8.3 LU under the loudest voice alone in today's band, as long: D645's 6): John +8.5 dB, the piano +3.5, the bass +5.
        if (ab.pieces.wtc1f04?.[5]) ab.pieces = { ...ab.pieces, wtc1f04: { 5: [["a2Guitar", 0], ["a2Trumpet", 0], ["a3John", 0, 2.7], ["a3Keys", 0, 1.5], ["a3Bass", 0, 1.78]] } };
      }
    }
  }
  return on;
}
