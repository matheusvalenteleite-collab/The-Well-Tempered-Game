/**
 * D2003: five Bach organ works from PDMX MusicXML (CC0), developer MORE tab only (ORGAN FUGUES),
 * provisional, whole works; no note added or dropped, unisons of two layers merged (D363).
 * BWV 541 was skipped (the file holds 165 of 188 bars).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf } from "../src/bench/lite.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).filter((b) => !b.as).reduce((t, b) => t + b.notes.length, 0); // D2022: a 16′ reed seat (bandVoices .as) is a stop, not notes of the score

// id: [notes kept, bars, meter]
const PIECES: Record<string, [number, number, string]> = {
  "bwv531-1": [1009, 40, "4/4"], "bwv531-2": [1898, 74, "4/4"],
  "bwv540-1": [4525, /* D2178 */ 438, "3/8"], "bwv540-2": [2030 /* D2178 */, 170, "2/2"],
  "bwv549-1": [545, 29, "4/4"], "bwv549-2": [1509, 59, "4/4"],
  "bwv569": [1759, 152, "3/4"], "bwv572": [3129, 203, "12/8"],
};

test("D2003: MORE tab only, in the organ-fugues section, provisional credit", () => {
  for (const id of Object.keys(PIECES)) {
    assert.equal(liteTabOf(id), "MORE", id);
    const f = fugueById(id);
    assert.equal(f.collection, "ofugue", id);
    assert.match(f.credit ?? "", id.startsWith("bwv540") ? /PDMX.*CC0.*CORRECTED FROM THE PRINT/i : /PDMX.*CC0.*PROVISIONAL/i, id);
    assert.equal(f.voices.length, 4, id);
  }
});

test("D2003: notes, bars and meters as read from the files", () => {
  for (const [id, [notes, bars, meter]] of Object.entries(PIECES)) {
    const f = fugueById(id);
    assert.equal(total(f), notes, `${id} notes`);
    assert.equal(f.bars!.length, bars, `${id} bars`);
    assert.equal(f.meter, meter, id);
  }
  // Whole works: the movements add up to the print's bars (531: 114, 540: 608, 549: 88).
  const b = (id: string) => PIECES[id][1];
  assert.equal(b("bwv531-1") + b("bwv531-2"), 114);
  assert.equal(b("bwv540-1") + b("bwv540-2"), 608);
  assert.equal(b("bwv549-1") + b("bwv549-2"), 88);
});

test("D2003: BWV 541 is not imported (its file is incomplete)", () => {
  assert.ok(!/"bwv541[-"]/.test(readFileSync("data/touch/extras-index.json", "utf8")));
});

test("D2003: SOURCE.md names the licence and says provisional", () => {
  for (const n of [531, 540, 549, 569, 572]) {
    const p = `data/sources/bach-${n}/SOURCE.md`;
    assert.ok(existsSync(p), p);
    const s = readFileSync(p, "utf8");
    assert.match(s, /CC0/, p);
    assert.match(s, /provisional/i, p);
  }
});
