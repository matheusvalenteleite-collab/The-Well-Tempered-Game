/**
 * D1876: Suite No. 6 for cello, BWV 1012 (seven movements), Mutopia (CC BY-SA 3.0), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5, 6, 7].map((n) => `bwv1012-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 1349, 542, 639, 301, 258, 215, 656 less one acciaccatura kept as an ornament (Gavotte I) and one merged unison each in the Allemande and the Gigue (D363). */
const KEPT = [1349, 541, 639, 301, 257, 215, 655];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1876: seven movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1012-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1012")?.ids, IDS);
});

test("D1876: MORE-only, provisional label, CC BY-SA credit, metres", () => {
  const meters = ["12/8", "4/4", "3/4", "3/2", "4/4", "4/4", "6/8"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /CC BY-SA 3.0 · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Suite No. 6 in D major for cello, BWV 1012/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1876: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1876: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1012/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /CC BY-SA/);
  assert.match(t, /provisional/i);
});
