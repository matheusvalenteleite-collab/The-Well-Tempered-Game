/**
 * D2126-D2128: French Suite 1 (BWV 812) as the print has it (Bach-Gesellschaft vol. 13.2, pp. 89-93): its voices (`VOICES_READ`, tools/touch/suite-voices.ts), its
 * Menuets joined with the return of the first (`DA_CAPO`), its first ending, its cadences. The notes and signs are test/d2096-print-edits.test.ts's.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, MORE_INDEX, signatureKeyAt, type TouchFugue, type TouchNote } from "../src/touch/fugue.ts";
import { sectionsOf } from "../src/bench/listen.ts";
import { build, SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
const MOVEMENTS = [1, 2, 3, 4, 6];

test("the Sarabande is in four voices, the rest in three", () => {
  assert.deepEqual(MOVEMENTS.map((n) => of(`bwv812-${n}`).voices.length), [3, 3, 4, 3, 3]);
  assert.deepEqual(of("bwv812-3").playable, [0, 3]);
  assert.equal(of("bwv812-2").meter, "3/2");
});

const f = of("bwv812-4");
const spec = (id: string) => build(SPECS.find((s) => s.id === id)!).f;
const [one, two] = [spec("bwv812-4"), spec("bwv812-5")];
const all = (g: { voices: unknown[][]; bandVoices?: { notes: unknown[] }[] }, at = 0) =>
  [...g.voices.flat(), ...(g.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => n as TouchNote).map((n) => [n[0] + at, n[1], n[2]].join(":"));

test("Menuet I, Menuet II, Menuet I again are one piece: every note of each, none added", () => {
  const [II, again] = sectionsOf(f).slice(1).map((s) => f.sections!.find((q) => q.name === s.name)!.from);
  assert.deepEqual(all(f as never).sort(), [...all(one as never), ...all(two as never, II), ...all(one as never, again)].sort());
  assert.deepEqual(sectionsOf(f).map((s) => s.name), ["MENUET I", "MENUET II", "MENUET I AGAIN"]);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 88 }, (_, i) => i + 1));
  for (let i = 1; i < f.bars.length; i++) assert.equal(f.bars[i].on - f.bars[i - 1].on, f.barTicks);
  assert.deepEqual([0, II, again].map((t) => signatureKeyAt(f, t)), ["d", "d", "d"]);
  assert.deepEqual(MORE_INDEX.map(([id]) => id).filter((id) => id.startsWith("bwv812-")), MOVEMENTS.map((n) => `bwv812-${n}`));
  assert.match(fugueById("bwv812-6").title, /Gigue/);
});

test("the repeats: both halves of every dance, and Menuet I's first half with its first ending", () => {
  const halves = (g: { repeats?: unknown }) => (g.repeats as NonNullable<TouchFugue["repeats"]>).map((r) => [r.fromBar, r.toBar, !!r.first]);
  assert.deepEqual([1, 2, 3].map((n) => halves(of(`bwv812-${n}`))), [[[0, 12, false], [13, 24, false]], [[0, 10, false], [11, 24, false]], [[1, 8, false], [9, 24, false]]]);
  assert.deepEqual([one, two].map(halves), [[[1, 8, true], [9, 24, false]], [[1, 16, false], [17, 40, false]]]);
  assert.deepEqual(halves(of("bwv812-6")), [[1, 12, false], [13, 28, false]]);
});

test("the cadences are the ones read", () => {
  const said = (id: string) => of(id).cadences.map((c) => `${c.bar}${c.key} ${c.kind}`);
  assert.deepEqual(said("bwv812-1"), ["9d imperfect", "12d half", "17g imperfect", "21Bb imperfect", "24d perfect"]);
  assert.deepEqual(said("bwv812-6"), ["5d imperfect", "12A perfect", "17a imperfect", "22d half", "28d perfect"]);
});
