/**
 * D1852: BWV 568, Prelude in G major (Mutopia 2197, CC BY-SA 4.0), developer MORE tab only (ORGAN FUGUES),
 * no note added; unisons of two layers are merged (D363).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf } from "../src/bench/lite.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).filter((b) => !b.as).reduce((t, b) => t + b.notes.length, 0); // Dnew-claude-organ-trio-colours-1: a 16′ reed seat (bandVoices .as) is a stop, not notes of the score

test("D1852: MORE tab only, in the organ-fugues section", () => {
  assert.equal(liteTabOf("bwv568"), "MORE");
  assert.equal(fugueById("bwv568").collection, "ofugue");
});

test("D1852: 1365 notes (LilyPond 1375, merged unisons), four voices, 4/4", () => {
  const f = fugueById("bwv568");
  assert.equal(total(f), 1365);
  assert.equal(f.voices.length, 4);
  assert.equal(f.meter, "4/4");
  assert.match(f.credit ?? "", /CC BY-SA 4\.0.*PROVISIONAL/i);
});

test("D1852: SOURCE.md names the licence and says provisional", () => {
  const p = "data/sources/bach-568/SOURCE.md";
  assert.ok(existsSync(p));
  const s = readFileSync(p, "utf8");
  assert.match(s, /CC BY-SA 4\.0/);
  assert.match(s, /provisional/i);
});
