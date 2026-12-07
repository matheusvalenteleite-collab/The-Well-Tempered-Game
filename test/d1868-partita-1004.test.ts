/**
 * D1868: Partita No. 2 for solo violin, BWV 1004 (five movements), Mutopia (CC BY-SA 3.0), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5].map((n) => `bwv1004-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 547, 429, 307, 908, 3123: unisons struck together merge (D363). */
const KEPT = [547, 429, 307, 908, 3088];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1868: four movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1004-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1004")?.ids, IDS);
});

test("D1868: MORE-only, provisional label, CC BY-SA credit, metres", () => {
  const meters = ["4/4", "3/4", "3/4", "12/8", "3/4"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /CC BY-SA 3\.0 · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Partita No\. 2 in D minor for solo violin, BWV 1004/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1868: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1868: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1004/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Attribution-ShareAlike 3\.0/);
  assert.match(t, /provisional/i);
});
