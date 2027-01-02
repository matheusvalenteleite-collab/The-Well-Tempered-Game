/**
 * D2123-D2125: English Suite 6 (BWV 811) as the print has it (Bach-Gesellschaft vol. 13.2, pp. 68-86): its voices (`VOICES_READ`, tools/touch/suite-voices.ts), its
 * Gavottes joined with the return of the first (`DA_CAPO`), its first endings, its cadences. The notes and signs are test/d2096-print-edits.test.ts's.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, MORE_INDEX, signatureKeyAt, type TouchFugue, type TouchNote } from "../src/touch/fugue.ts";
import { sectionsOf } from "../src/bench/listen.ts";
import { build, SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
const MOVEMENTS = [1, 2, 3, 4, 5, 6, 8];

test("the Sarabande and Double are in four voices, the rest in three; thin middle lines are not offered", () => {
  assert.deepEqual(MOVEMENTS.map((n) => of(`bwv811-${n}`).voices.length), [3, 3, 3, 4, 4, 3, 3]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => of(`bwv811-${n}`).playable), [[0, 1, 2], [0, 1, 2], [0, 2], [0, 3], [0, 1, 2, 3], [0, 1, 2]]);
});

const f = of("bwv811-6");
const spec = (id: string) => build(SPECS.find((s) => s.id === id)!).f;
const [one, two] = [spec("bwv811-6"), spec("bwv811-7")];
const all = (g: { voices: unknown[][]; bandVoices?: { notes: unknown[] }[] }, at = 0) =>
  [...g.voices.flat(), ...(g.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => n as TouchNote).map((n) => [n[0] + at, n[1], n[2]].join(":"));

test("Gavotte I, Gavotte II, Gavotte I again are one piece: every note of each, none added; both dances keep their repeats", () => {
  const [II, again] = sectionsOf(f).slice(1).map((s) => f.sections!.find((q) => q.name === s.name)!.from);
  assert.deepEqual(all(f as never).sort(), [...all(one as never), ...all(two as never, II), ...all(one as never, again)].sort());
  assert.deepEqual(sectionsOf(f).map((s) => s.name), ["GAVOTTE I", "GAVOTTE II", "GAVOTTE I AGAIN"]);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 89 }, (_, i) => i));
  for (let i = 2; i < f.bars.length; i++) assert.equal(f.bars[i].on - f.bars[i - 1].on, f.barTicks);
  assert.deepEqual([0, II, again].map((t) => signatureKeyAt(f, t)), ["d", "D", "d"]);
  assert.deepEqual(MORE_INDEX.map(([id]) => id).filter((id) => id.startsWith("bwv811-")), MOVEMENTS.map((n) => `bwv811-${n}`));
  assert.match(fugueById("bwv811-8").title, /Gigue/);
});

test("the first endings: both halves of the Double (in minor the first time, in major the second), Gavotte I's first half, both of Gavotte II", () => {
  const first = (id: string) => (of(id).repeats ?? []).map((r) => r.first?.voices.map((v) => v.map((n) => (n as TouchNote)[2])) ?? null);
  assert.deepEqual(first("bwv811-5"), [
    [[76, 76, 81, 80, 81, 79], [68, 69, 71, 73], [59, 61, 62, 64], [57, 55, 53, 52]],
    [[74, 69, 74, 73, 74, 77, 76, 74], [67, 65, 64, 65], [58, 57, 55, 57], [50, 62, 61, 59]],
  ]);
  const d = of("bwv811-5"), last = d.bars.at(-1)!.on;
  assert.deepEqual(d.voices[1].filter((n) => n[0] >= last).map((n) => n[2]), [67, 66, 64, 66]);
  assert.deepEqual([one, two].map((g) => (g.repeats as NonNullable<TouchFugue["repeats"]>).map((r) => r.first?.voices.map((v) => v.map((n) => (n as TouchNote)[2])) ?? null)), [[[[81], [73], [45, 55, 53, 52]], null], [[[], [66, 67]], [[74], [66, 62, 64, 62]]]]);
  for (const n of [2, 3, 4, 8]) assert.deepEqual(first(`bwv811-${n}`).filter(Boolean), []);
});

test("the cadences are the ones read", () => {
  const said = (id: string) => of(id).cadences.map((c) => `${c.bar}${c.key} ${c.kind}`);
  assert.deepEqual(said("bwv811-3"), ["10F perfect", "16A perfect", "21g perfect", "26Bb perfect", "32d perfect"]);
  assert.deepEqual(said("bwv811-5"), ["8d half", "16F imperfect", "24d perfect"]);
  assert.deepEqual(said("bwv811-8"), ["24A imperfect", "56D imperfect"]);
});
