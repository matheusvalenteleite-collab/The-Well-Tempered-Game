/** D2177: the great organ fugues as the Bach-Gesellschaft print (Bands 15 and 38) has them, at the places that were wrong. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type P = { id: string; voices: number[][][]; bars: { n: number; on: number }[] };
const all = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as P[];
const SIXTEENTH = 480;
/** A line's notes in one bar, as [sixteenth in the bar, pitch, length in sixteenths]. */
const bar = (id: string, voice: number, n: number) => {
  const p = all.find((x) => x.id === id)!;
  const i = p.bars.findIndex((b) => b.n === n);
  const on = p.bars[i].on, end = p.bars[i + 1].on;
  return p.voices[voice].filter((x) => x[0] >= on && x[0] < end).map((x) => [(x[0] - on) / SIXTEENTH, x[2], x[1] / SIXTEENTH]);
};

test("BWV 542, bar 86: the tenor has its upbeat C after a crotchet B flat", () => {
  assert.deepEqual(bar("bwv542", 2, 86).slice(0, 3), [[0, 58, 4], [6, 60, 2], [8, 65, 2]]);
});

test("BWV 543: bar 19's tenor, bar 135's last left-hand note", () => {
  const all19 = [0, 1, 2, 3].map((v) => bar("bwv543-2", v, 19).map((x) => x[1]).join(" "));
  assert.ok(all19.some((t) => t.includes("60 59 60 56 57 60")), all19.join(" | "));
  const last = [0, 1, 2, 3].map((v) => bar("bwv543-2", v, 135).map((x) => x[1]));
  assert.ok(last.every((t) => !t.includes(50)), "no D3 in bar 135's left hand");
});

test("BWV 537: bars 64 and 121 as the print and the file have them", () => {
  const alto = bar("bwv537", 1, 64).map((x) => x[1]);
  assert.deepEqual(alto.slice(-3), [75, 74, 72]);
  assert.deepEqual(bar("bwv537", 0, 121).map((x) => x[1]).slice(-5), [75, 74, 72, 74, 77]);
});

test("BWV 578, bar 50: the subject's entry begins C G, not A G", () => {
  assert.deepEqual(bar("bwv578", 0, 50).slice(-2), [[8, 72, 4], [12, 79, 4]]);
});
