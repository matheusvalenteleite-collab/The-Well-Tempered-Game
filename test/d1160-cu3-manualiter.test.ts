/**
 * D1160: Clavier-Übung III's ten manualiter settings (BWV 672, 673, 674, 675, 679, 681, 683, 685, 687, 689) in MORE BACH › ORGAN › CLAVIER-ÜBUNG III, in the
 * 1739 book's order, from Urs Metzger's Mutopia LilyPond (Peters 8660-8662; 687 Wolfram's Bach-Album) and, for 685 and 689, the Wikimedia Commons organ MIDI read
 * against the Bach-Gesellschaft print (data/sources/clavier-uebung-3/CU3-MANUALITER-FIXES.md). Registration B on PIPE ORGAN, the bass at the phone gap.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, PIECES } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";
import { MORE_TEMPO } from "../src/touch/tempi.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { presetById } from "../src/touch/sound.ts";
import { pieceWord } from "../src/bench/piece-word.ts";
import { parsePitch } from "../src/music/pitch.ts";

await loadExtras();

const IDS = ["bwv672", "bwv673", "bwv674", "bwv675", "bwv679", "bwv681", "bwv683", "bwv685", "bwv687", "bwv689"];
const NAMES = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const name = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
/** The voice's notes in a bar as "pitch@quarter:length in quarters". */
function bar(id: string, v: number, n: number): string[] {
  const f = fugueById(id);
  const b = f.bars.find((x) => x.n === n)!;
  const end = f.bars.find((x) => x.n === n + 1)?.on ?? f.length;
  return f.voices[v].filter((x) => x[0] >= b.on && x[0] < end).map((x) => `${name(x[2])}@${(x[0] - b.on) / f.tpq}:${x[1] / f.tpq}`);
}
const has = (id: string, v: number, n: number, quarters: number, pitch: string) => {
  const f = fugueById(id);
  const on = f.bars.find((b) => b.n === n)!.on + quarters * f.tpq;
  return f.voices[v].some((x) => x[0] === on && x[2] === parsePitch(pitch).midi);
};
const signs = (id: string) => (fugueById(id).ornaments ?? []).map(([v, on, s, , g]) => `${v}@${on / fugueById(id).tpq}${s ? " " + s : ""}${g ? " " + g.join("") : ""}`);

test("D1160: the cu3 folder holds the prelude, the settings in the 1739 book's order and the fugue; CHORAL on every card; PIPE ORGAN", () => {
  const sec = MORE_SECTIONS.find((s) => s.id === "cu3")!;
  assert.deepEqual(sec.ids, ["bwv552-1", "bwv669", "bwv670", "bwv671", "bwv672", "bwv673", "bwv674", "bwv675", "bwv676", "bwv677", "bwv678", "bwv679", "bwv680", "bwv681", "bwv682", "bwv683", "bwv684", "bwv685", "bwv686", "bwv687", "bwv688", "bwv689", "bwv552-2"]);
  assert.deepEqual(IDS.map((id) => fugueById(id).number), [5, 6, 7, 8, 12, 14, 16, 18, 20, 22]); // by place in the book (676 = 9, 677 = 10, the fugue 27)
  for (const id of IDS) {
    const f = fugueById(id);
    assert.equal(f.collection, "cu3");
    assert.equal(liteTabOf(id), "MORE");
    assert.ok(!PIECES.some((x) => x.id === id));
    assert.equal(pieceWord(f), "CHORAL");
    assert.equal(PIECE_SOUND[id], "chamberOrgan");
    assert.ok(MORE_TEMPO[id].median > 0);
    assert.ok(f.credit && f.source);
  }
  assert.equal(MORE_BACH.filter((x) => x.collection === "cu3").length, 23); // D1202: and the six cantus settings
});

test("D1160: shapes: voices, bars, metre and the lines the player may take (a hymn in one voice is the band's)", () => {
  const shape: Record<string, [meter: string, voices: number[], bars: number, playable: number[] | undefined, def: number]> = {
    bwv672: ["3/4", [79, 102, 106, 81], 32, undefined, 0],
    bwv673: ["6/8", [142, 130, 112, 89], 30, undefined, 0],
    bwv674: ["9/8", [134, 132, 117, 102], 34, undefined, 0],
    bwv675: ["3/4", [470, 51, 398], 48, [0, 2], 0], // the alto carries the cantus
    bwv679: ["12/8", [258, 237, 276, 161], 35, undefined, 0],
    bwv681: ["4/4", [97, 89, 137], 15, undefined, 0],
    bwv683: ["6/8", [52, 115, 112, 151], 24, [1, 2, 3], 1], // the soprano is the hymn
    bwv685: ["3/4", [160, 134, 139], 27, undefined, 0],
    bwv687: ["2/4", [53, 305, 320, 271], 74, [1, 2, 3], 1], // the soprano is the hymn
    bwv689: ["4/4", [322, 364, 248, 284], 67, undefined, 0],
  };
  for (const [id, [meter, voices, bars, playable, def]] of Object.entries(shape)) {
    const f = fugueById(id);
    assert.equal(f.meter, meter, id);
    assert.deepEqual(f.voices.map((v) => v.length), voices, id);
    assert.equal(f.bars.at(-1)!.n, bars, id);
    assert.deepEqual(f.playable, playable, id);
    assert.equal(f.defaultVoice, def, id);
  }
  assert.deepEqual(fugueById("bwv675").voiceNames, ["Soprano", "Alto (hymn)", "Bass"]);
  assert.deepEqual(fugueById("bwv683").voiceNames, ["Soprano (hymn)", "Alto", "Tenor", "Bass"]);
  assert.deepEqual(fugueById("bwv687").voiceNames, ["Soprano (hymn)", "Alto", "Tenor", "Bass"]);
});

test("D1160: credits: Mutopia's typesetter and edition with the licence; Commons for 685 and 689", () => {
  assert.equal(fugueById("bwv672").credit, "MUTOPIA PROJECT NO. 1279 · TYPESET BY URS METZGER FROM EDITION PETERS 8662 · CC BY-SA 3.0");
  assert.equal(fugueById("bwv675").credit, "MUTOPIA PROJECT NO. 1326 · TYPESET BY URS METZGER FROM EDITION PETERS 8661 · CC BY-SA 3.0");
  assert.equal(fugueById("bwv683").credit, "MUTOPIA PROJECT NO. 1626 · TYPESET BY URS METZGER FROM EDITION PETERS 8660 · CC BY-SA 4.0");
  assert.equal(fugueById("bwv687").credit, "MUTOPIA PROJECT NO. 694 · TYPESET BY URS METZGER FROM WOLFRAM'S BACH-ALBUM, C. F. PETERS · PUBLIC DOMAIN");
  assert.match(fugueById("bwv685").credit!, /WIKIMEDIA COMMONS · ORGAN-BWV685\.MID.*BACH-GESELLSCHAFT/);
  assert.equal(fugueById("bwv689").source, "https://commons.wikimedia.org/wiki/File:Organ-BWV689.mid");
});

test("D1160: 675 and 687 once through, the second ending (the first ending's figure is not played; the repeat is the player's choice, not live)", () => {
  // 675: the second ending "a8 f" (A3, F3 in the soprano) then rests; the first ending's upbeat figure (bars of f' g a4. ...) is not there.
  assert.deepEqual(bar("bwv675", 0, 19), ["A3@0:0.5", "F3@0.5:0.5"]);
  assert.equal(fugueById("bwv675").repeats, undefined);
  assert.equal(fugueById("bwv687").repeats, undefined);
  // 687: the second ending "ais8 fis' d g" in the alto (A♯3, F♯4, D4, G4); the first ending's single quaver and rests are left out.
  assert.ok(has("bwv687", 1, 29, 0, "Bb3") && has("bwv687", 1, 29, 0.5, "F#4") && has("bwv687", 1, 29, 1, "D4") && has("bwv687", 1, 29, 1.5, "G4"));
});

test("D1160: 685's six short trills are the print's minims with the sign W (the MIDI's sixteen written-out notes folded back), the appoggiatura a sign, the last bass note A2", () => {
  assert.deepEqual(signs("bwv685"), ["0@2 W", "0@8 W", "2@14 W", "2@20 W", "0@34 QG5", "2@62 W", "1@71 W"]); // quarters from the start: bars 1, 3, 5, 7, 12 (the grace), 21, 24
  const f = fugueById("bwv685");
  assert.equal(f.ornaments!.filter(([, , s]) => s === "W").length, 6);
  assert.deepEqual(f.ornaments!.filter(([, , , , g]) => g).map(([v, , , , g]) => [v, g]), [[0, ["QG5"]]]);
  assert.deepEqual(bar("bwv685", 0, 1), ["F4@0:1", "A4@1:2"]); // the minim A4 with its sign, not sixteen thirty-seconds
  assert.deepEqual(bar("bwv685", 0, 3), ["C5@0:1", "B4@1:2"]);
  assert.deepEqual(bar("bwv685", 2, 7), ["B2@0:1", "Db3@1:2"]); // the MIDI had a C♯2 here, an octave down
  assert.deepEqual(bar("bwv685", 0, 12).slice(0, 2), ["A5@0:1.5", "G5@1.5:0.25"]); // the dotted crotchet, its grace G5 a sign
  assert.deepEqual(bar("bwv685", 2, 27), ["A2@0:2"]); // the MIDI had A3
  for (const v of fugueById("bwv685").voices) assert.ok(!v.some((x, i) => i > 3 && x[1] <= fugueById("bwv685").tpq / 8 && v[i - 1][1] <= fugueById("bwv685").tpq / 8 && v[i - 2][1] <= fugueById("bwv685").tpq / 8 && v[i - 3][1] <= fugueById("bwv685").tpq / 8), "no run of written-out thirty-seconds left");
});

test("D1160: 689 as the print has its bar 15 and its last bar (a chord of crotchets, then rests)", () => {
  assert.deepEqual(bar("bwv689", 3, 15), ["C3@1:1", "F3@2:0.5", "G3@2.5:0.5", "Ab3@3:0.5", "G3@3.5:0.5"]);
  const f = fugueById("bwv689");
  assert.equal(f.key, "f");
  assert.equal(f.length / f.tpq, 265); // 66 bars of 4 and the chord's crotchet
  assert.deepEqual([0, 1, 3].map((v) => bar("bwv689", v, 67)), [["F5@0:1"], ["A4@0:1"], ["F2@0:1"]]);
  assert.deepEqual(f.bandVoices!.map((b) => [b.of, b.notes.length]), [[0, 7]]); // the soprano's second line in bar 66 and the chord's C5
});

test("D1160: the registration: flutes on every moving line, the Principal on a hymn in one voice, the bass within D645's 6 LU on the phone (measured 5.2-5.4)", () => {
  const pieces = presetById("chamberOrgan").pieces!;
  for (const id of IDS) assert.ok(pieces[id], id);
  assert.deepEqual(pieces.bwv675![3]!.map((s) => s[0]), ["orgFlute", "orgPrincipal", "orgFlute"]); // the cantus in the alto on a manual of its own
  assert.deepEqual(pieces.bwv683![4]!.map((s) => s[0]), ["orgPrincipal", "orgFlute", "orgFlute", "orgFlute"]);
  assert.deepEqual(pieces.bwv687![4]!.map((s) => s[0]), ["orgPrincipal", "orgFlute", "orgFlute", "orgFlute"]);
  for (const id of ["bwv672", "bwv673", "bwv674", "bwv679", "bwv689"]) assert.deepEqual(pieces[id]![4]!.map((s) => s[0]), ["orgFlute", "orgFlute", "orgFlute", "orgFlute"]);
  for (const id of IDS) for (const slots of Object.values(pieces[id]!)) assert.ok((slots!.at(-1)![2] ?? 1) > 1, `${id}: the bass raised`);
});
