/**
 * D2114-D2116: English Suite 2 (BWV 807) as the print has it (Bach-Gesellschaft vol. 13.2, pp. 16-29): its voices (`VOICES_READ`, tools/touch/suite-voices.ts), its
 * Bourrées joined with the return of the first (`DA_CAPO`), their first endings, the Gigue's, its cadences. The notes and signs are test/d2096-print-edits.test.ts's.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, MORE_INDEX, signatureKeyAt, type TouchNote } from "../src/touch/fugue.ts";
import { sectionsOf } from "../src/bench/listen.ts";
import { build, SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;

test("the Prelude, Allemande and Sarabande are in four voices, the Courante in three; the thin inner lines are not offered", () => {
  assert.deepEqual(["bwv807-1", "bwv807-2", "bwv807-4", "bwv807-3"].map((id) => of(id).voices.length), [4, 4, 4, 3]);
  assert.deepEqual(["bwv807-1", "bwv807-2", "bwv807-3", "bwv807-5", "bwv807-7"].map((id) => of(id).playable), [[0, 3], [0, 3], [0, 2], [0, 2], [0, 1]]);
});

const f = of("bwv807-5");
const spec = (id: string) => build(SPECS.find((s) => s.id === id)!).f;
const [one, two] = [spec("bwv807-5"), spec("bwv807-6")];
const all = (g: { voices: unknown[][]; bandVoices?: { notes: unknown[] }[] }, at = 0) =>
  [...g.voices.flat(), ...(g.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => n as TouchNote).map((n) => [n[0] + at, n[1], n[2]].join(":"));

test("Bourrée I, Bourrée II, Bourrée I again are one piece: every note of each, none added", () => {
  const [II, again] = sectionsOf(f).slice(1).map((s) => f.sections!.find((q) => q.name === s.name)!.from);
  assert.deepEqual(all(f as never).sort(), [...all(one as never), ...all(two as never, II), ...all(one as never, again)].sort());
  assert.deepEqual(sectionsOf(f).map((s) => s.name), ["BOURRÉE I", "BOURRÉE II", "BOURRÉE I AGAIN"]);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 137 }, (_, i) => i));
  for (let i = 2; i < f.bars.length; i++) assert.equal(f.bars[i].on - f.bars[i - 1].on, f.barTicks);
  assert.deepEqual([0, II, again].map((t) => signatureKeyAt(f, t)), ["a", "A", "a"]);
  assert.deepEqual(MORE_INDEX.map(([id]) => id).filter((id) => id.startsWith("bwv807-")), ["bwv807-1", "bwv807-2", "bwv807-3", "bwv807-4", "bwv807-5", "bwv807-7"]);
  assert.match(fugueById("bwv807-7").title, /Gigue/);
});

test("first endings: Bourrée I's first half and both halves of the Gigue; Bourrée II and the halves that end alike have none", () => {
  const first = (id: string) => of(id).repeats!.map((r) => r.first?.voices.map((v) => v.map((n) => (n as TouchNote)[2])) ?? null);
  assert.deepEqual(first("bwv807-5"), [[[76], [], [64, 65, 64, 62, 60, 59]], null, null, null]);
  assert.deepEqual(first("bwv807-7"), [[[64], [52, 48]], [[67], [55, 53]]]);
});

test("the Gigue is played once more after its repeats, as the print asks: bars 75 to 148 are bars 1 to 74 again but for the joins", () => {
  const g = of("bwv807-7");
  const on = (n: number) => g.bars.find((b) => b.n === n)?.on ?? g.length;
  const span = (a: number, z: number) => g.voices.map((v) => v.filter((n) => n[0] >= on(a) && n[0] < on(z + 1)).map((n) => [n[0] - on(a), n[2]].join(":")));
  for (const [a, z] of [[1, 33], [36, 73]]) assert.deepEqual(span(a + 74, z + 74), span(a, z));
  assert.deepEqual(g.repeats!.map((r) => [r.fromBar, r.toBar]), [[1, 34], [35, 74]]);
});

test("the cadences are the ones read", () => {
  const said = (id: string) => of(id).cadences.map((c) => `${c.bar}${c.key} ${c.kind}`);
  assert.deepEqual(said("bwv807-1"), ["43a half", "55a perfect", "66b imperfect", "95e perfect", "110C perfect", "152a half", "164a perfect"]);
  assert.deepEqual(said("bwv807-4"), ["12C perfect", "24C perfect", "32e imperfect", "40a perfect", "48e imperfect", "56a perfect"]);
  assert.deepEqual(said("bwv807-7"), ["34C perfect", "60e perfect", "68a half", "74a perfect", "108C perfect", "134e perfect", "142a half", "148a perfect"]);
});
