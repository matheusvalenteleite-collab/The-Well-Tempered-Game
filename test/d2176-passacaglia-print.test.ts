/** D2176: the Passacaglia BWV 582 as the Bach-Gesellschaft print (Band 15) has it, at the places that were wrong. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type P = { id: string; voices: number[][][]; bars: { n: number; on: number }[]; ornaments: (string | number | null)[][] };
const p = (JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as P[]).find((x) => x.id === "bwv582")!;
const barOn = (n: number) => p.bars.find((b) => b.n === n)!.on;
const QUARTER = 1920;

test("bar 24: the left hand has C under the E flat, not the E flat twice", () => {
  const first = [0, 1, 2, 3].map((v) => p.voices[v].find((n) => n[0] === barOn(24))?.[2]);
  assert.deepEqual(first, [60, 51, 48, 36]);
});

test("bars 269-270: both held notes are trilled, and the lower one is tied into bar 271", () => {
  for (const [voice, midi] of [[1, 68], [2, 53]]) {
    assert.ok(p.voices[voice].some((n) => n[0] === barOn(269) && n[2] === midi && n[1] >= 6 * QUARTER), `the long note ${midi}`);
    assert.ok(p.ornaments.some((o) => o[0] === voice && o[1] === barOn(269) && o[2] === "T"), `voice ${voice}'s trill`);
  }
  assert.ok(!p.voices[2].some((n) => n[0] === barOn(271)), "the F is not struck again on the bar line");
});
