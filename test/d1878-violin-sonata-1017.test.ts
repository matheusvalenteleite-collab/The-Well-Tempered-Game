/**
 * D1878: Sonata No. 4 in C minor for violin and harpsichord, BWV 1017 (four movements), Mutopia (Public Domain, Ryan Prince, from the
 * Bach-Gesellschaft edition), developer MORE tab only, provisional until ornament check; no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4].map((n) => `bwv1017-${n}`);
/** Notes kept (lines): the LilyPond's own 866, 3078, 868, 2170 (the first and last with their repeats played in turn) less 1, 0, 5, 0 graces kept as ornaments. */
const KEPT = [865, 3078, 863, 2170];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1878: four movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1017-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1017")?.ids, IDS);
});

test("D1878: MORE-only, provisional label, Public Domain credit, metres", () => {
  const meters = ["6/8", "4/4", "3/4", "2/4"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Sonata No. 4 in C minor for violin and harpsichord, BWV 1017/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1878: the notes as the LilyPond has them", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1878: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1017/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
