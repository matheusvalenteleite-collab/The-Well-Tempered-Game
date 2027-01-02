/** D1684, D2162: the French Overture, BWV 831: eleven movements, eight pieces (the Gavottes, Passepieds and Bourrées each with the first dance's return), read against the print. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const of = (n: number) => fugueById(`bwv831-${n}`);
const count = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);
// n, note attacks (lines + band notes), full bars, metre
const P: [number, number, number, string][] = [
  [1, 3050, 163, "2/2"], [2, 431, 24, "3/2"], [3, 884, 72, "4/4"], [5, 812, 88, "3/8"], [7, 378, 28, "3/4"], [8, 809, 76, "2/2"], [10, 510, 48, "3/4"], [11, 884, 72, "2/4"],
];
test("D1684, D2162: eight pieces in the MORE tab, section FRENCH OVERTURE, read against the print", () => {
  const sec = MORE_SECTIONS.find((s) => s.title === "FRENCH OVERTURE")!;
  assert.deepEqual(sec.ids, P.map(([n]) => `bwv831-${n}`));
  for (const [n] of P) {
    assert.equal(liteTabOf(`bwv831-${n}`), "MORE");
    assert.match(of(n).credit!, /READ AGAINST THE BACH-GESELLSCHAFT PRINT/);
    assert.doesNotMatch(of(n).credit!, /PROVISIONAL/);
  }
});
test("D2162: notes, bars and metres as in the print", () => {
  for (const [n, notes, bars, meter] of P) {
    assert.equal(count(of(n)), notes, `bwv831-${n}`);
    assert.equal(of(n).bars.at(-1)!.n, bars, `bwv831-${n} bars`);
    assert.equal(of(n).meter, meter, `bwv831-${n} metre`);
  }
});
test("D2162: the joined dances: the return is the first dance again, and every bar is full", () => {
  for (const n of [3, 5, 8]) {
    const f = of(n);
    const [one, two, again] = f.sections!;
    assert.equal(one.to, two.from);
    assert.equal(two.to, again.from);
    const notes = (from: number, to: number) => f.voices.map((v) => v.filter((x) => x[0] >= from && x[0] < to).map((x) => [x[0] - from, x[1], x[2]]));
    assert.deepEqual(notes(again.from, f.length), notes(0, one.to), `bwv831-${n}`);
    assert.ok(f.bars.slice(2).every((b, i) => b.on - f.bars[i + 1].on === f.barTicks), `bwv831-${n}`);
  }
});
test("D2162: first endings of their own: the Sarabande's two halves, Bourrée I's two, the Echo's first", () => {
  const firsts = Object.fromEntries(P.map(([n]) => [n, (of(n).repeats ?? []).map((r) => !!r.first)]));
  assert.deepEqual(firsts, { 1: [], 2: [false, false], 3: [false, false, false, false], 5: [false, false, false, false], 7: [true, true], 8: [true, true, false, false], 10: [false, false], 11: [true, false] });
});
test("D1684: the source carries its terms", () => {
  const t = readFileSync(new URL("../data/sources/bach-831/SOURCE.md", import.meta.url), "utf8");
  assert.ok(t.includes("CC0"));
});
