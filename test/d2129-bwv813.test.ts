/**
 * D2129-D2131: French Suite 2 (BWV 813) as the print has it (Bach-Gesellschaft vol. 45.1, pp. 94-99): its voices (`VOICES_READ`, tools/touch/suite-voices.ts), its
 * first endings, its Courante and Menuet barred as printed (tools/touch/rebar.ts), its cadences. The notes and signs are test/d2096-print-edits.test.ts's.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
const halves = (g: TouchFugue) => g.repeats!.map((r) => [r.fromBar, r.toBar, !!r.first]);

test("the Allemande and the Sarabande are in three voices, the rest in two", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => of(`bwv813-${n}`).voices.length), [3, 2, 3, 2, 2, 2]);
  assert.deepEqual(of("bwv813-3").playable, [0, 2]);
});

test("the Courante is the 57-bar version, the Menuet 32 bars, every bar whole", () => {
  for (const [id, first, last] of [["bwv813-2", 0, 57], ["bwv813-5", 1, 32]] as const) {
    const f = of(id);
    assert.equal(f.meter, "3/4", id);
    assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: last - first + 1 }, (_, i) => first + i), id);
    for (let i = 2; i < f.bars.length; i++) assert.equal(f.bars[i].on - f.bars[i - 1].on, f.barTicks, `${id} bar ${f.bars[i].n}`);
  }
});

test("both halves of every dance repeat; the Air and the Menuet have their first endings", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => halves(of(`bwv813-${n}`))), [
    [[0, 8, false], [9, 18, false]], [[0, 24, false], [25, 57, false]], [[1, 8, false], [9, 24, false]],
    [[1, 4, true], [5, 16, false]], [[1, 8, true], [9, 32, false]], [[0, 32, false], [33, 84, false]],
  ]);
});

test("the cadences are the ones read", () => {
  const said = (id: string) => of(id).cadences.map((c) => `${c.bar}${c.key} ${c.kind}`);
  assert.deepEqual(said("bwv813-2"), ["16Eb imperfect", "24G perfect", "29c imperfect", "38f perfect", "57c perfect"]);
  assert.deepEqual(said("bwv813-6"), ["15Ab imperfect", "31g perfect", "75c deceptive", "83c perfect"]);
});
