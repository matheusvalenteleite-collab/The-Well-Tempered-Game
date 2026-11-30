/**
 * D1144: the St Anne prelude, BWV 552/1 ("Praeludium pro Organo pleno"), from PDMX's MuseScore 5081094 (CC0, its measures 1-205), its five lines from
 * the voice map (bwv552-1-voices.json, written by tools/touch/st-anne-prelude-voices.ts), corrected from the Bach-Gesellschaft print
 * (ST_ANNE_PRELUDE_FIXES; data/sources/clavier-uebung-3/ST-ANNE-PRELUDE-FIXES.md): 205 bars in 2/2, five single lines, a chord's fifth manual note a
 * band-only note, every note of the file sounding but a second notehead on one key, the print's ornaments, no level marks.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { pieceWord } from "../src/bench/piece-word.ts";
import { parsePitch } from "../src/music/pitch.ts";
import { PRESETS } from "../src/touch/sound/presets.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";

await loadExtras();
const f = fugueById("bwv552-1");
const bar = (n: number) => f.bars.find((b) => b.n === n)!.on;
const s16 = f.tpq / 4;
const at = (v: number, n: number, sixteenths: number) => f.voices[v].filter((x) => x[0] === bar(n) + sixteenths * s16);
const midi = (p: string) => parsePitch(p).midi;
const band = f.bandVoices ?? [];

test("D1144: one piece of five voices, 205 bars in 2/2, the first of Clavier-Übung III (the fugue the 27th)", () => {
  assert.equal(f.collection, "cu3");
  assert.equal(f.bwv, "552/1");
  assert.equal(f.key, "Eb");
  assert.equal(f.number, 1);
  assert.equal(fugueById("bwv552-2").number, 27);
  assert.equal(f.short, "PRELUDE");
  assert.equal(pieceWord(f), "PRAELUDIUM");
  assert.equal(pieceWord(fugueById("bwv552-2")), "FUGA");
  assert.equal(f.meter, "2/2");
  assert.deepEqual(f.voiceNames, ["Soprano", "Alto", "Tenor", "Bass", "Pedal"]);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 205 }, (_, i) => i + 1));
  for (let n = 1; n < 205; n++) assert.equal(bar(n + 1) - bar(n), 4 * f.tpq, `bar ${n}`);
  assert.equal(f.defaultVoice, 0);
  assert.deepEqual(f.playable, [0, 1, 2, 3]);
  assert.equal(f.entries.length, 0);
});

test("D1144: each of the five voices one line (no two notes of a voice at once); the pedal an octave up, nothing under C2", () => {
  for (const [vi, v] of f.voices.entries())
    for (let i = 1; i < v.length; i++) assert.ok(v[i][0] >= v[i - 1][0] + v[i - 1][1], `voice ${vi} at ${v[i][0]}`);
  assert.equal(Math.min(...f.voices[4].map((n) => n[2])), midi("C2"));
  assert.equal(f.voices[4].length, 427);
  // the manual lines, each well filled (no dull line offered)
  for (const v of [0, 1, 2, 3]) assert.ok(f.voices[v].length > 650, `voice ${v}: ${f.voices[v].length}`);
});

test("D1144: every note of the file sounds (the chord tones as band-only notes), but a second notehead on one key and the fixes' removals and ties", () => {
  const x = readMusicXml("data/sources/clavier-uebung-3/pdmx/5081094.mxl");
  const file = x.parts[0].notes.filter((n) => n[0] < x.measures[205].on);
  assert.equal(file.length, 3625);
  const map = JSON.parse(readFileSync("data/sources/clavier-uebung-3/pdmx/bwv552-1-voices.json", "utf8")).bars as Record<string, number[]>;
  const codes = Object.values(map).flat();
  assert.equal(codes.length, 3625);
  const doubled = codes.filter((c) => c < 0).length;
  const banded = codes.filter((c) => c >= 10).length;
  assert.equal(doubled, 14);
  assert.equal(banded, 19);
  // a note left out has its twin: the same onset and pitch in another layer
  const key = (n: (typeof file)[number]) => `${n[0]}:${midi(n[2])}`;
  const count = new Map<string, number>();
  for (const n of file) count.set(key(n), (count.get(key(n)) ?? 0) + 1);
  assert.equal([...count.values()].reduce((t, c) => t + c - 1, 0), doubled);
  // the sounding notes: the file's, less the 14 doubled, the 5 the print lacks, the 3 tied on
  const sounding = f.voices.flat().length + band.reduce((t, b) => t + b.notes.length, 0);
  assert.equal(sounding, 3625 - doubled - 5 - 3);
  assert.deepEqual(band.map((b) => b.of).sort(), [1, 2, 3]);
  assert.equal(band.reduce((t, b) => t + b.notes.length, 0), banded - 5);
  // the pitches, as a multiset: the file's (the pedal an octave up) less the doubled, the removed and the tied
  const pitches = (ms: number[]) => ms.reduce((m, p) => m.set(p, (m.get(p) ?? 0) + 1), new Map<number, number>());
  const want = pitches(file.map((n) => midi(n[2]) + (n[3] === 3 ? 12 : 0)));
  for (const p of [...[...count.entries()].flatMap(([k, c]) => Array(c - 1).fill(Number(k.split(":")[1]))), ...Array(5).fill(midi("D4")), midi("D5"), midi("F4"), midi("Bb3")])
    want.set(p, want.get(p)! - 1);
  want.set(midi("C4"), want.get(midi("C4"))! - 1);
  want.set(midi("D4"), want.get(midi("D4"))! + 1);
  const have = pitches([...f.voices.flat(), ...band.flatMap((b) => b.notes)].map((n) => n[2]));
  assert.deepEqual(new Map([...have].sort((a, b) => a[0] - b[0])), new Map([...want].filter(([, c]) => c > 0).sort((a, b) => a[0] - b[0])));
});

test("D1144: the corrections from the Bach-Gesellschaft print applied", () => {
  // bar 1: B♭4 held, then A♭4 G4 F4 in thirty-seconds into beat 3
  assert.deepEqual(f.voices[0].filter((n) => n[0] >= bar(1) && n[0] < bar(1) + 8 * s16).map((n) => [(n[0] - bar(1)) / s16, n[1] / s16, n[2]]), [
    [0, 6.5, midi("Bb4")],
    [6.5, 0.5, midi("Ab4")],
    [7, 0.5, midi("G4")],
    [7.5, 0.5, midi("F4")],
  ]);
  // the echoes' runs: four thirty-seconds before the bar
  for (const [v, n, p] of [[0, 34, "Ab4"], [0, 36, "Eb5"], [0, 38, "Eb5"], [0, 113, "Db5"], [1, 115, "Ab4"], [1, 117, "Ab4"]] as const) {
    assert.equal(at(v, n, 14)[0]?.[2], midi(p), `bar ${n}`);
    assert.equal(at(v, n, 14)[0][1], s16 / 2, `bar ${n}`);
  }
  for (const n of [30, 203]) assert.equal(at(0, n, 0)[0][1], 6.5 * s16, `bar ${n}`);
  for (const n of [32, 111]) assert.equal(at(0, n, 8)[0][1], 6.5 * s16, `bar ${n}`);
  // bars 22 and 195: no D4 beside the G3 and the B♭3; bar 174: no second D4 beside the C4
  const anyAt = (n: number, sixteenths: number, p: string) => [...f.voices, ...band.map((b) => b.notes)].some((v) => v.some((x) => x[0] === bar(n) + sixteenths * s16 && x[2] === midi(p)));
  for (const n of [22, 195]) assert.ok(!anyAt(n, 0, "D4") && !anyAt(n, 11, "D4") && anyAt(n, 0, "G3") && anyAt(n, 11, "Bb3"), `bar ${n}`);
  assert.ok(!anyAt(174, 5, "D4") && anyAt(174, 5, "C4"));
  // bar 123: D4, as bar 44 a fourth up
  assert.ok(at(2, 123, 12).some((n) => n[2] === midi("D4")) && !anyAt(123, 12, "C4"));
  // ties over the bar as bars 6-7 and 11-12
  assert.ok(!anyAt(180, 0, "Bb3") && !anyAt(185, 0, "D5") && !anyAt(185, 0, "F4"));
  assert.ok(f.voices[0].some((n) => n[0] === bar(184) + 8 * s16 && n[2] === midi("D5") && n[1] === 16 * s16));
});

test("D1144: the print's ornament signs (D206): single signs, the four appoggiaturas of the echoes", () => {
  const orn = f.ornaments ?? [];
  assert.equal(orn.length, 49);
  assert.ok(orn.every((o) => !/WW|TT/.test(o[2])));
  const sign = (n: number, sixteenths: number) => orn.find((o) => o[1] === bar(n) + sixteenths * s16)?.[2];
  assert.equal(sign(1, 0), "W");
  assert.equal(sign(12, 8), "W");
  assert.equal(sign(185, 8), "W");
  assert.equal(sign(104, 0), "T");
  assert.equal(sign(25, 0), "T");
  assert.equal(orn.filter((o) => o[4]?.length).length, 4);
});

test("D1144: no level marks: the echoes' piano and forte are registration, the prelude on the fugue's full organ, one colour", () => {
  assert.ok(!("levels" in f) && !("dynamics" in f));
  assert.ok(band.every((b) => !("as" in b) || b.as === undefined));
  assert.equal(PIECE_SOUND["bwv552-1"], "chamberOrgan");
  const organ = PRESETS.find((p) => p.id === "chamberOrgan")!;
  assert.deepEqual(organ.pieces?.["bwv552-1"], organ.pieces?.["bwv552-2"]);
});
