/**
 * D1851: BWV 565, Toccata and Fugue in D minor (Mutopia 1780, public domain), developer MORE tab only (ORGAN FUGUES),
 * no note added; one unison of two layers is merged (D363).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf } from "../src/bench/lite.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).filter((b) => !b.as).reduce((t, b) => t + b.notes.length, 0); // Dnew-claude-organ-trio-colours-1: a 16′ reed seat (bandVoices .as) is a stop, not notes of the score

test("D1851: MORE tab only, in the organ-fugues section", () => {
  assert.equal(liteTabOf("bwv565"), "MORE");
  assert.equal(fugueById("bwv565").collection, "ofugue");
});

test("D1851: 3653 notes (LilyPond 3654, one merged unison), four voices, 4/4", () => {
  const f = fugueById("bwv565");
  assert.equal(total(f), 3653);
  assert.equal(f.voices.length, 4);
  assert.equal(f.meter, "4/4");
  assert.match(f.credit ?? "", /PUBLIC DOMAIN.*PROVISIONAL/i);
});

test("D1851: SOURCE.md names the licence and says provisional", () => {
  const p = "data/sources/bach-565/SOURCE.md";
  assert.ok(existsSync(p));
  const s = readFileSync(p, "utf8");
  assert.match(s, /Public Domain/);
  assert.match(s, /provisional/i);
});
