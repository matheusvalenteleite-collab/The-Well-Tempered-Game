/**
 * D1943: Applicatio in C major, BWV 994, Mutopia (Public Domain, Allen Garvin, from the Bach-Gesellschaft edition), developer MORE tab only,
 * provisional until ornament check; no note added and none lost (the LilyPond's own 113 notes, both repeated halves played twice: 226).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf } from "../src/bench/lite.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1943: present, MORE-only, provisional label, Public Domain credit", () => {
  assert.equal(MORE_BACH.filter((f) => f.id === "bwv994").length, 1);
  const f = fugueById("bwv994");
  assert.equal(liteTabOf("bwv994"), "MORE");
  assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/);
  assert.match(f.title, /^Applicatio in C major, BWV 994/);
  assert.equal(f.meter, "4/4");
});

test("D1943: the notes as the LilyPond has them, repeats played in turn", () => {
  assert.equal(total(fugueById("bwv994")), 226);
});

test("D1943: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-994/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
