/**
 * D1875: Suite No. 5 for cello, BWV 1011 (seven movements), Mutopia (Public Domain), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5, 6, 7].map((n) => `bwv1011-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 1369, 405, 268, 108, 309, 241, 218 less the three acciaccaturas (one and two) kept as ornaments. */
const KEPT = [1369, 404, 266, 108, 309, 241, 218];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1875: seven movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1011-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1011")?.ids, IDS);
});

test("D1875: MORE-only, provisional label, Public Domain credit, metres", () => {
  const meters = ["4/4", "4/4", "3/2", "3/4", "4/4", "4/4", "3/8"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Suite No. 5 in C minor for cello, BWV 1011/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1875: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1875: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1011/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
