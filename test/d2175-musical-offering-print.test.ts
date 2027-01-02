/** D2175: the Musical Offering's notes as the Bach-Gesellschaft print (Band 31.2) has them, at the places that were wrong. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type P = { id: string; voices: number[][][]; bars: { n: number; on: number }[]; ornaments: (string | number)[][] };
const pieces = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as P[];
const STEP = 240; // a thirty-second

/** The pitch that starts in a voice at a place (in thirty-seconds) of a printed bar. */
const at = (id: string, voice: number, bar: number, place: number) => {
  const p = pieces.find((x) => x.id === `bwv1079-${id}`)!;
  const on = p.bars.find((b) => b.n === bar)!.on + place * STEP;
  return p.voices[voice].find((n) => n[0] === on)?.[2];
};

// piece, voice, bar, place, the print's note, what the file had
const PLACES: [string, number, number, number, number, number | undefined][] = [
  ["3d", 0, 4, 22, 76, 75], ["3d", 0, 10, 20, 76, 75], ["3d", 2, 25, 0, 51, undefined],
  ["4", 2, 72, 0, 40, 39],
  ["9", 0, 23, 28, 71, 70], ["9", 0, 53, 28, 71, 70],
  ["6", 0, 15, 0, 53, 54], ["6", 1, 17, 16, 57, 56],
  ["8a", 2, 5, 8, 54, 53], ["8a", 0, 17, 8, 73, 72],
  ["8b", 0, 44, 12, 69, 68], ["8b", 0, 205, 12, 69, 68], ["8b", 1, 128, 0, 69, 68], ["8b", 1, 156, 0, 68, 67], ["8b", 1, 167, 0, 67, 68],
  ["8c", 0, 7, 20, 74, 73], ["8c", 1, 7, 24, 67, 66],
  ["8d", 0, 67, 4, 72, 73], ["8d", 1, 77, 0, 56, 58],
];

test("D2175: the notes corrected from the print", () => {
  for (const [id, v, bar, place, want, was] of PLACES)
    assert.equal(at(id, v, bar, place), want, `${id} voice ${v} bar ${bar} at ${place}: the file had ${was}`);
});

test("D2175: trills keep the two closing notes the print writes out", () => {
  for (const [id, v, bar] of [["3b", 0, 2], ["3b", 1, 3], ["2", 0, 1], ["2", 2, 2], ["8a", 0, 6], ["8a", 1, 7]] as [string, number, number][]) {
    const from = id === "8a" ? 22 : 30;
    assert.ok(at(id, v, bar, from) !== undefined && at(id, v, bar, from + 1) !== undefined, `${id} voice ${v} bar ${bar}`);
  }
});

test("D2175: the first Allegro opens with the violin's upbeat", () => {
  const p = pieces.find((x) => x.id === "bwv1079-8b")!;
  assert.equal(p.voices[1][0][2], 67);
  assert.ok(p.voices[1][0][0] < p.voices[0][0][0] && p.voices[1][0][0] < p.voices[2][0][0]);
});
