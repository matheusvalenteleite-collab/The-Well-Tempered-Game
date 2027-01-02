/** D2178: the Toccata and Fugue in F as the Bach-Gesellschaft print (Band 15) has it, at places that were wrong. */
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

test("BWV 540, the Toccata's runs as printed", () => {
  assert.deepEqual(pitches("bwv540-1", 2, 120), [57, 55, 57, 52, 53, 50]);
  assert.deepEqual(pitches("bwv540-1", 2, 393), [62, 59, 55, 59, 52, 55]);
  assert.deepEqual(pitches("bwv540-1", 3, 139), [52, 50, 52, 48, 55, 52]);
  assert.deepEqual(pitches("bwv540-1", 3, 192), [43, 46, 43, 50, 46]);
  assert.deepEqual(pitches("bwv540-1", 3, 433), [46, 44, 46, 43, 49, 46]);
});

test("BWV 540, the Fugue: bar 21 opens on C, bar 122 has G over B natural", () => {
  assert.equal(pitches("bwv540-2", 0, 21)[0], 72);
  assert.ok(pitches("bwv540-2", 0, 122).includes(79));
  assert.ok(pitches("bwv540-2", 2, 122).includes(59));
});

test("BWV 540, the Fugue's signs: the hooked shakes, and none in bar 169", () => {
  const p = piece("bwv540-2");
  const signs = p.ornaments.map((o) => `${p.bars.filter((b) => b.on <= o[1]).at(-1)!.n}${o[2]}`);
  for (const s of ["3M", "5DR", "8M", "10DR", "43D", "54W", "142W"]) assert.ok(signs.includes(s), `${s} in ${signs.join(" ")}`);
  assert.ok(!signs.some((s) => s.startsWith("169")));
});
