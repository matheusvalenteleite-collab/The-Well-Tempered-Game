/**
 * D1873: Suite No. 3 for cello, BWV 1009 (six movements), Mutopia (Public Domain), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5, 6].map((n) => `bwv1009-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 1007, 486, 495, 217, 349, 523 (no unison merged). */
const KEPT = [1007, 486, 495, 217, 349, 523];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1873: six movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1009-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1009")?.ids, IDS);
});

test("D1873: MORE-only, provisional label, CC BY-SA credit, metres", () => {
  const meters = ["3/4", "4/4", "3/4", "3/4", "2/2", "3/8"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Suite No. 3 in C major for cello, BWV 1009/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1873: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1873: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1009/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
