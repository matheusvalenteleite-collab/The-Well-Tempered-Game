/** D1680: the Toccata in F-sharp minor, BWV 910 (batch 2): Mutopia 1814 (Public Domain), developer MORE tab only, provisional, no note added. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
test("D1680: BWV 910 in its own MORE section, provisional, public domain", () => {
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite910")?.ids, ["bwv910"]);
  const f = fugueById("bwv910");
  assert.equal(liteTabOf("bwv910"), "MORE");
  assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/);
  assert.equal(f.meter, "4/4");
});
test("D1680: notes as the file's (4176 less 3 graces kept as ornaments and 2 merged unisons)", () => {
  const f = fugueById("bwv910");
  assert.equal(f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0), 4171);
});
test("D1680: the source folder carries its licence terms", () => {
  const p = new URL("../data/sources/bach-910/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
