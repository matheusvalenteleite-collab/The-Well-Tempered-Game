/**
 * Dnew-imports-dec7b: BWV 1006a (Mutopia, CC BY-SA 3.0), 1027 and 1000 (PDMX, CC0), developer MORE tab only, "provisional",
 * no note added and none lost (counts are the sources' own, ties joined, graces left out).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);
const PIECES: { sec: string; ids: string[]; kept: number[]; folder: string; licence: RegExp }[] = [
  { sec: "suite1006a", ids: [1, 2, 3, 4, 5, 6, 7].map((n) => `bwv1006a-${n}`), kept: [1744, 334, 854, 237, 249, 354, 434], folder: "bach-1006a", licence: /CC BY-SA 3\.0/ },
  { sec: "suite1027", ids: [1, 2, 3, 4].map((n) => `bwv1027-${n}`), kept: [1011, 2241, 528, 2085], folder: "bach-1027", licence: /CC0/ },
  { sec: "suite1000", ids: ["bwv1000-1"], kept: [1680], folder: "bach-1000", licence: /CC0/ },
];

test("Dnew-imports-dec7b: sections in order, MORE-only, provisional credit", () => {
  for (const p of PIECES) {
    assert.deepEqual(MORE_SECTIONS.find((s) => s.id === p.sec)?.ids, p.ids, p.sec);
    for (const id of p.ids) {
      assert.equal(liteTabOf(id), "MORE", id);
      assert.match(fugueById(id).credit!, /PROVISIONAL/, id);
    }
  }
});

test("Dnew-imports-dec7b: no note added and none lost", () => {
  for (const p of PIECES) p.ids.forEach((id, i) => assert.equal(total(fugueById(id)), p.kept[i], id));
  assert.ok(MORE_BACH.some((f) => f.id === "bwv1000-1"));
});

test("Dnew-imports-dec7b: each source folder carries its licence and 'provisional'", () => {
  for (const p of PIECES) {
    const u = new URL(`../data/sources/${p.folder}/SOURCE.md`, import.meta.url);
    assert.ok(existsSync(u), p.folder);
    const t = readFileSync(u, "utf8");
    assert.match(t, p.licence, p.folder);
    assert.match(t, /provisional/i, p.folder);
  }
});
