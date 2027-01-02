/**
 * D2117-D2119: English Suite 1 (BWV 806) as the print has it (Bach-Gesellschaft vol. 13.2, pp. 3-15): its voices (`VOICES_READ`, tools/touch/suite-voices.ts), its
 * Bourrées joined with the return of the first (`DA_CAPO`), their first ending, its cadences. The notes and signs are test/d2096-print-edits.test.ts's.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, MORE_INDEX, signatureKeyAt, type TouchNote } from "../src/touch/fugue.ts";
import { sectionsOf } from "../src/bench/listen.ts";
import { build, SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;

test("the Prelude, Allemande and Sarabande are in four voices, the Courantes and their Doubles in three; the thin inner lines are not offered", () => {
  assert.deepEqual([1, 2, 7, 3, 4, 5, 6].map((n) => of(`bwv806-${n}`).voices.length), [4, 4, 4, 3, 3, 3, 3]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 10].map((n) => of(`bwv806-${n}`).playable), [[0, 3], [0, 3], [0, 1, 2], [0, 2], [0, 2], [0, 2], [0, 1, 3], [0, 1], [0, 1]]);
});

const f = of("bwv806-8");
const spec = (id: string) => build(SPECS.find((s) => s.id === id)!).f;
const [one, two] = [spec("bwv806-8"), spec("bwv806-9")];
const all = (g: { voices: unknown[][]; bandVoices?: { notes: unknown[] }[] }, at = 0) =>
  [...g.voices.flat(), ...(g.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => n as TouchNote).map((n) => [n[0] + at, n[1], n[2]].join(":"));

test("Bourrée I, Bourrée II, Bourrée I again are one piece: every note of each, none added", () => {
  const [II, again] = sectionsOf(f).slice(1).map((s) => f.sections!.find((q) => q.name === s.name)!.from);
  assert.deepEqual(all(f as never).sort(), [...all(one as never), ...all(two as never, II), ...all(one as never, again)].sort());
  assert.deepEqual(sectionsOf(f).map((s) => s.name), ["BOURRÉE I", "BOURRÉE II", "BOURRÉE I AGAIN"]);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 133 }, (_, i) => i));
  for (let i = 2; i < f.bars.length; i++) assert.equal(f.bars[i].on - f.bars[i - 1].on, f.barTicks);
  assert.deepEqual([0, II, again].map((t) => signatureKeyAt(f, t)), ["A", "a", "A"]);
  assert.deepEqual(MORE_INDEX.map(([id]) => id).filter((id) => id.startsWith("bwv806-")), [1, 2, 3, 4, 5, 6, 7, 8, 10].map((n) => `bwv806-${n}`));
  assert.match(fugueById("bwv806-10").title, /Gigue/);
});

test("a first ending: Bourrée I's first half alone; every other half of the suite ends alike both times", () => {
  const first = (id: string) => (of(id).repeats ?? []).map((r) => r.first?.voices.map((v) => v.map((n) => (n as TouchNote)[2])) ?? null);
  assert.deepEqual(first("bwv806-8"), [[[64], [52, 51, 54, 52, 56, 54]], null, null, null]);
  for (const n of [2, 3, 4, 5, 6, 7, 10]) assert.deepEqual(first(`bwv806-${n}`), [null, null]);
});

test("the cadences are the ones read", () => {
  const said = (id: string) => of(id).cadences.map((c) => `${c.bar}${c.key} ${c.kind}`);
  assert.deepEqual(said("bwv806-1"), ["9E perfect", "15f# deceptive", "16f# perfect", "35A perfect"]);
  assert.deepEqual(said("bwv806-3"), ["5A perfect", "10E perfect", "15f# perfect", "20A perfect"]);
  assert.deepEqual(said("bwv806-7"), ["8E perfect", "12b imperfect", "16b perfect", "20D imperfect", "24E imperfect", "32A perfect"]);
  assert.deepEqual(said("bwv806-10"), ["16E perfect", "36A perfect", "40A perfect"]);
});
