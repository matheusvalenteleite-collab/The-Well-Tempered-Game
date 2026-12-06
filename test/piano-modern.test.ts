/**
 * D1881, A MODERN PIANIST'S TOUCH (trial, MECH.pianoArtic off by default): the running value joined, longer values let go,
 * the pedal only on the longer values of 300 ms or more, never the running value; lengths and dampers only.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { modernHolds, PIANO_MODERN } from "../src/touch/piano-modern.ts";
import { MECH_DEFAULTS } from "../src/bench/mechanics.ts";
import type { OtherNote } from "../src/touch/voice-mode.ts";

const Q = 480;
const n = (voice: number, on: number, dur: number, midi: number): OtherNote => ({ voice, on, dur, midi, step: 0 });
// Upper voice: running semiquavers by step; lower voice (the bass): quavers by step, a leap, then a repeated note.
const upper = Array.from({ length: 12 }, (_, k) => n(0, (k * Q) / 4, Q / 4, 72 + (k % 2)));
const lower = [n(1, 0, Q / 2, 48), n(1, Q / 2, Q / 2, 50), n(1, Q, Q / 2, 55), n(1, (3 * Q) / 2, Q / 2, 55), n(1, 2 * Q, Q, 53)];
const notes = [...upper, ...lower];
const opts = { beat: Q, inBar: (t: number) => t % (4 * Q), sptAt: () => 1 / Q, bass: 1 };

test("off by default, and off changes nothing", () => {
  assert.equal(MECH_DEFAULTS.pianoArtic, "off");
  assert.ok(modernHolds(notes, notes, { ...opts, mode: "off" }).every((m) => m === null));
});

test("modern: the running value joined with an overlap, the larger value let go", () => {
  const m = modernHolds(notes, notes, { ...opts, mode: "modern" });
  const s = m[1]!;
  assert.equal(s.hold, 1);
  assert.ok(s.over >= PIANO_MODERN.over.min && s.over <= PIANO_MODERN.over.max);
  // The bass's quaver on the bar's first beat held the strong share; the next (a step) the bass's share; the leap the bass's; the repeat its own.
  const b = (i: number) => m[upper.length + i]!;
  assert.ok(Math.abs(b(0).hold - PIANO_MODERN.strong) < 1e-9);
  assert.ok(Math.abs(b(1).hold - PIANO_MODERN.bass) < 1e-9);
  assert.ok(Math.abs(b(2).hold - PIANO_MODERN.repeat) < 1e-9);
  assert.equal(b(0).over, 0);
  // The voice's last note left to the phrasing; no pedal in "modern".
  assert.equal(m[upper.length - 1], null);
  assert.ok(m.every((x) => !x || x.dampMul === undefined));
});

test("pedal: only on notes of 300 ms or longer, never on the running semiquavers", () => {
  const m = modernHolds(notes, notes, { ...opts, mode: "pedal" });
  assert.equal(m[1]!.dampMul, undefined);
  assert.equal(m[upper.length]!.dampMul, PIANO_MODERN.pedal.mul);
  // The pedalled note sounds on to the next onset (a syncopated pedal), not let go.
  assert.equal(m[upper.length]!.hold, 1);
  assert.ok(m[upper.length]!.over > 0);
  // Slow running semiquavers (over 300 ms each, as in WTC I's C major fugue) still get no pedal.
  const slow = modernHolds(notes, notes, { ...opts, mode: "pedal", sptAt: () => 1.4 / Q });
  assert.equal(slow[1]!.dampMul, undefined);
});
