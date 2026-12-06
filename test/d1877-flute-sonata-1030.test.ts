/**
 * D1877: Sonata in B minor for flute and harpsichord, BWV 1030 (three movements), Mutopia (Public Domain, Urs Metzger's
 * autograph edition), developer MORE tab only, provisional until ornament check; no note added and none lost.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3].map((n) => `bwv1030-${n}`);
/** Notes kept (lines + band): the LilyPond's own 3943, 1231, 4029 (the last two with their endings played in turn) less ornaments kept as signs and merged unisons. */
const KEPT = [3921, 1205, 4013];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1877: three movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv1030-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite1030")?.ids, IDS);
});

test("D1877: MORE-only, provisional label, Public Domain credit, metres", () => {
  const meters = ["4/4", "6/8", "2/2"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Sonata in B minor for flute and harpsichord, BWV 1030/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1877: the notes as the LilyPond has them (merged unisons only)", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1877: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-1030/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
