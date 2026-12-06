/**
 * D1848: BWV 533, Prelude and Fugue in E minor (Mutopia 1843, public domain), developer MORE tab only (ORGAN FUGUES),
 * no note added and none lost. The fugue's voices are read by staff only (no entries marked): its inner parts are band.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf } from "../src/bench/lite.ts";

await loadExtras();
const NOTES: Record<string, number> = { "bwv533-1": 675, "bwv533-2": 673 };
const IDS = Object.keys(NOTES);
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).filter((b) => !b.as).reduce((t, b) => t + b.notes.length, 0); // Dnew-claude-organ-trio-colours-1: a 16′ reed seat (bandVoices .as) is a stop, not notes of the score

test("D1848: prelude then fugue, MORE tab only, in the organ-fugues section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv533-")).map((f) => f.id), IDS);
  for (const id of IDS) {
    assert.equal(liteTabOf(id), "MORE", id);
    assert.equal(fugueById(id).collection, "ofugue", id);
  }
});

test("D1848: no note added and none lost", () => {
  for (const id of IDS) assert.equal(total(fugueById(id)), NOTES[id], id);
});

test("D1848: voices, metre and credit", () => {
  assert.equal(fugueById("bwv533-1").voices.length, 5);
  assert.equal(fugueById("bwv533-2").voices.length, 3);
  for (const id of IDS) assert.match(fugueById(id).credit!, /PUBLIC DOMAIN.*PROVISIONAL/, id);
});

test("D1848: SOURCE.md names the licence and says provisional", () => {
  const p = new URL("../data/sources/bach-533/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/i);
  assert.match(t, /provisional/i);
});
