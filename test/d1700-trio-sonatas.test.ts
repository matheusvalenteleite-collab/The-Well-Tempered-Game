/**
 * D1700: the organ trio sonatas of batch 3, so far BWV 528 and 529 (Mutopia, public domain), six movements, developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost. The others join as sources are found
 * (docs/reports/BWV-IMPORT-BATCH3.md).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const WORKS: Record<number, string[]> = { 528: ["bwv528-1", "bwv528-2", "bwv528-3"], 529: ["bwv529-1", "bwv529-2", "bwv529-3"] };
/** Notes of the LilyPond scores (tools/touch/lily_json.py --as-written) at import: right hand + left hand + pedal. */
const SOURCE_NOTES: Record<string, number> = {
  "bwv528-1": 459 + 470 + 309, "bwv528-2": 549 + 505 + 301, "bwv528-3": 559 + 528 + 288,
  "bwv529-1": 1156 + 1183 + 528, "bwv529-2": 686 + 599 + 243, "bwv529-3": 803 + 753 + 502,
};
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1700: each trio sonata is one section of its movements, in order", () => {
  for (const [bwv, ids] of Object.entries(WORKS)) {
    assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith(`bwv${bwv}-`)).map((f) => f.id), ids);
    assert.deepEqual(MORE_SECTIONS.find((s) => s.id === `suite${bwv}`)?.ids, ids);
  }
});

test("D1700: MORE-only, provisional, three voices (hands and pedal)", () => {
  for (const id of Object.values(WORKS).flat()) {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Trio Sonata No\. [45] in /, id);
    assert.equal(f.voices.length, 3, id);
  }
});

test("D1700: no note added and none lost", () => {
  for (const id of Object.values(WORKS).flat()) assert.equal(total(fugueById(id)), SOURCE_NOTES[id], id);
});

test("D1700: source folders carry their terms", () => {
  for (const bwv of Object.keys(WORKS)) {
    const p = new URL(`../data/sources/bach-${bwv}/SOURCE.md`, import.meta.url);
    assert.ok(existsSync(p));
    const t = readFileSync(p, "utf8");
    assert.match(t, /Public Domain/i);
    assert.match(t, /provisional/i);
  }
});
