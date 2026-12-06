/** D1681: batch 2's other keyboard pieces (Mutopia), developer MORE tab only, provisional, no note added. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
// id, notes (voices + band voices), source folder, licence
const P: [string, number, string, string][] = [
  ["bwv924", 274, "924", "Creative Commons|CC BY-SA"], ["bwv926", 414, "926", "Public Domain"], ["bwv928", 653, "928", "Public Domain"],
  ["bwv933", 360, "933", "CC BY-SA"], ["bwv938", 415, "938", "CC BY-SA"], ["bwv952", 807, "952", "Public Domain"],
  ["bwv895-1", 275, "895", "Public Domain"], ["bwv895-2", 794, "895", "Public Domain"],
  ["bwv944-1", 136, "944", "CC BY-SA"], ["bwv944-2", 3342, "944", "CC BY-SA"],
];
test("D1681: in the MORE tab, provisional, with credit", () => {
  const ids = MORE_SECTIONS.flatMap((s) => s.ids);
  for (const [id] of P) {
    assert.ok(ids.includes(id), id);
    assert.equal(liteTabOf(id), "MORE");
    assert.match(fugueById(id).credit!, /PROVISIONAL UNTIL ORNAMENT CHECK/);
  }
});
test("D1681: every note of the file, none added", () => {
  for (const [id, n] of P) {
    const f = fugueById(id);
    assert.equal(f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0), n, id);
  }
});
test("D1681: share-alike credits name the licence; sources carry their terms", () => {
  for (const [id, , d, lic] of P) {
    const p = new URL(`../data/sources/bach-${d}/SOURCE.md`, import.meta.url);
    assert.ok(existsSync(p), d);
    const t = readFileSync(p, "utf8");
    assert.match(t, /provisional/i);
    assert.match(t, new RegExp(lic.replace("Creative Commons|","")));
    if (lic.includes("SA")) assert.match(fugueById(id).credit!, /CC BY-SA 3\.0/);
  }
});
