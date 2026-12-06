/**
 * D1866: Sonata No. 1 for solo violin, BWV 1001 (four movements), Mutopia (CC BY-SA 3.0), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4].map((n) => `bwv1001-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 518, 1624, 508, 812: unisons struck together merge (D363). */
const KEPT = [517, 1620, 508, 812];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1866: four movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1001-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1001")?.ids, IDS);
});

test("D1866: MORE-only, provisional label, CC BY-SA credit, metres", () => {
  const meters = ["4/4", "4/4", "12/8", "3/8"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /CC BY-SA 3\.0 · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Sonata No\. 1 in G minor for solo violin, BWV 1001/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1866: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1866: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1001/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Attribution-ShareAlike 3\.0/);
  assert.match(t, /provisional/i);
});
