/**
 * D1845: the Orgelbüchlein's remaining 27 preludes (BWV 618-644; 631 is id bwv631a, the first version), Mutopia LilyPond,
 * developer MORE tab only, no note added and none lost (note totals as imported; written-out repeats are played twice where `unfold` is set).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf } from "../src/bench/lite.ts";

await loadExtras();
const NOTES: Record<string, number> = {
  bwv618: 863, bwv619: 210, bwv620: 597, bwv621: 365, bwv622: 873, bwv623: 353, bwv624: 607, bwv625: 514, bwv626: 217, bwv627: 1507,
  bwv628: 334, bwv629: 355, bwv630: 558, bwv631a: 299, bwv632: 499, bwv633: 385, bwv634: 378, bwv635: 637, bwv636: 359, bwv637: 503,
  bwv638: 489, bwv639: 527, bwv640: 314, bwv641: 339, bwv642: 651, bwv643: 561, bwv644: 368,
};
const IDS = Object.keys(NOTES);
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1845: 27 preludes, MORE tab only, in the Orgelbüchlein section, after 617", () => {
  const ids = MORE_BACH.filter((f) => f.collection === "orgel").map((f) => f.id);
  assert.deepEqual(ids.slice(-27), IDS);
  for (const id of IDS) assert.equal(liteTabOf(id), "MORE", id);
});

test("D1845: no note added and none lost", () => {
  for (const id of IDS) assert.equal(total(fugueById(id)), NOTES[id], id);
});

test("D1845: every prelude has a credit naming its source and licence", () => {
  for (const id of IDS) assert.match(fugueById(id).credit!, /PUBLIC DOMAIN|CC BY-SA/, id);
});

test("D1845: the source folder carries its licence table", () => {
  const p = new URL("../data/sources/orgelbuechlein/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  assert.match(readFileSync(p, "utf8"), /CC BY-SA/);
});
