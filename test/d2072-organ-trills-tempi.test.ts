/**
 * D2072, -2: the six printed short trills of BWV 540 (Toccata bars 272, 336: the pedal, written at 16-foot pitch and read an octave up)
 * and BWV 572 (bars 36, 70, 77, 122: the left hand's inner notes, which the band plays) reach the data; counts locked against the PDMX files
 * (540: 32 inverted-mordents in the file, 572: 11). The tempi of BWV 999, 1042, 1047, 1014, 1015 are quarter notes a minute (the table's unit).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";
import { readFileSync } from "node:fs";

await loadExtras();
const SRC = "data/sources/";
const wCount = (path: string) => readMusicXml(path).parts.flatMap((p) => p.ornaments).filter((o) => o.signs.includes("inverted-mordent")).length;

test("BWV 540: the Toccata's bars 272 and 336 carry their short trills on the pedal (octave moved with the line)", () => {
  const f = fugueById("bwv540-1");
  const bar = (n: number) => f.bars!.find((b) => b.n === n)!.on;
  for (const n of [272, 336]) {
    const on = bar(n) + 0; // the trill sits on the bar's first pedal note
    const o = f.ornaments!.filter((x) => x[0] === 3 && x[1] >= on && x[1] < bar(n + 1));
    assert.equal(o.length, 1, `bar ${n}`);
    assert.equal(o[0][2], "W");
    assert.ok(f.voices[3].some((nt) => nt[0] === o[0][1]), "the trill is on a pedal note");
  }
});

test("BWV 540 and 572: every inverted-mordent of the PDMX file is in the data", () => {
  const t = fugueById("bwv540-1"), u = fugueById("bwv540-2");
  const w540 = [...t.ornaments!, ...u.ornaments!].reduce((s, o) => s + (o[2].match(/W/g)?.length ?? 0), 0);
  const x540 = wCount(`${SRC}bach-540/pdmx/QmZh8gAN36jJZ8JnoV41U3ZiaQYaSPzkX7Knc8i1hJ7CuY.mxl`);
  assert.equal(x540, 32);
  // 540 holds one note with a doubled sign (WT): its W counts once, as in the file.
  // D2178: three signs the print has and the file lacks or writes otherwise (Toccata 225, Fugue 54 and 142), less Fugue 169's, which is not there.
  assert.equal(w540, 34);
  const f = fugueById("bwv572");
  const own = f.ornaments!.reduce((s, o) => s + (o[2].match(/W/g)?.length ?? 0), 0);
  const band = (f.bandVoices ?? []).reduce((s, b) => s + (b.orn ?? []).filter((o) => o[2] === "W").length, 0);
  assert.equal(wCount(`${SRC}bach-572/pdmx/Qmeg5Gb6nzwY1BJBth1fWcr9R5ULvvb164h1oEWnHGrsmP.mxl`), 11);
  assert.equal(own, 7);
  assert.equal(band, 4, "572's four left-hand trills sit on band notes");
  assert.equal(own + band, 11);
});

test("BWV 572: the band's trills are at bars 36, 70, 77 and 122", () => {
  const f = fugueById("bwv572");
  const bars = f.bars!;
  const barOf = (on: number) => bars.filter((b) => b.on <= on).at(-1)!.n;
  const got = (f.bandVoices ?? []).flatMap((b) => b.orn ?? []).map((o) => barOf(o[0])).sort((a, b) => a - b);
  assert.deepEqual(got, [36, 70, 77, 122]);
});

test("the five Dec 7 imports: tempi are quarter notes a minute (the proposals of NEW-IMPORTS-DEC7.md)", () => {
  const T = JSON.parse(readFileSync("data/tempi/more-bach.json", "utf8"));
  // median = reference; unit speed = the metre's own pulse at the PLAYED (normal) tempo.
  const ref: Record<string, number> = {
    bwv999: 66, "bwv1042-1": 132, "bwv1042-2": 54, "bwv1042-3": 126, "bwv1047-1": 120, "bwv1047-2": 60, "bwv1047-3": 120,
    "bwv1014-1": 52, "bwv1014-2": 112, "bwv1014-3": 62, "bwv1014-4": 112, "bwv1015-1": 78, "bwv1015-2": 112, "bwv1015-3": 60, "bwv1015-4": 132,
  };
  for (const [id, r] of Object.entries(ref)) assert.equal(T[id].median, r, id);
  // the pulses the proposals name: half 66 (1042-I), dotted quarter 84 and 52 (1042-III, 1015-I), half 66 (1015-IV) at the reference.
  assert.equal(T["bwv1042-1"].median / 2, 66);
  assert.equal((T["bwv1042-3"].median * 2) / 3, 84);
  assert.equal((T["bwv1015-1"].median * 2) / 3, 52);
  assert.equal(T["bwv1015-4"].median / 2, 66);
  // an existing piece's speed is untouched: the Italian Concerto's Presto, half note 88 = 176 quarters.
  assert.equal(T["bwv971-3"].median, 176);
});
