/**
 * Dnew-imports-dec7: BWV 999 (Mutopia 60), 1042 (Mutopia 29), 1047 (Mutopia 1680), all Public Domain, and 1014, 1015 (PDMX, CC0, written a semitone low and read up),
 * developer MORE tab only, "provisional", no note added and none lost (zero-length graces are kept as ornaments and are not counted).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);
const PIECES: { bwv: number; ids: string[]; meters: string[]; kept: number[]; folder: string; licence: RegExp }[] = [
  { bwv: 999, ids: ["bwv999"], meters: ["3/4"], kept: [509], folder: "bach-999", licence: /Public Domain/ },
  { bwv: 1042, ids: ["bwv1042-1", "bwv1042-2", "bwv1042-3"], meters: ["2/2", "3/4", "3/8"], kept: [6883, 1592, 2414], folder: "bach-1042", licence: /Public Domain/ },
  { bwv: 1047, ids: ["bwv1047-1", "bwv1047-2", "bwv1047-3"], meters: ["2/2", "3/4", "2/4"], kept: [9094, 977, 3479], folder: "bach-1047", licence: /Public Domain/ },
  { bwv: 1014, ids: [1, 2, 3, 4].map((n) => `bwv1014-${n}`), meters: ["6/4", "2/2", "4/4", "3/4"], kept: [1556, 3522, 1166, 3759], folder: "bach-1014", licence: /CC0/ },
  { bwv: 1015, ids: [1, 2, 3, 4].map((n) => `bwv1015-${n}`), meters: ["6/8", "3/4", "4/4", "2/2"], kept: [1032, 3227, 1259, 4180], folder: "bach-1015", licence: /CC0/ },
];

for (const p of PIECES) {
  test(`BWV ${p.bwv}: movements in order, MORE-only, provisional, metres`, () => {
    assert.deepEqual(MORE_BACH.filter((f) => f.id === p.ids[0] || (p.ids.length > 1 && f.id.startsWith(`bwv${p.bwv}-`))).map((f) => f.id), p.ids);
    assert.deepEqual(MORE_SECTIONS.find((s) => s.ids[0] === p.ids[0])?.ids, p.ids);
    p.ids.forEach((id, i) => {
      const f = fugueById(id);
      assert.equal(liteTabOf(id), "MORE", id);
      assert.match(f.credit!, /PROVISIONAL/, id);
      assert.equal(f.meter, p.meters[i], id);
      assert.equal(total(f), p.kept[i], `${id}: notes kept`);
    });
  });

  test(`BWV ${p.bwv}: the source folder carries its licence and "provisional"`, () => {
    const u = new URL(`../data/sources/${p.folder}/SOURCE.md`, import.meta.url);
    assert.ok(existsSync(u));
    const t = readFileSync(u, "utf8");
    assert.match(t, p.licence);
    assert.match(t, /provisional/i);
    assert.match(t, /no independent second source/i);
  });
}

test("BWV 1014 and 1015: written a semitone low, read up to the printed key", () => {
  assert.equal(fugueById("bwv1014-1").key, "b");
  assert.equal(fugueById("bwv1014-4").key, "b");
  assert.match(fugueById("bwv1015-1").credit!, /SEMITONE LOW/);
});
