/** D1682: batch 2's keyboard pieces read from PDMX MusicXML, developer MORE tab only, provisional, no note added. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS, SET_ASIDE } from "../src/bench/lite.ts";

await loadExtras();
// id, notes (voices + band voices), source folder, licence
const P: [string, number, string, string][] = [
  ["bwv914", 2980, "914", "Public Domain"], ["bwv917", 654, "917", "CC0"], ["bwv927", 357, "927", "CC0"], ["bwv929", 297, "929", "CC0"],
  ["bwv931", 141, "931", "Public Domain"], ["bwv953", 904, "953", "CC0"], ["bwv961", 562, "961", "Public Domain"],
];
test("D1682: in the MORE tab, provisional, with credit", () => {
  const ids = MORE_SECTIONS.flatMap((s) => s.ids);
  for (const [id] of P) {
    if (!SET_ASIDE.includes(id)) { // D2168
      assert.ok(ids.includes(id), id);
      assert.equal(liteTabOf(id), "MORE");
    }
    assert.match(fugueById(id).credit!, /PROVISIONAL UNTIL ORNAMENT CHECK/);
  }
});
test("D1682: every note of the file, none added", () => {
  for (const [id, n] of P) {
    const f = fugueById(id);
    assert.equal(f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0), n, id);
  }
});
test("D1682: the sources carry their terms", () => {
  for (const [, , d, lic] of P) {
    const p = new URL(`../data/sources/bach-${d}/SOURCE.md`, import.meta.url);
    assert.ok(existsSync(p), d);
    const t = readFileSync(p, "utf8");
    assert.match(t, /provisional/i);
    assert.ok(t.includes(lic), d);
  }
});
