/**
 * D1109, D1120-D1122: THE SCHÜBLER CHORALES (BWV 645-650), a section of the developer view's MORE tab (SCHÜBLER CHORALES, real names), from Mutopia's
 * LilyPond files (data/sources/schuebler/import-plan.json): each line at its stop's octave (D1110), the hymn the band's (D1112), the hymn's repeated first
 * part unfolded and the dal-segno returns written out, always played (D1111), the signs as the 1748 print has them (the NBA check,
 * docs/research/SCHUEBLER-NBA-ORNAMENTS.md, D1121).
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

test("D1120: SCHÜBLER CHORALES, a section of the MORE tab after LITTLE PRELUDES, real titles; not among the 96", () => {
  const sec = MORE_SECTIONS.find((s) => s.id === ("schuebler" as never))!;
  assert.equal(sec.title, "SCHÜBLER CHORALES");
  assert.deepEqual(sec.ids, ["bwv645", "bwv646", "bwv647", "bwv648", "bwv649", "bwv650"]);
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

test("D1120: BWV 645, Wachet auf: three lines (the right hand offered first, the pedal at 16 Fuß, the hymn never offered), the repeat played always, the CC BY-SA credit", () => {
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

test("D1121: BWV 645's signs as the 1748 print has them (the NBA, docs/research/SCHUEBLER-NBA-ORNAMENTS.md)", () => {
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

test("D1121: the reader restrikes a tied note under a sign only where asked (BWV 645); by default a sign on a continuation merges as before", () => {
  const path = new URL("../data/sources/schuebler/mutopia/BWV645/bwv645.ly", import.meta.url).pathname;
  const count = (ly: ReturnType<typeof readLy>) => ly.notes.filter((n) => n.voice === "upper" && !n.grace).length;
  assert.equal(count(readLy(path, 0, false)), 664);
  assert.equal(count(readLy(path, 0, false, true)), 668);
});

/** The notes of every voice struck in [a, b] quarters, as "voice:onset:pitch" with the onset moved by `by` quarters. */
const struck = (id: string, a: number, b: number, by = 0) => {
  const f = fugueById(id);
  return f.voices.flatMap((v, vi) => v.filter((n) => n[0] >= a * f.tpq && n[0] <= b * f.tpq).map((n) => `${vi}:${n[0] / f.tpq + by}:${n[2]}`)).sort();
};

test("D1122: BWV 649 and 650's dal-segno returns written out exactly as the plan's `return.how` (D1111: always played): 649 quarters 8-56 again from 184 (59 bars), 650 quarters 4.5-54 again from 243 (66 bars)", () => {
  const f9 = fugueById("bwv649");
  assert.equal(f9.bars.length, 59);
  assert.equal(f9.bars.at(-1)!.n, 59);
  assert.equal(f9.length / f9.tpq, 233);
  // 192 notes again, each written once (LilyPond's MIDI score plays the return with octave doublings: the plan's 384 = 2 × 192; matched by onset and
  // pitch class there, as for 650's 441 = 224 notes once and their doublings); 731 + 192 = 923.
  assert.deepEqual(struck("bwv649", 184, 232), struck("bwv649", 8, 56, 176));
  assert.equal(struck("bwv649", 184, 232).length, 192);
  assert.deepEqual(f9.voices.map((v) => v.length), [36, 674, 213]);
  // The pedal's B♭ held across the sign (bar 2 into bar 3) is held on into the return from bar 46's B♭: three quarters, no note added.
  const p = f9.voices[2].find((n) => n[0] === 182 * f9.tpq)!;
  assert.equal(p[1], 3 * f9.tpq);
  const f0 = fugueById("bwv650");
  assert.equal(f0.meter, "9/8");
  assert.equal(f0.bars.length, 66);
  assert.deepEqual(struck("bwv650", 243, 292.5), struck("bwv650", 4.5, 54, 238.5));
  assert.equal(struck("bwv650", 243, 292.5).length, 224);
  assert.deepEqual(f0.voices.map((v) => v.length), [803, 66, 438]);
  assert.equal(f9.repeats, undefined);
  assert.equal(f0.repeats, undefined);
});

test("D1122: the lines: 649 the hymn on top (the band's), the left hand's three stretches one line (offered), the pedal at 16 Fuß; 650 the violin line and the bass offered, the hymn in the pedal at 4 Fuß", () => {
  const f9 = fugueById("bwv649"), f0 = fugueById("bwv650");
  assert.deepEqual(f9.voiceNames, ["Right hand (hymn)", "Left hand", "Pedal"]);
  assert.deepEqual(f9.playable, [1]);
  assert.equal(f9.defaultVoice, 1);
  // D1134: the lines by pitch, the bass last.
  assert.deepEqual(f0.voiceNames, ["Right hand", "Pedal (hymn)", "Left hand"]);
  assert.deepEqual(f0.playable, [0, 2]);
  assert.equal(f0.defaultVoice, 0);
  const range = (f: ReturnType<typeof fugueById>, v: number) => [Math.min(...f.voices[v].map((n) => n[2])), Math.max(...f.voices[v].map((n) => n[2]))];
  // 649's pedal (written F2-D4) an octave down: never over the cello line's lowest (G2).
  assert.deepEqual(range(f9, 2), [29, 50]);
  assert.deepEqual(range(f9, 1), [43, 72]);
  // 650's hymn (written D4-D5) an octave up, in the alto register.
  assert.deepEqual(range(f0, 1), [62, 74]);
  assert.equal(f9.credit, "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM EDITION PETERS 8661 · PUBLIC DOMAIN");
  assert.equal(f0.credit, "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM THE PETERS BACH-ALBUM · PUBLIC DOMAIN");
  assert.equal(MORE_TEMPO["bwv649"].median, 66);
  assert.equal(MORE_TEMPO["bwv650"].median, 84);
});

test("D1121: 649 has no signs (the NBA: none); 650's as the print has them (bar 30's trill on C is Mutopia's: gone), the return's bar 4 trill again in bar 57", () => {
  assert.deepEqual(signsOf("bwv649"), []);
  assert.deepEqual(signsOf("bwv650"), ["4+0 v0 F#4 T", "15+0 v1 F#4 T", "17+0 v1 F#4 T", "27+0 v1 F#4 T", "53+0 v1 A4 T", "57+0 v0 F#4 T"]);
});

test("D1123: 646, 647, 648: the lines at their stops' octaves, the hymn never offered, 647's repeat always played; 646 and 647 no signs, 648's as the NBA", () => {
  const f6 = fugueById("bwv646"), f7 = fugueById("bwv647"), f8 = fugueById("bwv648");
  const range = (f: ReturnType<typeof fugueById>, v: number) => [Math.min(...f.voices[v].map((n) => n[2])), Math.max(...f.voices[v].map((n) => n[2]))];
  // 646: "2. Clav. 16 Fuß" (the left hand an octave down), "Ped. 4 Fuß" (the hymn an octave up).
  assert.deepEqual([range(f6, 0), range(f6, 1), range(f6, 2)], [[55, 76], [64, 74], [26, 52]]);
  assert.deepEqual(f6.playable, [0, 2]);
  assert.equal(f6.bars.length, 33);
  // 647: the repeat unfolded (50 bars), the hymn at 4 Fuß.
  assert.equal(f7.bars.at(-1)!.n, 50);
  assert.equal(f7.repeats, undefined);
  assert.deepEqual(range(f7, 2), [55, 67]);
  assert.deepEqual(f7.playable, [0, 1, 3]);
  assert.equal(f7.defaultVoice, 0);
  // 648: the hymn (20 notes) the band's; alto, tenor (first) and the pedal at 16 Fuß offered.
  assert.deepEqual(f8.voices.map((v) => v.length), [20, 122, 129, 155]);
  assert.deepEqual(f8.playable, [1, 2, 3]);
  assert.equal(f8.defaultVoice, 2);
  assert.deepEqual(range(f8, 3), [24, 50]);
  assert.deepEqual(signsOf("bwv646"), []);
  assert.deepEqual(signsOf("bwv647"), []);
  assert.deepEqual(signsOf("bwv648"), ["14+1.5 v1 E4 T", "23+2 v2 D4 QE4", "23+2.5 v2 B3 QC4"]);
  for (const id of ["bwv646", "bwv647", "bwv648"]) assert.equal(PIECE_SOUND[id], "chamberOrgan");
});

test("D1134: PIPE ORGAN's proposed line-ups for the six (one colour per manual; the pedal at 16 Fuß on orgSubbass, which adds no 16' of its own); the bass last", async () => {
  const { presetById, PATCHES } = await import("../src/touch/sound.ts");
  const pr = presetById("chamberOrgan");
  for (const id of ["bwv645", "bwv646", "bwv647", "bwv648", "bwv649", "bwv650"]) {
    const f = fugueById(id);
    const seats = pr.pieces?.[id]?.[f.voices.length];
    assert.ok(seats && seats.length === f.voices.length, id);
    for (const [p] of seats!) assert.ok(PATCHES[p], `${id}: ${p}`);
    // The hymn on the Trompete, never on a line the player is offered.
    const hymn = f.voiceNames.findIndex((n) => /hymn/.test(n));
    assert.equal(seats![hymn][0], "orgTrompete", id);
    assert.ok(!f.playable!.includes(hymn), id);
    // The last line is the lowest (the phone's bass seat).
    const low = (v: number) => Math.min(...f.voices[v].map((n) => n[2]));
    assert.ok(f.voices.every((_, v) => low(v) >= low(f.voices.length - 1)), id);
  }
  assert.ok(!PATCHES.orgSubbass.osc.some((o) => (o.octave ?? 0) < 0), "orgSubbass sounds at the note (the import moved it)");
});

test("D1142: 650's hymn in the rhythm organists play and the Mutopia editors' MIDI writes (pedalMidi: the 3/4 dotted figures assimilated to the 9/8); same notes, same count", async () => {
  const { readFileSync } = await import("node:fs");
  const { readMidi } = await import("../tools/touch/midi.ts");
  const m = readMidi(readFileSync(new URL("../data/sources/schuebler/mutopia/BWV650/bwv650.mid", import.meta.url)));
  const ped = m.tracks.filter((t) => t.notes.length)[0].notes;
  assert.equal(ped.length, 65);
  const f = fugueById("bwv650");
  const hymn = f.voices[1];
  assert.equal(hymn.length, 66); // 65 and the dal-segno return's G (quarter 54, again at 292.5)
  const at = new Set(ped.map(([on, , midi]) => `${(on / m.division) * f.tpq}:${midi % 12}`));
  // The return (from quarter 243) is quarters 4.5-54 again, 238.5 quarters on.
  const off = hymn.filter(([on, , midi]) => !at.has(`${on >= 243 * f.tpq ? on - 238.5 * f.tpq : on}:${midi % 12}`));
  assert.deepEqual(off, []);
  // Every hymn note on the 9/8's eighth-note grid but the written 32nds (bars 13 and 23) and bar 14's written sixteenth G.
  const offGrid = hymn.filter(([on]) => on % (f.tpq / 2) !== 0).map(([on]) => on / f.tpq);
  assert.deepEqual(offGrid, [58.25, 58.375, 62.75, 103.25, 103.375]);
});
