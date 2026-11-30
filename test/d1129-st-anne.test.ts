/**
 * D1129: the St Anne fugue, BWV 552/2, from PDMX's MuseScore 5081094 (CC0), its voices from the voice map (bwv552-2-voices.json), corrected from the
 * Bach-Gesellschaft print (ST_ANNE_FIXES; data/sources/clavier-uebung-3/ST-ANNE-FIXES.md): 117 bars in three metres, five voices, the pedal silent in
 * section II, the print's ornament signs.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { pieceWord } from "../src/bench/piece-word.ts";
import { parsePitch } from "../src/music/pitch.ts";

await loadExtras();
const f = fugueById("bwv552-2");
const bar = (n: number) => f.bars.find((b) => b.n === n)!.on;
const q = f.tpq;
const has = (v: number, n: number, quarters: number, pitch: string, dur?: number) =>
  f.voices[v].some((x) => x[0] === bar(n) + quarters * q && x[2] === parsePitch(pitch).midi && (dur === undefined || x[1] === dur * q));

test("D1129: one piece of five voices, 117 bars numbered as printed, in collection cu3", () => {
  assert.equal(f.collection, "cu3");
  assert.equal(f.bwv, "552/2");
  assert.equal(f.key, "Eb");
  assert.deepEqual(f.voiceNames, ["Soprano", "Alto", "Tenor", "Bass", "Pedal"]);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 117 }, (_, i) => i + 1));
  assert.deepEqual(f.voices.map((v) => v.length), [572, 482, 715, 646, 159]);
  assert.equal(f.defaultVoice, 2);
  assert.deepEqual(f.playable, [0, 1, 2, 3]);
  assert.equal(pieceWord(f), "FUGA");
});

test("D1129: three metres, 4/2 to bar 36, 6/4 from 37, 12/8 from 82, each bar as long as its metre", () => {
  assert.equal(f.meter, "4/2");
  assert.deepEqual(f.meters, [
    { on: 0, meter: "4/2" },
    { on: bar(37), meter: "6/4" },
    { on: bar(82), meter: "12/8" },
  ]);
  const len = (n: number) => (n < 117 ? bar(n + 1) : f.length) - bar(n);
  for (let n = 1; n <= 117; n++) assert.equal(len(n), (n < 37 ? 8 : 6) * q, `bar ${n}`);
});

test("D1129: the pedal an octave up (nothing under C2), holding section I's last chord into bar 37, then silent to bar 81", () => {
  const ped = f.voices[4];
  assert.equal(Math.min(...ped.map((n) => n[2])), 36);
  assert.ok(has(4, 37, 0, "Eb2", 3));
  assert.equal(ped.filter((n) => n[0] > bar(37) && n[0] < bar(82)).length, 0);
  assert.equal(ped.filter((n) => n[0] >= bar(82)).length, 95);
});

test("D1129: each voice one line (no two notes of a voice sounding at once)", () => {
  for (const [vi, v] of f.voices.entries())
    for (let i = 1; i < v.length; i++) assert.ok(v[i][0] >= v[i - 1][0] + v[i - 1][1], `voice ${vi} at ${v[i][0]}`);
});

test("D1129: the corrections from the Bach-Gesellschaft print applied", () => {
  assert.ok(has(3, 33, 0, "Eb4", 3), "33: the dotted half");
  assert.ok(has(3, 34, 7, "Eb4"));
  assert.ok(has(0, 36, 2, "Eb5") && !has(0, 36, 2, "F5"));
  assert.ok(has(3, 41, 3, "Ab3"));
  assert.ok(!f.voices[3].some((n) => n[0] === bar(46)), "46: the bass's B-flat tied over from bar 45");
  assert.ok(has(2, 48, 5.5, "D4"));
  assert.ok(has(1, 52, 0, "G4", 6.5), "52-53: the alto's G tied");
  assert.ok(has(2, 68, 0, "E3", 1) && has(2, 68, 1, "F3", 1) && has(2, 68, 3, "G3", 2) && has(3, 68, 1, "F3", 3));
  assert.ok(has(1, 70, 0, "G4"));
  assert.ok(has(2, 73, 1, "C4", 2) && has(2, 73, 3, "B3", 1));
  assert.ok(has(1, 74, 0, "C5", 2) && has(1, 74, 2, "Bb4", 1));
  assert.ok(has(1, 78, 1.5, "C5"));
  assert.ok(has(1, 81, 4, "B4"), "81: B natural, as printed (the bar's natural)");
  assert.ok(has(2, 86, 4.25, "D4"));
  assert.ok(has(0, 99, 1.5, "Db5"));
  assert.ok(has(0, 101, 0.75, "B4"), "101: B natural, as printed");
  assert.ok(has(0, 103, 1.25, "A4"));
  assert.ok(has(1, 113, 3, "Bb4", 3));
  assert.ok(has(0, 114, 1.25, "C5"));
  // The notes PDMX doubles in a second layer, left out: one note at each of these places.
  for (const [n, at, p] of [[41, 2, "Bb3"], [85, 1.5, "D4"], [89, 0.75, "D4"], [94, 1.5, "Bb3"], [103, 0.5, "Bb3"]] as const)
    assert.ok(!f.voices.some((v) => v.some((x) => x[0] === bar(n) + at * q && x[2] === parsePitch(p).midi)), `${n}: no ${p}`);
});

test("D1129: the print's ornament signs: two short trills, the last bar's mordent and its Doppelt-Cadence und Mordant", () => {
  const at = (n: number, quarters: number) => bar(n) + quarters * q;
  assert.deepEqual(f.ornaments, [
    [0, at(58, 4), "W", null],
    [2, at(61, 1), "W", null],
    [0, at(117, 0), "M", null],
    [0, at(117, 1.5), "DR", null],
  ]);
});

test("D1129: the entries of the three subjects from the table (data/touch/552-entries.txt): subject 1 in all three sections, subject 2 from bar 37, subject 3 from bar 82", async () => {
  const { fugueById: byId, loadExtras: load } = await import("../src/touch/fugue.ts");
  await load();
  const g = byId("bwv552-2");
  const bar = (on: number) => g.bars.filter((b) => b.on <= on).at(-1)!.n;
  const of = (t: number) => g.entries.filter((e) => (e.theme ?? 1) === t);
  assert.ok(of(1).length >= 20 && of(2).length >= 6 && of(3).length >= 10);
  assert.ok(of(1).some((e) => bar(e.on) < 37) && of(1).some((e) => bar(e.on) >= 37 && bar(e.on) < 82) && of(1).some((e) => bar(e.on) >= 82));
  assert.ok(of(2).every((e) => bar(e.on) >= 37 && bar(e.on) < 82));
  assert.ok(of(3).every((e) => bar(e.on) >= 82));
  assert.equal(bar(of(2)[0].on), 37);
  assert.equal(bar(of(3)[0].on), 82);
  // the pedal's subject 3 (bar 104) and its subject 1 in the last bars
  assert.ok(of(3).some((e) => e.voice === 4 && bar(e.on) === 104));
});
