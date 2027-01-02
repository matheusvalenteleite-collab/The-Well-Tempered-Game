/**
 * D2110-D2113: English Suite 4 (BWV 809) as the print has it (Bach-Gesellschaft vol. 13, pp. 41-52): its voices (`VOICES_READ`, tools/touch/suite-voices.ts), its
 * Menuets joined with the return of the first (`DA_CAPO`), their first endings, its cadences. The notes and signs are test/d2096-print-edits.test.ts's.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, MORE_INDEX, signatureKeyAt, type TouchNote } from "../src/touch/fugue.ts";
import { sectionsOf } from "../src/bench/listen.ts";
import { build, SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
/** The notes line `v` strikes from bar `a` to bar `b`. */
const struck = (id: string, v: number, a: number, b: number) => {
  const f = of(id);
  const on = (n: number) => f.bars.find((x) => x.n === n)?.on ?? f.length;
  return f.voices[v].filter((n) => n[0] >= on(a) && n[0] < on(b + 1)).length;
};

test("the Gigue: the middle voice is written in bars 3 to 8 only, and is not offered", () => {
  assert.ok(struck("bwv809-7", 1, 3, 4) > 10);
  assert.deepEqual([struck("bwv809-7", 1, 0, 2), struck("bwv809-7", 1, 9, 52)], [0, 0]);
  assert.deepEqual(of("bwv809-7").playable, [0, 2]);
});
test("the Allemande: a left hand written as one line is the bass", () => {
  assert.equal(struck("bwv809-2", 2, 1, 1), 9);
  assert.ok(struck("bwv809-2", 2, 2, 2) >= 16);
});
test("the Prelude and the Sarabande are in four voices, the Courante in three with its outer lines offered", () => {
  assert.equal(of("bwv809-1").voices.length, 4);
  assert.deepEqual(of("bwv809-4").playable, [0, 3]);
  assert.deepEqual(of("bwv809-3").playable, [0, 2]);
});

const f = of("bwv809-5");
const spec = (id: string) => build(SPECS.find((s) => s.id === id)!).f;
const [one, two] = [spec("bwv809-5"), spec("bwv809-6")];
const all = (g: { voices: unknown[][]; bandVoices?: { notes: unknown[] }[] }, at = 0) =>
  [...g.voices.flat(), ...(g.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => n as TouchNote).map((n) => [n[0] + at, n[1], n[2]].join(":"));

test("Menuet I, Menuet II, Menuet I again are one piece: every note of each, none added", () => {
  assert.deepEqual(all(f as never).sort(), [...all(one as never), ...all(two as never, one.length), ...all(one as never, one.length + two.length)].sort());
  assert.deepEqual(sectionsOf(f).map((s) => s.name), ["MENUET I", "MENUET II", "MENUET I AGAIN"]);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 96 }, (_, i) => i + 1));
  for (let i = 1; i < f.bars.length; i++) assert.equal(f.bars[i].on - f.bars[i - 1].on, f.barTicks);
  assert.deepEqual([0, one.length, one.length + two.length].map((t) => signatureKeyAt(f, t)), ["F", "d", "F"]);
  assert.deepEqual(MORE_INDEX.map(([id]) => id).filter((id) => id.startsWith("bwv809-")), ["bwv809-1", "bwv809-2", "bwv809-3", "bwv809-4", "bwv809-5", "bwv809-7"]);
  assert.match(fugueById("bwv809-7").title, /Gigue/);
});
test("the two Menuets' repeats, each with the first ending the print writes; none in the return", () => {
  assert.deepEqual(f.repeats!.map((r) => [r.fromBar, r.toBar]), [[1, 16], [17, 32], [33, 40], [41, 64]]);
  const low = f.repeats!.map((r) => r.first!.voices.at(-1)!.map((n) => (n as TouchNote)[2]));
  assert.deepEqual(low, [[48, 46, 48, 50, 48, 46], [41, 48, 53, 55, 57, 58], [58, 57, 55, 53, 52], [50, 65, 64, 62, 61, 59]]);
  for (const r of f.repeats!) assert.equal(r.first!.voices.length, f.voices.length);
});
test("the cadences are the ones read", () => {
  const said = (id: string) => of(id).cadences.map((c) => `${c.bar}${c.key} ${c.kind}`);
  assert.deepEqual(said("bwv809-4"), ["4F perfect", "8C perfect", "12d perfect", "16g perfect", "20Bb perfect", "24F perfect"]);
  assert.deepEqual(said("bwv809-7"), ["24C perfect", "30d half", "35d perfect", "38g perfect", "43g perfect", "52F perfect"]);
  assert.equal(said("bwv809-1").at(-1), "108F perfect");
});
