/**
 * D1109, D1119-D1121: THE SCHÜBLER CHORALES (BWV 645-650), a section of the developer view's MORE tab (SCHÜBLER CHORALES, real names), from Mutopia's
 * LilyPond files (data/sources/schuebler/import-plan.json): each line at its stop's octave (D1110), the hymn the band's (D1112), the hymn's repeated first
 * part unfolded and the dal-segno returns written out, always played (D1111), the signs as the 1748 print has them (the NBA check,
 * docs/research/SCHUEBLER-NBA-ORNAMENTS.md, D1120).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, PIECES } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";
import { MORE_TEMPO } from "../src/touch/tempi.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { pieceWord } from "../src/bench/piece-word.ts";
import { readLy } from "../tools/touch/more-bach.ts";

await loadExtras();

const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const name = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
/** A piece's signs as "bar+quarters vVoice pitch signs graces". */
function signsOf(id: string): string[] {
  const f = fugueById(id);
  return (f.ornaments ?? []).map(([v, on, signs, , graces]) => {
    const b = [...f.bars].reverse().find((x) => x.on <= on)!;
    const n = f.voices[v].find((x) => x[0] === on)!;
    return [`${b.n}+${(on - b.on) / f.tpq}`, `v${v}`, name(n[2]), signs, (graces ?? []).join(",")].filter(Boolean).join(" ");
  });
}

test("D1119: SCHÜBLER CHORALES, a section of the MORE tab after LITTLE PRELUDES, real titles; not among the 96", () => {
  const sec = MORE_SECTIONS.find((s) => s.id === ("schuebler" as never))!;
  assert.equal(sec.title, "SCHÜBLER CHORALES");
  assert.deepEqual(sec.ids, ["bwv645"]);
  const titles = MORE_SECTIONS.map((s) => s.title);
  assert.equal(titles.indexOf("SCHÜBLER CHORALES"), titles.indexOf("LITTLE PRELUDES") + 1);
  for (const id of sec.ids) {
    assert.equal(liteTabOf(id), "MORE");
    assert.ok(!PIECES.some((x) => x.id === id));
    assert.equal(pieceWord(fugueById(id)), "CHORAL");
    assert.equal(PIECE_SOUND[id], "chamberOrgan");
  }
  assert.equal(MORE_BACH.filter((x) => x.collection === ("schuebler" as never)).length, sec.ids.length);
});

test("D1119: BWV 645, Wachet auf: three lines (the right hand offered first, the pedal at 16 Fuß, the hymn never offered), the repeat played always, the CC BY-SA credit", () => {
  const f = fugueById("bwv645");
  assert.equal(f.title, "Wachet auf, ruft uns die Stimme, BWV 645");
  assert.equal(f.key, "Eb");
  assert.equal(f.credit, "MUTOPIA PROJECT NO. 601 · TYPESET BY BART GOLSTEIJN FROM THE BACH-GESELLSCHAFT EDITION · CC BY-SA 2.5");
  assert.equal(f.source, "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=601");
  assert.deepEqual(f.voiceNames, ["Right hand", "Left hand (hymn)", "Pedal"]);
  assert.deepEqual(f.playable, [0, 2]);
  assert.equal(f.defaultVoice, 0);
  // The repeat unfolded (the plan: 74 bars, 296.5 quarters), no REPEAT sections.
  assert.equal(f.bars.at(-1)!.n, 74);
  assert.equal(f.length / f.tpq, 296.5);
  assert.equal(f.repeats, undefined);
  // The pedal an octave under its written C2-C4 (16 Fuß); the manuals as written.
  const range = (v: number) => [Math.min(...f.voices[v].map((n) => n[2])), Math.max(...f.voices[v].map((n) => n[2]))];
  assert.deepEqual(range(0), [55, 77]);
  assert.deepEqual(range(1), [51, 67]);
  assert.deepEqual(range(2), [24, 48]);
  // Every note as read (the four trills on tied-in notes restrike their note: 664 + 4), none added.
  assert.deepEqual(f.voices.map((v) => v.length), [668, 98, 378]);
  assert.equal(MORE_TEMPO["bwv645"].median, 66);
});

test("D1120: BWV 645's signs as the 1748 print has them (the NBA, docs/research/SCHUEBLER-NBA-ORNAMENTS.md)", () => {
  // Game bars: 0 the upbeat, 1-20 = NBA 1-20, 21-22 the first ending (NBA 21, then bar 1 again), 23-41 = NBA 2-20, 42 the second ending (NBA 21), 43-74 = NBA 22-53.
  assert.deepEqual(signsOf("bwv645"), [
    "7+2 v0 Eb4 QF4", "8+2 v0 Eb4 QF4", "8+3.5 v0 Eb5 W", "9+1 v0 Bb4 T", "11+1 v0 D4 T", "12+0 v0 G3 QA3", "12+1 v0 A3 T",
    "17+2 v0 Eb4 QF4", "18+2 v0 F4 QG4", "18+3 v1 C4 T", "20+2 v1 Eb4 QBb3", "21+3 v1 F3 T",
    "28+2 v0 Eb4 QF4", "29+2 v0 Eb4 QF4", "29+3.5 v0 Eb5 W", "30+1 v0 Bb4 T", "32+1 v0 D4 T", "33+0 v0 G3 QA3", "33+1 v0 A3 T",
    "38+2 v0 Eb4 QF4", "39+2 v0 F4 QG4", "39+3 v1 C4 T", "41+2 v1 Eb4 QBb3", "42+3 v1 F3 T",
    "45+2 v0 Eb4 QF4", "46+2 v0 Eb4 QF4", "47+1 v0 Bb4 T", "48+1 v0 Eb4 T", "49+1 v0 D4 T", "50+1 v0 A3 T", "51+2 v0 Bb3 QC4", "51+3 v1 F3 T",
    "54+1 v1 F3 T", "56+2 v1 Ab3 T", "59+0 v0 C4 QD4", "60+0 v0 C4 QD4", "60+3 v0 G4 T", "61+3 v0 C4 T", "62+3 v0 Bb3 T",
    "66+1 v1 F4 T", "69+0 v0 Ab4 QBb4", "69+3 v1 F3 T", "70+0 v0 Ab4 QBb4", "70+3 v0 Eb4 T", "71+3 v0 Ab4 T", "73+2 v0 C4 QD4",
  ]);
});

test("D1120: the reader restrikes a tied note under a sign only where asked (BWV 645); by default a sign on a continuation merges as before", () => {
  const path = new URL("../data/sources/schuebler/mutopia/BWV645/bwv645.ly", import.meta.url).pathname;
  const count = (ly: ReturnType<typeof readLy>) => ly.notes.filter((n) => n.voice === "upper" && !n.grace).length;
  assert.equal(count(readLy(path, 0, false)), 664);
  assert.equal(count(readLy(path, 0, false, true)), 668);
});
