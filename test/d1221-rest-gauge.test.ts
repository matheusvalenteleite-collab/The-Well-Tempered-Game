/**
 * D1171, D1221: the return gauge (rest-gauge.ts): during a rest of the player's voice of 5 s or more, a ring that fills with the
 * music's clock and is full as the next note starts; nothing for a short rest or while a note sounds. D1220: the band's subject
 * notes drawn in a second pass, over every other band note (MusicBox.tsx).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restGauge, GAUGE_MIN_S, GAUGE_ALPHA_FAR, GAUGE_ALPHA_NEAR } from "../src/touch/rest-gauge.ts";
import type { LaneNote } from "../src/touch/lanes.ts";

const tps = 480; // one quarter a second at 480 ticks a quarter
const bar = 2 * 480; // a bar of two quarters
const note = (on: number, dur: number): LaneNote => ({ on, dur, midi: 60, step: 28, long: false, state: "pending" }) as unknown as LaneNote;
// A note, a rest of 8 s (8 quarters), a note; then a rest of 2 s and a note.
const notes = [note(0, 480), note(480 + 8 * 480, 480), note(480 + 9 * 480 + 2 * 480, 480)];

test("D1221: no gauge while a note sounds", () => {
  assert.equal(restGauge([notes], 100, tps, bar), null);
});

test("D1221: a long rest fills from its start to the next note", () => {
  const from = 480;
  const to = notes[1].on;
  const mid = restGauge([notes], (from + to) / 2, tps, bar)!;
  assert.ok(mid, "a gauge in the rest");
  assert.equal(mid.next, notes[1]);
  assert.ok(Math.abs(mid.fill - 0.5) < 1e-9);
  assert.equal(mid.alpha, GAUGE_ALPHA_FAR, "faint while the entry is more than a bar away");
  const late = restGauge([notes], to - 100, tps, bar)!;
  assert.equal(late.alpha, GAUGE_ALPHA_NEAR, "brighter in the last bar");
  assert.ok(late.fill > 0.97 && late.fill < 1);
  const begun = restGauge([notes], from + 10, tps, bar)!;
  assert.ok(begun.alpha < GAUGE_ALPHA_FAR, "fading in as the rest starts");
});

test("D1221: the ring full as the note arrives, then gone", () => {
  const at = restGauge([notes], notes[1].on + 10, tps, bar)!;
  assert.equal(at.fill, 1);
  assert.ok(at.alpha > 0 && at.alpha < GAUGE_ALPHA_NEAR);
  assert.equal(restGauge([notes], notes[1].on + 300, tps, bar), null);
});

test("D1221: a short rest shows nothing", () => {
  assert.ok((notes[2].on - (notes[1].on + 480)) / tps < GAUGE_MIN_S);
  assert.equal(restGauge([notes], notes[1].on + 480 + 200, tps, bar), null);
});

test("D1221: before the player's first note, the rest counts from the music's start", () => {
  const late = [note(10 * 480, 480)];
  const g = restGauge([late], 5 * 480, tps, bar)!;
  assert.ok(Math.abs(g.fill - 0.5) < 1e-9);
  assert.equal(restGauge([late], -200, tps, bar), null, "nothing in the count-in");
});

test("D1221: with two voices played, only while both rest, toward the earlier return", () => {
  const other = [note(0, 480), note(480 + 6 * 480, 480)];
  const g = restGauge([notes, other], 3 * 480, tps, bar)!;
  assert.equal(g.next, other[1]);
  const busy = [note(0, 20 * 480)];
  assert.equal(restGauge([notes, busy], 3 * 480, tps, bar), null);
});

test("D1220: the band's subject notes are drawn in a second pass, after every other band note", () => {
  const src = readFileSync(new URL("../src/touch/MusicBox.tsx", import.meta.url), "utf8");
  const loop = src.indexOf("for (let pass = 0; pass < 2; pass++)");
  assert.ok(loop > 0, "two passes over the band's notes");
  const defer = src.indexOf("subjectLater.push(oi)", loop);
  const subjectDraw = src.indexOf('spans![si].form !== "counter") {\n      g.globalAlpha = 1;', loop);
  assert.ok(defer > loop && subjectDraw > defer, "the subject's notes deferred in the first pass, drawn in the second");
  const players = src.indexOf("for (const [pv, pnotes] of played) {", loop);
  assert.ok(players > subjectDraw, "the player's notes still drawn after the band's subject");
});
