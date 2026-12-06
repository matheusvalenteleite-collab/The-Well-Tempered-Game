/**
 * D1870: Partita No. 3 for solo violin, BWV 1006 (seven movements), Mutopia (CC BY-SA 3.0), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5, 6, 7].map((n) => `bwv1006-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 1635, 289, 767, 214, 180, 275, 333: unisons struck together merge (D363). */
const KEPT = [1635, 289, 767, 213, 178, 275, 333];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1870: seven movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1006-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1006")?.ids, IDS);
});

test("D1870: MORE-only, provisional label, CC BY-SA credit, metres", () => {
  const meters = ["3/4", "6/4", "4/4", "3/4", "3/4", "2/2", "6/8"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /CC BY-SA 3\.0 · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Partita No\. 3 in E major for solo violin, BWV 1006/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1870: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1870: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1006/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Attribution-ShareAlike 3\.0/);
  assert.match(t, /provisional/i);
});
