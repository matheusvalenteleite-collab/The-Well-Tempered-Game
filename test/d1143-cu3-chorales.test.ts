/**
 * D1143: Clavier-Übung III's "Allein Gott in der Höh sei Ehr" settings, BWV 676 (the trio "a 2 Clav. e Pedale") and BWV 677 (the fughetta, manualiter),
 * from Urs Metzger's Mutopia LilyPond (CC BY-SA 3.0), in CLAVIER-ÜBUNG III after the St Anne fugue; 676 checked against PDMX 5910867 and both against the
 * Bach-Gesellschaft print (data/sources/clavier-uebung-3/CU3-676-677-FIXES.md): no note changed, the signs as the print has them.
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

const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const name = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
/** A piece's signs as "bar+quarters vVoice pitch signs" (the pitch named by its sound, flats for the black keys: Ab4 = G♯4). */
function signsOf(id: string): string[] {
  const f = fugueById(id);
  return (f.ornaments ?? []).map(([v, on, signs]) => {
    const b = [...f.bars].reverse().find((x) => x.on <= on)!;
    const n = f.voices[v].find((x) => x[0] === on)!;
    return `${b.n}+${(on - b.on) / f.tpq} v${v} ${name(n[2])} ${signs}`;
  });
}
const has = (id: string, v: number, bar: number, quarters: number, pitch: string) => {
  const f = fugueById(id);
  const on = f.bars.find((b) => b.n === bar)!.on + quarters * f.tpq;
  return f.voices[v].some((n) => n[0] === on && n[2] === parsePitch(pitch).midi);
};

test("D1143: 676 and 677 in CLAVIER-ÜBUNG III after the St Anne fugue, in the 1739 book's order; CHORAL on the card (the fugue keeps FUGA); PIPE ORGAN", () => {
  const sec = MORE_SECTIONS.find((s) => s.id === "cu3")!;
  assert.deepEqual(sec.ids, ["bwv552-1", "bwv669", "bwv670", "bwv671", "bwv672", "bwv673", "bwv674", "bwv675", "bwv676", "bwv677", "bwv678", "bwv679", "bwv680", "bwv681", "bwv682", "bwv683", "bwv684", "bwv685", "bwv686", "bwv687", "bwv688", "bwv689", "bwv552-2"]); // D1144: the prelude first, the fugue last (27)
  assert.deepEqual([fugueById("bwv676").number, fugueById("bwv677").number], [9, 10]);
  for (const id of ["bwv676", "bwv677"]) {
    const f = fugueById(id);
    assert.equal(f.collection, "cu3");
    assert.equal(liteTabOf(id), "MORE");
    assert.ok(!PIECES.some((x) => x.id === id));
    assert.equal(pieceWord(f), "CHORAL");
    assert.equal(PIECE_SOUND[id], "chamberOrgan");
  }
  assert.equal(pieceWord(fugueById("bwv552-2")), "FUGA");
  assert.equal(MORE_BACH.filter((x) => x.collection === "cu3").length, 23); // D1144: and the prelude; D1160: and the ten manualiter settings; D1202: and the six cantus settings
  assert.equal(pieceWord(fugueById("bwv552-1")), "PRAELUDIUM");
});

test("D1143: BWV 676, the trio: an upbeat and 126 bars of 6/8, three lines all offered (the right hand first), the CC BY-SA credit", () => {
  const f = fugueById("bwv676");
  assert.equal(f.title, "Allein Gott in der Höh sei Ehr, BWV 676");
  assert.equal(f.key, "G");
  assert.equal(f.meter, "6/8");
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 127 }, (_, i) => i));
  // The piece ends with its last note, the final bar's quaver (its rests not kept).
  assert.equal(f.length / f.tpq, 0.5 + 125 * 3 + 0.5);
  assert.deepEqual(f.voiceNames, ["Right hand", "Left hand", "Pedal"]);
  assert.deepEqual(f.voices.map((v) => v.length), [920, 933, 505]);
  assert.deepEqual(f.playable, [0, 1, 2]);
  assert.equal(f.defaultVoice, 0);
  assert.equal(f.entries.length, 0);
  assert.equal(f.credit, "MUTOPIA PROJECT NO. 1327 · TYPESET BY URS METZGER FROM EDITION PETERS 8661 · CC BY-SA 3.0");
  assert.equal(f.source, "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1327");
  assert.equal(MORE_TEMPO["bwv676"].median, 84);
});

test("D1143: BWV 676's five notes where PDMX differs, as Mutopia and the print have them", () => {
  assert.ok(has("bwv676", 1, 8, 0.75, "C5"), "8: C natural");
  assert.ok(has("bwv676", 2, 19, 2.5, "B2"));
  assert.ok(has("bwv676", 1, 32, 0, "G4"));
  assert.ok(has("bwv676", 0, 85, 0, "F5") && has("bwv676", 0, 85, 0.5, "F5"), "85: F natural");
});

test("D1143: BWV 676's signs as the Bach-Gesellschaft print has them (CU3_676_ORN): the Doppelt-Cadence (und Mordant) where Mutopia has other signs", () => {
  assert.deepEqual(signsOf("bwv676"), [
    "15+1.5 v1 A4 DR", "32+1.5 v1 F#4 DR", "48+1.5 v0 A4 TR", "65+1.5 v0 F#4 D", "81+1.5 v0 Ab4 DR", "90+1.5 v1 A4 DR",
    "98+2 v0 G5 M", "99+0.5 v0 F#5 T", "102+1.5 v1 F#4 D", "107+1.5 v0 C#5 DR", "115+2 v1 Eb4 W", "117+1.5 v2 F#3 DR", "121+1.5 v0 F#4 DR",
  ]);
});

test("D1143: BWV 677, the fughetta: 20 bars, three voices all offered (the top first), the subject's six entries, the one sign as printed", () => {
  const f = fugueById("bwv677");
  assert.equal(f.title, "Fughetta super: Allein Gott in der Höh sei Ehr, BWV 677");
  assert.equal(f.key, "A");
  assert.equal(f.meter, "4/4");
  assert.equal(f.bars.length, 20);
  assert.deepEqual(f.voiceNames, ["Soprano", "Alto", "Bass"]);
  assert.deepEqual(f.voices.map((v) => v.length), [178, 139, 138]);
  assert.equal(f.playable, undefined);
  assert.equal(f.defaultVoice, 0);
  const bar = (on: number) => f.bars.filter((b) => b.on <= on).at(-1)!.n;
  assert.deepEqual(f.entries.map((e) => [e.voice, bar(e.on)]), [[0, 1], [1, 2], [2, 3], [2, 5], [2, 16], [1, 17]]);
  assert.deepEqual(signsOf("bwv677"), ["9+1 v2 B2 W"]);
  assert.equal(f.credit, "MUTOPIA PROJECT NO. 1372 · TYPESET BY URS METZGER FROM EDITION PETERS 8661 · CC BY-SA 3.0");
  assert.equal(MORE_TEMPO["bwv677"].median, 76);
});

test("D1143: the proposed registrations on PIPE ORGAN: 676 one colour a manual and a soft pedal, 677 the flutes on all three lines (no pedal)", () => {
  const pr = presetById("chamberOrgan");
  assert.deepEqual(pr.pieces?.["bwv676"]?.[3]?.map((x) => x[0]), ["orgFlute", "orgPrincipal", "orgPedalSoft"]);
  assert.deepEqual(pr.pieces?.["bwv677"]?.[3]?.map((x) => x[0]), ["orgFlute", "orgFlute", "orgFlute"]);
});
