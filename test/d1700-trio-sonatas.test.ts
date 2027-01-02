/**
 * D1700: the organ trio sonatas of batch 3, so far BWV 528 and 529 (Mutopia, public domain), six movements, developer MORE tab only,
 * labelled "provisional until ornament check", no note added and none lost. The others join as sources are found
 * (docs/reports/BWV-IMPORT-BATCH3.md).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const WORKS: Record<number, string[]> = { 528: ["bwv528-1", "bwv528-2", "bwv528-3"], 529: ["bwv529-1", "bwv529-2", "bwv529-3"] };
/** Notes of the LilyPond scores (tools/touch/lily_json.py --as-written) at import: right hand + left hand + pedal. */
const SOURCE_NOTES: Record<string, number> = {
  "bwv528-1": 459 + 470 + 309, "bwv528-2": 549 + 505 + 301, "bwv528-3": 559 + 528 + 288,
  "bwv529-1": 1156 + 1183 + 528, "bwv529-2": 686 + 599 + 243, "bwv529-3": 803 + 753 + 502,
};
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1700: each trio sonata is one section of its movements, in order", () => {
  for (const [bwv, ids] of Object.entries(WORKS)) {
    assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith(`bwv${bwv}-`)).map((f) => f.id), ids);
    assert.deepEqual(MORE_SECTIONS.find((s) => s.id === `suite${bwv}`)?.ids, ids);
  }
});

test("D1700: MORE-only, provisional, three voices (hands and pedal)", () => {
  for (const id of Object.values(WORKS).flat()) {
    const f = fugueById(id);
    assert.equal(liteTabOf(id), "MORE", id);
    assert.match(f.credit!, /PUBLIC DOMAIN · ORNAMENTS CHECKED AGAINST THE PRINT · NOTES PROVISIONAL/, id);
    assert.match(f.title, /^Trio Sonata No\. [45] in /, id);
    assert.equal(f.voices.length, 3, id);
  }
});

test("D1700: no note added and none lost", () => {
  for (const id of Object.values(WORKS).flat()) assert.equal(total(fugueById(id)), SOURCE_NOTES[id], id);
});

test("D1700: source folders carry their terms", () => {
  for (const bwv of Object.keys(WORKS)) {
    const p = new URL(`../data/sources/bach-${bwv}/SOURCE.md`, import.meta.url);
    assert.ok(existsSync(p));
    const t = readFileSync(p, "utf8");
    assert.match(t, /Public Domain/i);
    assert.match(t, /provisional/i);
  }
});

/** D1701, D1702: BWV 525 and 1039 from PDMX (public domain, CC0). Notes of the file at import (rests and graces out, ties joined by the reader). */
const PDMX: Record<string, { ids: string[]; notes: number[]; credit: RegExp }> = {
  "525": { ids: ["bwv525-1", "bwv525-2", "bwv525-3"], notes: [1540, 1042, 1208], credit: /PUBLIC DOMAIN · ORNAMENTS CHECKED/ },
  "1039": { ids: ["bwv1039-1", "bwv1039-2", "bwv1039-3", "bwv1039-4"], notes: [998, 2175, 497, 2074], credit: /CC0 · PROVISIONAL/ },
};

test("D1701, D1702: BWV 525 and 1039 are shelves in order, MORE-only, provisional, three voices, nothing added or lost", () => {
  for (const [bwv, w] of Object.entries(PDMX)) {
    assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith(`bwv${bwv}-`)).map((f) => f.id), w.ids);
    assert.deepEqual(MORE_SECTIONS.find((s) => s.id === `suite${bwv}`)?.ids, w.ids);
    w.ids.forEach((id, i) => {
      const f = fugueById(id);
      assert.equal(liteTabOf(id), "MORE", id);
      assert.match(f.credit!, w.credit, id);
      assert.equal(f.voices.length, 3, id);
      assert.equal(total(f), w.notes[i], id);
    });
    assert.match(readFileSync(new URL(`../data/sources/bach-${bwv}/SOURCE.md`, import.meta.url), "utf8"), /provisional/i);
  }
});

// D2097: the slow movement's bar 1 holds only the upbeat quaver; its first repeat goes back to that upbeat, so it is written from bar 2 with an upbeat.
test("D1701: BWV 525's repeats and bar counts", () => {
  assert.deepEqual(["bwv525-1", "bwv525-2", "bwv525-3"].map((id) => fugueById(id).bars.length), [58, 30, 64]);
  assert.equal(fugueById("bwv525-1").repeats, undefined);
  assert.deepEqual(fugueById("bwv525-2").repeats!.map((r) => [r.fromBar, r.toBar]), [[2, 13], [14, 30]]);
  assert.deepEqual(fugueById("bwv525-3").repeats!.map((r) => [r.fromBar, r.toBar]), [[1, 32], [33, 64]]);
});

/** D1703: BWV 526, 527, 530 from the Tobis Notenarchiv (CC BY-NC 4.0). Notes of the file at import (rests and graces out, ties joined), the first endings the game leaves out not counted. */
const TOBIS: Record<string, { ids: string[]; notes: number[] }> = {
  "526": { ids: ["bwv526-1", "bwv526-2", "bwv526-3"], notes: [2019, 899, 2182] },
  // D2109: 527-I has two tied-in notes struck again for the trill the print sets on them (2097 notes in the file).
  "527": { ids: ["bwv527-1", "bwv527-2", "bwv527-3"], notes: [2097 + 2, 728, 2212] },
  "530": { ids: ["bwv530-1", "bwv530-2", "bwv530-3"], notes: [2337, 864, 2060] },
};

test("D1703: BWV 526, 527 and 530 are shelves in order, MORE-only, provisional, three voices, nothing added or lost", () => {
  for (const [bwv, w] of Object.entries(TOBIS)) {
    assert.deepEqual(MORE_BACH.filter((f) => f.id.startsWith(`bwv${bwv}-`)).map((f) => f.id), w.ids);
    assert.deepEqual(MORE_SECTIONS.find((s) => s.id === `suite${bwv}`)?.ids, w.ids);
    w.ids.forEach((id, i) => {
      const f = fugueById(id);
      assert.equal(liteTabOf(id), "MORE", id);
      assert.match(f.credit!, /CC BY-NC 4\.0 · ORNAMENTS CHECKED AGAINST THE PRINT · NOTES PROVISIONAL/, id);
      assert.equal(f.voices.length, 3, id);
      assert.equal(total(f), w.notes[i], id);
    });
    assert.match(readFileSync(new URL(`../data/sources/bach-${bwv}/SOURCE.md`, import.meta.url), "utf8"), /provisional/i);
  }
});

test("D1703: first endings left out, repeats kept (527/II bar 8; 530/II bars 16 and 41, the upbeat bar 0)", () => {
  assert.deepEqual(["bwv527-2", "bwv530-2"].map((id) => fugueById(id).bars.length), [33, 41]);
  // D2097: a half whose first ending is left out can't go round on the second ending, so it is not offered until first endings are played.
  assert.deepEqual(fugueById("bwv527-2").repeats!.map((r) => [r.fromBar, r.toBar]), [[10, 33]]);
  assert.equal(fugueById("bwv530-2").repeats, undefined);
  assert.equal(fugueById("bwv530-2").bars[0].n, 0);
});

test("D1702: BWV 1039's movements keep their metres and bar counts", () => {
  assert.deepEqual(PDMX["1039"].ids.map((id) => [fugueById(id).meter, fugueById(id).bars.length]), [["12/8", 28], ["3/4", 113], ["4/4", 18], ["2/2", 143]]);
});
