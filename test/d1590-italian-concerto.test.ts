/**
 * D1590: the Italian Concerto, BWV 971 (three movements), the first piece added by the /add-piece skill: Mutopia 1826 (CC BY-SA 3.0),
 * developer MORE tab only, labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = ["bwv971-1", "bwv971-2", "bwv971-3"];
/** The notes of the LilyPond score of each movement (tools/touch/lily_json.py, graces excluded), counted when the piece was imported. */
const SOURCE_NOTES: Record<string, number> = { "bwv971-1": 2311, "bwv971-2": 1082, "bwv971-3": 2725 };
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1590: three movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv971-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite971")?.ids, IDS);
});

test("D1590: MORE-only, provisional label and the share-alike credit, real names and metres", () => {
  const meters = ["2/4", "3/4", "2/2"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /CC BY-SA 3\.0 · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Italian Concerto in F major, BWV 971/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1590: no note added and none lost: lines plus band voices hold exactly the print's notes", () => {
  for (const id of IDS) assert.equal(total(fugueById(id)), SOURCE_NOTES[id], id);
});

test("D1590: the source folder carries its licence terms", () => {
  const p = new URL("../data/sources/bach-971/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /CC BY-SA 3\.0/);
  assert.match(t, /provisional/i);
});
