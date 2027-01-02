/**
 * D2120-D2122: English Suite 5 (BWV 810) as the print has it (Bach-Gesellschaft vol. 13.2, pp. 53-67): its voices (`VOICES_READ`, tools/touch/suite-voices.ts), its
 * Passepieds joined with the return of the first (`DA_CAPO`), its first ending, its cadences. The notes and signs are test/d2096-print-edits.test.ts's.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, MORE_INDEX, signatureKeyAt, type TouchNote } from "../src/touch/fugue.ts";
import { sectionsOf } from "../src/bench/listen.ts";
import { build, SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
const MOVEMENTS = [1, 2, 3, 4, 5, 7];

test("every movement is in three voices; the thin middle lines (all but the Prelude's and the Gigue's) are not offered", () => {
  assert.deepEqual(MOVEMENTS.map((n) => of(`bwv810-${n}`).voices.length), [3, 3, 3, 3, 3, 3]);
  assert.deepEqual(MOVEMENTS.map((n) => of(`bwv810-${n}`).playable), [[0, 1, 2], [0, 2], [0, 2], [0, 2], [0, 2], [0, 1, 2]]);
});

const f = of("bwv810-5");
const spec = (id: string) => build(SPECS.find((s) => s.id === id)!).f;
const [one, two] = [spec("bwv810-5"), spec("bwv810-6")];
const all = (g: { voices: unknown[][]; bandVoices?: { notes: unknown[] }[] }, at = 0) =>
  [...g.voices.flat(), ...(g.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => n as TouchNote).map((n) => [n[0] + at, n[1], n[2]].join(":"));

test("Passepied I, Passepied II, Passepied I again are one piece: every note of each, none added; the rondeau has no repeats, as printed", () => {
  const [II, again] = sectionsOf(f).slice(1).map((s) => f.sections!.find((q) => q.name === s.name)!.from);
  assert.deepEqual(all(f as never).sort(), [...all(one as never), ...all(two as never, II), ...all(one as never, again)].sort());
  assert.deepEqual(sectionsOf(f).map((s) => s.name), ["PASSEPIED I", "PASSEPIED II", "PASSEPIED I AGAIN"]);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 185 }, (_, i) => i));
  for (let i = 2; i < f.bars.length; i++) assert.equal(f.bars[i].on - f.bars[i - 1].on, f.barTicks);
  assert.deepEqual([0, II, again].map((t) => signatureKeyAt(f, t)), ["e", "E", "e"]);
  assert.equal(f.repeats!.length, 2);
  assert.ok(f.repeats!.every((r) => r.from >= II && r.to <= again));
  assert.deepEqual(MORE_INDEX.map(([id]) => id).filter((id) => id.startsWith("bwv810-")), MOVEMENTS.map((n) => `bwv810-${n}`));
  assert.match(fugueById("bwv810-7").title, /Gigue/);
});

test("a first ending: the Allemande's first half alone; every other half of the suite ends alike both times", () => {
  const first = (id: string) => (of(id).repeats ?? []).map((r) => r.first?.voices.map((v) => v.map((n) => (n as TouchNote)[2])) ?? null);
  assert.deepEqual(first("bwv810-2"), [[[71], [63], [54, 57, 55]], null]);
  for (const n of [3, 4, 5, 7]) assert.deepEqual(first(`bwv810-${n}`), [null, null]);
});

test("the cadences are the ones read", () => {
  const said = (id: string) => of(id).cadences.map((c) => `${c.bar}${c.key} ${c.kind}`);
  assert.deepEqual(said("bwv810-1"), ["40e perfect", "82b imperfect", "156e perfect"]);
  assert.deepEqual(said("bwv810-3"), ["10G perfect", "12B perfect", "15a imperfect", "16a perfect", "21D perfect", "28e perfect"]);
  assert.deepEqual(said("bwv810-7"), ["44b perfect", "74G imperfect", "92E perfect"]);
});
