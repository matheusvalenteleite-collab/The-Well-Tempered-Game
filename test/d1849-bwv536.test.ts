/**
 * D1849: BWV 536, Prelude and Fugue in A major (Mutopia 954, CC BY-SA 3.0), developer MORE tab only (ORGAN FUGUES),
 * no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf } from "../src/bench/lite.ts";

await loadExtras();
const NOTES: Record<string, number> = { "bwv536-1": 635, "bwv536-2": 1774 };
const IDS = Object.keys(NOTES);
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).filter((b) => !b.as).reduce((t, b) => t + b.notes.length, 0); // Dnew-claude-organ-trio-colours-1: a 16′ reed seat (bandVoices .as) is a stop, not notes of the score

test("D1849: prelude then fugue, MORE tab only, in the organ-fugues section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv536-")).map((f) => f.id), IDS);
  for (const id of IDS) {
    assert.equal(liteTabOf(id), "MORE", id);
    assert.equal(fugueById(id).collection, "ofugue", id);
  }
});

test("D1849: no note added and none lost", () => {
  for (const id of IDS) assert.equal(total(fugueById(id)), NOTES[id], id);
});

test("D1849: voices, metre and credit", () => {
  assert.equal(fugueById("bwv536-1").voices.length, 4);
  assert.equal(fugueById("bwv536-2").voices.length, 4);
  for (const id of IDS) assert.match(fugueById(id).credit!, /CC BY-SA 3\.0.*PROVISIONAL/, id);
});

test("D1849: SOURCE.md names the licence and says provisional", () => {
  const p = new URL("../data/sources/bach-536/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /CC BY-SA 3\.0/i);
  assert.match(t, /provisional/i);
});
