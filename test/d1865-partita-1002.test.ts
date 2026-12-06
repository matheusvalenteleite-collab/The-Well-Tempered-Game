/**
 * D1865: Partita No. 1 for solo violin, BWV 1002 (eight movements), Mutopia 180 (Public Domain), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `bwv1002-${n}`);
/** The LilyPond's own note counts (tools/touch/lily_json.py --as-written); movement 7's 534 holds one unison that D363 merges. */
const SOURCE_NOTES = [536, 380, 476, 955, 268, 299, 534, 554];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1865: eight movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1002-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1002")?.ids, IDS);
});

test("D1865: MORE-only, provisional label, public-domain credit, metres", () => {
  const meters = ["4/4", "2/2", "3/4", "3/4", "3/4", "9/8", "2/2", "2/2"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Partita No\. 1 in B minor for solo violin, BWV 1002/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1865: no note added and none lost (movement 7 is one unison short, merged)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), id === "bwv1002-7" ? SOURCE_NOTES[i] - 1 : SOURCE_NOTES[i], id));
});

test("D1865: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1002/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
