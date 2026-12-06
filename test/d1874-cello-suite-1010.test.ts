/**
 * D1874: Suite No. 4 for cello, BWV 1010 (seven movements), Mutopia (Public Domain), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5, 6, 7].map((n) => `bwv1010-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 826, 531, 468, 216, 408, 63, 483 less the six acciaccaturas kept as ornaments. */
const KEPT = [826, 531, 465, 213, 408, 63, 483];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1874: seven movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1010-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1010")?.ids, IDS);
});

test("D1874: MORE-only, provisional label, Public Domain credit, metres", () => {
  const meters = ["2/2", "2/2", "3/4", "3/4", "2/2", "4/4", "12/8"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Suite No. 4 in E-flat major for cello, BWV 1010/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1874: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1874: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1010/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
