/** D2179: the Prelude and Fugue in A, BWV 536, as the Bach-Gesellschaft print (Band 15) has it, where the typed file slipped. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type P = { id: string; voices: number[][][]; bars: { n: number; on: number }[]; ornaments: [number, number, string, unknown][] };
const all = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as P[];
const piece = (id: string) => all.find((x) => x.id === id)!;
/** A line's pitches in one bar, in order. */
const pitches = (id: string, voice: number, n: number) => {
  const p = piece(id);
  const i = p.bars.findIndex((b) => b.n === n);
  const on = p.bars[i].on, end = p.bars[i + 1].on;
  return p.voices[voice].filter((x) => x[0] >= on && x[0] < end).map((x) => x[2]);
};

/** Every note of the piece that starts at `at` sixteenths into bar `n`, as [pitch, length in sixteenths], all lines together. */
const sounding = (id: string, n: number, at: number) => {
  const p = piece(id) as P & { bandVoices?: { notes: number[][]; as?: unknown }[] };
  const on = p.bars.find((b) => b.n === n)!.on + at * 480;
  return [...p.voices, ...(p.bandVoices ?? []).filter((b) => !b.as).map((b) => b.notes)].flat().filter((x) => x[0] === on).map((x) => `${x[2]}:${x[1] / 480}`);
};

test("BWV 536 Prelude, bar 30: E, then D dotted, then D", () => {
  assert.ok(sounding("bwv536-1", 30, 11).includes("76:1"));
  assert.ok(sounding("bwv536-1", 30, 12).includes("74:3"));
  assert.ok(sounding("bwv536-1", 30, 15).includes("74:1"));
});

test("BWV 536 Fugue: bar 29 opens on F sharp in the left hand, bar 177 has no low E there", () => {
  assert.equal(pitches("bwv536-2", 2, 29)[0], 54);
  assert.ok(!sounding("bwv536-2", 177, 0).includes("52:4"));
});

test("BWV 536 Fugue: the print's four signs", () => {
  const p = piece("bwv536-2");
  assert.deepEqual(p.ornaments.map((o) => `${p.bars.filter((b) => b.on <= o[1]).at(-1)!.n}${o[2]}`).sort(), ["114W", "88W", "96T", "96T"]);
});
