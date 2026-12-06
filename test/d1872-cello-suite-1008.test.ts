/**
 * D1872: Suite No. 2 for cello, BWV 1008 (seven movements), Mutopia (CC BY-SA 3.0), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5, 6, 7].map((n) => `bwv1008-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 649, 372, 371, 204, 140, 118, 407 (no unison merged). */
const KEPT = [649, 372, 371, 204, 140, 118, 407];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1872: seven movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1008-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1008")?.ids, IDS);
});

test("D1872: MORE-only, provisional label, CC BY-SA credit, metres", () => {
  const meters = ["3/4", "4/4", "3/4", "3/4", "3/4", "3/4", "3/8"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /CC BY-SA 3\.0 · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Suite No\. 2 in D minor for cello, BWV 1008/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1872: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1872: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1008/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /CC BY-SA 3\.0|Attribution-ShareAlike/);
  assert.match(t, /provisional/i);
});
