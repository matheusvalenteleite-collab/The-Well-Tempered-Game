/** D1683: BWV 904 (fantasia), 902 (prelude, fughetta) and 925 read from PDMX MusicXML, developer MORE tab only, provisional, no note added. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
// id, note attacks in the file (tie continuations not counted; = lines + band notes), source folder, licence
const P: [string, number, string, string][] = [
  ["bwv904", 815, "904", "CC0"], ["bwv902-1", 633, "902", "Public Domain"], ["bwv902-2", 643, "902", "Public Domain"], ["bwv925", 444, "925", "Public Domain"],
];
test("D1683: in the MORE tab, provisional, with credit", () => {
  const ids = MORE_SECTIONS.flatMap((s) => s.ids);
  for (const [id] of P) {
    assert.ok(ids.includes(id), id);
    assert.equal(liteTabOf(id), "MORE");
    assert.match(fugueById(id).credit!, /PROVISIONAL UNTIL ORNAMENT CHECK/);
  }
});
test("D1683: every note of the file, none added", () => {
  for (const [id, n] of P) {
    const f = fugueById(id);
    assert.equal(f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0), n, id);
  }
});
test("D1683: bars and metres as printed", () => {
  assert.deepEqual(["bwv904", "bwv902-1", "bwv902-2", "bwv925"].map((i) => [fugueById(i).bars.length, fugueById(i).meter]), [[85, "2/2"], [33, "3/4"], [60, "3/8"], [18, "4/4"]]);
});
test("D1683: the sources carry their terms", () => {
  for (const [, , d, lic] of P) {
    const p = new URL(`../data/sources/bach-${d}/SOURCE.md`, import.meta.url);
    assert.ok(existsSync(p), d);
    const t = readFileSync(p, "utf8");
    assert.match(t, /provisional/i);
    assert.ok(t.includes(lic) || (lic === "Public Domain" && /public-domain/.test(t)), d);
  }
});
