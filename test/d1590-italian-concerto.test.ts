/**
 * D1590: the Italian Concerto, BWV 971 (three movements), the first piece added by the /add-piece skill: Mutopia 1826 (CC BY-SA 3.0),
 * no note added and none lost; read whole against the print (D2174).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const IDS = ["bwv971-1", "bwv971-2", "bwv971-3"];
/**
 * The notes of the LilyPond score of each movement (graces excluded: 2311, 1082, 2725) with D2174's corrections from the print: I one note fewer; II one tied, one
 * tied note split where its shake begins; III seven added, one fewer.
 */
const SOURCE_NOTES: Record<string, number> = { "bwv971-1": 2310, "bwv971-2": 1082, "bwv971-3": 2731 };
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1590: three movements, in order, their own MORE section", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith("bwv971-")).map((f) => f.id), IDS);
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "suite971")?.ids, IDS);
});

test("D1590: MORE-only, the share-alike credit, real names and metres", () => {
  const meters = ["2/4", "3/4", "2/2"];
  IDS.forEach((id, i) => {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /CC BY-SA 3\.0$/, id);
    assert.match(f.title, /^Italian Concerto in F major, BWV 971/, id);
    assert.equal(f.meter, meters[i], id);
  });
});

test("D1590: no note added and none lost: lines plus band voices hold exactly the print's notes", () => {
  for (const id of IDS) assert.equal(total(fugueById(id)), SOURCE_NOTES[id], id);
});

test("D1590: the source folder carries its licence terms", () => {
  const p = new URL("../data/sources/bach-971/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /CC BY-SA 3\.0/);
  assert.match(t, /no longer provisional/);
});

test("D2174: the print's readings where the typed copies were wrong", () => {
  const at = (id: string, bar: number, place: number) => {
    const f = fugueById(id);
    const on = (bar - 1) * f.barTicks + place * 4 * f.tpq;
    return [...f.voices.flat(), ...(f.bandVoices ?? []).flatMap((b) => b.notes)].filter((n) => n[0] === on).map((n) => n[2]).sort((a, b) => a - b);
  };
  assert.ok(at("bwv971-1", 16, 7 / 16).includes(72) && at("bwv971-1", 178, 7 / 16).includes(72)); // C5
  assert.ok(at("bwv971-2", 9, 1 / 8).includes(48) && !at("bwv971-2", 9, 1 / 8).includes(52)); // C3, not E3
  assert.ok(at("bwv971-2", 34, 17 / 32).includes(75)); // E flat 5
  assert.ok(at("bwv971-3", 137, 3 / 4).includes(84)); // C6
  assert.ok(!at("bwv971-3", 191, 0).includes(77)); // no F5
});

test("D2174: the print's long shakes with a hook are in the game", () => {
  const kinds = (id: string) => (fugueById(id).ornaments ?? []).map((o) => o[2]).filter((k) => /[DU]/.test(k));
  assert.deepEqual(kinds("bwv971-1"), ["D", "D", "D", "D"]);
  assert.deepEqual(kinds("bwv971-2"), ["U", "D", "D", "D"]);
  assert.deepEqual(kinds("bwv971-3"), ["D", "D"]);
});
