/** D1684: the French Overture, BWV 831, eleven movements read from PDMX MusicXML (CC0), developer MORE tab only, provisional, no note added. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
// n, note attacks (lines + band notes), bars, metre
const P: [number, number, number, string][] = [
  [1, 3071, 164, "2/2"], [2, 428, 25, "3/2"], [3, 317, 25, "4/4"], [4, 253, 25, "4/4"], [5, 308, 33, "3/8"], [6, 194, 25, "3/8"],
  [7, 379, 28, "3/4"], [8, 247, 25, "2/2"], [9, 313, 29, "2/2"], [10, 516, 49, "3/4"], [11, 885, 72, "2/4"],
];
test("D1684: eleven movements in the MORE tab, section FRENCH OVERTURE, provisional, with credit", () => {
  const sec = MORE_SECTIONS.find((s) => s.title === "FRENCH OVERTURE");
  assert.ok(sec);
  for (const [n] of P) {
    const id = `bwv831-${n}`;
    assert.ok(sec!.ids.includes(id), id);
    assert.equal(liteTabOf(id), "MORE");
    assert.match(fugueById(id).credit!, /PROVISIONAL UNTIL ORNAMENT CHECK/);
  }
});
test("D1684: every note read, bars and metres as in the file", () => {
  for (const [n, notes, bars, meter] of P) {
    const f = fugueById(`bwv831-${n}`);
    assert.equal(f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0), notes, `bwv831-${n}`);
    assert.equal(f.bars.length, bars, `bwv831-${n} bars`);
    assert.equal(f.meter, meter, `bwv831-${n} metre`);
  }
});
test("D1684: the source carries its terms", () => {
  const p = new URL("../data/sources/bach-831/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /provisional/i);
  assert.ok(t.includes("CC0"));
});
