/**
 * D1944: Suite in C minor for lute, BWV 997 (five movements, in A minor), Mutopia 50-54 (Public Domain), developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost (the Gigue's 38 graces are kept as ornaments, so they do not count as notes).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = [1, 2, 3, 4, 5].map((n) => `bwv997-${n}`);
/** Notes kept (lines + band) against the LilyPond's own 986, 1581, 948 (repeats unfolded), 946 and 1332, less the Gigue's 38 acciaccaturas. */
const KEPT = [986, 1581, 948, 908, 1332];
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1944: five movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv997-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite997")?.ids, IDS);
});

test("D1944: MORE-only, provisional label, Public Domain credit, metres", () => {
  const meters = ["4/4", "6/8", "3/4", "6/8", "6/8"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK/, id);
    assert.match(f.title, /^Suite in C minor for lute \(in A minor\), BWV 997/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1944: the notes as the LilyPond has them", () => {
  IDS.forEach((id, i) => assert.equal(total(fugueById(id)), KEPT[i], id));
});

test("D1944: the source folder carries its licence and the provisional label", () => {
  const p = new URL("../data/sources/bach-997/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /Public Domain/);
  assert.match(t, /provisional/i);
});
