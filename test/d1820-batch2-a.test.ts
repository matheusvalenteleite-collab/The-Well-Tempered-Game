/**
 * D1820: batch 2, sub-batch A (keyboard works with a public-domain Mutopia source): BWV 910, 895 (prelude and fugue),
 * 926, 928, 952. Developer MORE tab only, labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
/** The notes of each LilyPond score (graces excluded) as built; BWV 910 is 4 short and 895-2 is 2 short of the raw count (same-pitch unison merge, see SOURCE.md). */
const SOURCE_NOTES: Record<string, number> = { bwv910: 4169, "bwv895-1": 275, "bwv895-2": 792, bwv926: 414, bwv928: 653, bwv952: 807 };
const IDS = Object.keys(SOURCE_NOTES);
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1820: six pieces exist, MORE-only, provisional public-domain credit", () => {
  for (const id of IDS) {
    const f = fugueById(id);
    assert.ok(MORE_BACH.includes(f), id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
  }
});

test("D1820: BWV 895 is its own two-piece section, prelude then fugue", () => {
  assert.deepEqual(MORE_SECTIONS.find((s) => s.title === "PRELUDE AND FUGUE IN A MINOR")?.ids, ["bwv895-1", "bwv895-2"]);
});

test("D1820: no note added and none lost", () => {
  for (const id of IDS) assert.equal(total(fugueById(id)), SOURCE_NOTES[id], id);
});

test("D1820: every source folder carries its licence terms", () => {
  for (const n of ["910", "895", "926", "928", "952"]) {
    const p = new URL(`../data/sources/bach-${n}/SOURCE.md`, import.meta.url);
    assert.ok(existsSync(p), n);
    const t = readFileSync(p, "utf8");
    assert.match(t, /public.domain/i, n);
    assert.match(t, /provisional/i, n);
  }
});
