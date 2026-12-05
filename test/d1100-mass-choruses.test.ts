/**
 * D1100: THE MASS IN B MINOR COMPLETE: the eleven remaining choruses (Gloria, Et in terra pax, Qui tollis, Cum Sancto, Patrem, Crucifixus,
 * Et resurrexit, Et expecto, Sanctus and Pleni sunt coeli, Osanna), each a big chorus (D1096: families, legend, seats). Per piece: its
 * shape, its lines in the file's score order, every note of them read, the exact copies proved identical and left out, the doublings proved
 * 90% or more another line's; the lines offered; the families; the Osanna's written-out repeat (no. 25) identical to no. 23; the two
 * cuts at a change of metre (Gloria/Et in terra pax, Sanctus/Pleni).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { BIG_CHORUS, bigLegend, familiesOf, familyInks, familyOfName, SUNG_INKS, darker } from "../src/touch/families.ts";
import { lyricsOf } from "../src/touch/lyrics.ts";
import { MORE_TEMPO } from "../src/touch/tempi.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { TEMPO_MAPS, validateTempoMaps } from "../src/touch/tempo-map.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";
import { SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const DIR = new URL("../data/sources/mass-b-minor/pdmx/", import.meta.url).pathname;
const files = new Map<string, ReturnType<typeof readMusicXml>>();
const score = (file: string) => (files.has(file) ? files.get(file)! : (files.set(file, readMusicXml(`${DIR}${file}`, undefined, { hidden: "rest", partTranspose: true })), files.get(file)!));

interface M {
  id: string;
  file: string;
  range: [number, number];
  meter: string;
  bars: number;
  first: number;
  lines: number;
  parts: number[];
  /** Parts that are exact copies of a kept part (left out). */
  copies: [part: number, of: number][];
  /** The doublings by part: [part, the kept part it doubles]. */
  doubles: [part: number, of: number][];
  playable: number[];
  alto: number;
  entries: number | "none";
  /** Editorial reference (quarter notes a minute) and NORMAL. */
  ref: number;
  normal: number;
}
const T = [1, 2, 3, 4];
const M_: M[] = [
  { id: "bwv232-04", file: "4266076.mxl", range: [271, 370], meter: "3/8", bars: 100, first: 1, lines: 15, parts: [...T, 9, 10, 15, 16, 17, 24, 25, 26, 29, 31, 38], copies: [[6, 10], [13, 12], [39, 38]], doubles: [[5, 9], [12, 38]], playable: [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], alto: 11, entries: 26, ref: 90, normal: 83 },
  { id: "bwv232-05", file: "4266076.mxl", range: [371, 446], meter: "4/4", bars: 76, first: 101, lines: 16, parts: [...T, 9, 10, 12, 15, 16, 17, 24, 25, 26, 29, 31, 38], copies: [[5, 9], [6, 10], [13, 12], [39, 38]], doubles: [], playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], alto: 12, entries: 47, ref: 72, normal: 72 },
  { id: "bwv232-09", file: "4266076.mxl", range: [651, 701], meter: "3/4", bars: 51, first: 0, lines: 10, parts: [5, 6, 15, 16, 17, 25, 26, 29, 31, 37], copies: [], doubles: [[38, 37]], playable: [0, 1, 2, 3, 4, 5, 6, 7, 8], alto: 6, entries: 12, ref: 54, normal: 54 },
  { id: "bwv232-12", file: "4266076.mxl", range: [916, 1043], meter: "3/4", bars: 128, first: 1, lines: 15, parts: [...T, 6, 9, 15, 16, 17, 24, 25, 26, 29, 31, 38], copies: [[39, 38]], doubles: [[5, 9], [10, 6], [12, 38], [13, 38]], playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], alto: 11, entries: 41, ref: 100, normal: 83 },
  { id: "bwv232-14", file: "4522056.mxl", range: [46, 129], meter: "2/2", bars: 84, first: 1, lines: 14, parts: [...T, 9, 10, 15, 16, 17, 23, 26, 29, 31, 38], copies: [[39, 38]], doubles: [], playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], alto: 10, entries: 43, ref: 160, normal: 160 },
  { id: "bwv232-17", file: "4522056.mxl", range: [259, 311], meter: "3/2", bars: 53, first: 1, lines: 10, parts: [5, 6, 15, 16, 17, 25, 26, 29, 31, 38], copies: [[39, 38]], doubles: [], playable: [0, 1, 2, 3, 4, 5, 6, 7, 8], alto: 6, entries: "none", ref: 80, normal: 80 },
  { id: "bwv232-18", file: "4522056.mxl", range: [312, 442], meter: "3/4", bars: 131, first: 1, lines: 17, parts: [...T, 5, 6, 9, 10, 15, 16, 17, 24, 25, 26, 29, 31, 38], copies: [[39, 38]], doubles: [], playable: [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], alto: 13, entries: "none", ref: 100, normal: 83 },
  { id: "bwv232-21", file: "4522056.mxl", range: [732, 837], meter: "2/2", bars: 106, first: 1, lines: 16, parts: [...T, 5, 6, 10, 15, 16, 17, 24, 25, 26, 29, 31, 38], copies: [[39, 38]], doubles: [[9, 15]], playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], alto: 12, entries: 35, ref: 168, normal: 165 },
  { id: "bwv232-22", file: "4745926.mxl", range: [1, 47], meter: "4/4", bars: 47, first: 1, lines: 17, parts: [...T, 9, 10, 11, 15, 16, 17, 24, 25, 27, 28, 29, 31, 38], copies: [[39, 38]], doubles: [], playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], alto: 12, entries: "none", ref: 63, normal: 63 },
  { id: "bwv232-22b", file: "4745926.mxl", range: [48, 168], meter: "3/8", bars: 121, first: 48, lines: 17, parts: [...T, 9, 10, 11, 15, 16, 17, 24, 25, 27, 28, 29, 31, 38], copies: [[39, 38]], doubles: [], playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], alto: 12, entries: 42, ref: 99, normal: 83 },
  { id: "bwv232-23", file: "4822207.mxl", range: [1, 149], meter: "3/8", bars: 149, first: 0, lines: 20, parts: [...T, 5, 6, 9, 10, 15, 16, 17, 24, 27, 30, 32, 33, 34, 35, 36, 38], copies: [[39, 38]], doubles: [], playable: [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], alto: 12, entries: 8, ref: 99, normal: 83 },
];

const cutOf = (m: M) => {
  const s = score(m.file);
  const from = s.measures[m.range[0] - 1].on;
  const to = s.measures[m.range[1]]?.on ?? s.length;
  return { s, from, to, cut: (p: number) => s.parts[p].notes.filter((n) => n[0] >= from && n[0] < to) };
};

for (const m of M_) {
  const f = () => fugueById(m.id);
  const spec = () => SPECS.find((x) => x.id === m.id)!;

  test(`D1100: ${m.id}: shape (${m.meter}, ${m.bars} bars from ${m.first}), the lines in the file's score order, every note of them read, the next movement follows`, () => {
    const { s, cut } = cutOf(m);
    assert.equal(f().collection, "mass");
    assert.equal(f().meter, m.meter);
    assert.equal(f().bars.length, m.bars);
    assert.equal(f().bars[0].n, m.first);
    assert.equal(f().bars.at(-1)!.n, m.first === 0 ? m.bars - 1 : m.first + m.bars - 1);
    assert.deepEqual(spec().xmlParts, m.parts);
    assert.equal(f().voices.length, m.lines);
    assert.equal(f().voiceNames.length, m.lines);
    assert.ok(m.lines >= BIG_CHORUS);
    // The first measure is the movement's bar 1 (or the upbeat, bar 0): by the file's own numbers, within the movement's own count; the measure after the range is another movement's.
    const sFirst = s.measures[m.range[0] - 1];
    assert.equal(sFirst.n, String(m.id === "bwv232-05" ? 101 : m.id === "bwv232-22b" ? 48 : m.id === "bwv232-23" ? 1 : m.first));
    const after = s.measures[m.range[1]];
    if (after) assert.ok(after.n === "0" || after.n === "1" || (m.id === "bwv232-04" && after.n === "101") || (m.id === "bwv232-22" && after.n === "48"), `${m.id}: the measure after is ${after.n}`);
    // Every note the file has in these bars on its parts (each in the one layer, but Cum Sancto's Tromba I in two) is read: none dropped.
    for (const [v, p] of m.parts.entries()) assert.equal(f().voices[v].length, cut(p).length, `${f().voiceNames[v]} (part ${p})`);
    // D1192: the big choruses' sounds as fitted (the Crucifixus ORCHESTRA & ORGAN; the others SWITCHED-ON, CLASSIC CHIP or SID 64).
    const D1192: Record<string, string> = { "bwv232-01": "analog", "bwv232-04": "chip", "bwv232-05": "chip", "bwv232-09": "analog", "bwv232-12": "sid64", "bwv232-14": "sid64", "bwv232-17": "orchestraOrgan", "bwv232-18": "chip", "bwv232-21": "sid64", "bwv232-22": "analog", "bwv232-22b": "analog", "bwv232-23": "chip" };
    assert.equal(PIECE_SOUND[m.id], D1192[m.id] ?? "orchestraOrgan");
    assert.deepEqual(f().playable, m.playable);
    assert.equal(f().defaultVoice, m.alto);
    assert.ok(/^Alto/.test(f().voiceNames[m.alto]));
    assert.equal(f().entries.length, m.entries === "none" ? 0 : m.entries);
  });

  test(`D1100: ${m.id}: the exact copies are identical to their kept part, left out; the doublings share 90% or more of their line's notes; no two kept lines are 90% each other's`, () => {
    const { cut } = cutOf(m);
    const key = (p: number) => cut(p).map((n) => [n[0], n[1], n[2]]);
    for (const [c, of] of m.copies) assert.deepEqual(key(c), key(of), `part ${c} is part ${of}`);
    const shareOf = (a: number, b: number) => {
      const o = new Set(cut(b).map((n) => `${n[0]}:${n[2]}`));
      return cut(a).filter((n) => o.has(`${n[0]}:${n[2]}`)).length / cut(a).length;
    };
    for (const [d, of] of m.doubles) assert.ok(shareOf(d, of) >= 0.9, `part ${d} in part ${of}: ${shareOf(d, of)}`);
    const bands = f().bandVoices ?? [];
    assert.equal(bands.length, m.doubles.length);
    m.doubles.forEach(([d, of], i) => {
      assert.equal(bands[i].of, m.parts.indexOf(of));
      assert.equal(bands[i].notes.length, cut(d).length);
      assert.equal(bands[i].as!.seat, m.lines + i);
    });
    // The kept lines against each other (a doubling is the one the rule takes out): under 90% except where the pair is a doubling's own (mutual: flute I and oboe I).
    const pairs = new Set(m.doubles.map(([d, of]) => `${d}>${of}`));
    for (const a of m.parts)
      for (const b of m.parts) {
        if (a === b) continue;
        const mutual = m.doubles.some(([d, of]) => (of === a && shareOf(d, a) >= 0.9 && d === b) || false);
        if (!mutual && !pairs.has(`${a}>${b}`)) assert.ok(shareOf(a, b) < 0.9 || m.copies.some(([c, o]) => (c === a && o === b) || (c === b && o === a)) || m.doubles.some(([d, o]) => d === b && o === a), `${m.id}: kept part ${a} is ${shareOf(a, b)} part ${b}`);
      }
  });

  test(`D1100: ${m.id}: families, words on the singers only, the tempo (reference ${m.ref}, NORMAL ${m.normal})`, () => {
    assert.deepEqual(f().families, familiesOf(f().voiceNames));
    f().voiceNames.forEach((n, v) => {
      const sung = familyOfName(n) === "voice";
      assert.equal(!!lyricsOf(f(), v), sung, `${n}`);
    });
    assert.equal(MORE_TEMPO[m.id].median, m.ref);
    assert.equal(MORE_TEMPO[m.id].normal, m.normal);
    assert.equal(f().families!.at(-1), "continuo");
  });
}

test("D1100: Gloria and Et in terra pax: one stretch of the file (measures 271-446, bars 1-176 of the print) in two pieces, cut where the 3/8 gives way to 4/4; Et in terra pax's bars are numbered as the print numbers them", () => {
  const s = score("4266076.mxl");
  assert.equal(s.measures[270].time, "3/8");
  assert.equal(s.measures[370].time, "4/4");
  assert.equal(s.measures[370].n, "101");
  assert.equal(s.measures[445].n, "176");
  assert.deepEqual(SPECS.find((x) => x.id === "bwv232-04")!.xmlRanges, [[271, 370]]);
  assert.deepEqual(SPECS.find((x) => x.id === "bwv232-05")!.xmlRanges, [[371, 446]]);
  assert.equal(fugueById("bwv232-04").bars.at(-1)!.n, 100);
  assert.equal(fugueById("bwv232-05").bars[0].n, 101);
  assert.equal(fugueById("bwv232-05").bars.at(-1)!.n, 176);
  // Every bar of each piece is one length (the game carries one metre to a piece).
  for (const id of ["bwv232-04", "bwv232-05", "bwv232-22", "bwv232-22b"]) {
    const f = fugueById(id);
    const lens = new Set(f.bars.map((b, i) => (f.bars[i + 1]?.on ?? f.length) - b.on));
    assert.deepEqual([...lens], [f.barTicks], id);
  }
});

test("D1100: Sanctus (bars 1-47, 4/4) and Pleni sunt coeli (bars 48-168, 3/8, numbered from 48): one stretch of the file's Part 3, two pieces for the change of metre at bar 48", () => {
  const s = score("4745926.mxl");
  assert.equal(s.measures[0].time, "4/4");
  assert.equal(s.measures[47].n, "48");
  assert.equal(s.measures[47].time, "3/8");
  assert.equal(s.measures.slice(0, 168).filter((m) => m.time).length, 2, "exactly one change of metre");
  assert.equal(fugueById("bwv232-22").bars.length, 47);
  assert.equal(fugueById("bwv232-22b").bars[0].n, 48);
  assert.equal(fugueById("bwv232-22b").bars.at(-1)!.n, 168);
  assert.equal(fugueById("bwv232-22b").meter, "3/8");
});

test("D1100: Et expecto: bar 1 is the Adagio's last chord, the Vivace e Allegro begins at bar 2 (2/2, the Confiteor's signature); the tempo map", () => {
  const s = score("4522056.mxl");
  assert.equal(s.measures[731].n, "1");
  assert.equal(s.measures[732].words?.[0].startsWith("Vivace e Allegro"), true);
  const m = TEMPO_MAPS["bwv232-21"];
  assert.deepEqual(validateTempoMaps({ "bwv232-21": m }, () => fugueById("bwv232-21")), []);
  assert.deepEqual(m.entries.map((e) => [e.bar, e.factor]), [[1, 0.286], [2, 1]]);
  assert.ok(m.entries.every((e) => e.source === "edition"));
});

test("D1100: the Osanna written out again (no. 25, file measures 208-356) is the first (no. 23, measures 1-149) to the note, the word and the bar: counted once, no piece made (D1089)", () => {
  const s = score("4822207.mxl");
  const a1 = s.measures[0].on, z1 = s.measures[149].on, a2 = s.measures[207].on, z2 = s.measures[356].on;
  assert.equal(z1 - a1, z2 - a2);
  for (let i = 0; i < 149; i++) {
    const x = s.measures[i], y = s.measures[207 + i];
    assert.deepEqual([x.on - a1, x.n, x.time], [y.on - a2, y.n, y.time], `bar ${i + 1}`);
  }
  let parts = 0;
  s.parts.forEach((p) => {
    const A = p.notes.filter((n) => n[0] >= a1 && n[0] < z1).map((n) => [n[0] - a1, n[1], n[2], n[3], n[4]]);
    const B = p.notes.filter((n) => n[0] >= a2 && n[0] < z2).map((n) => [n[0] - a2, n[1], n[2], n[3], n[4]]);
    const LA = p.lyrics.filter((l) => l.on >= a1 && l.on < z1).map((l) => [l.on - a1, l.end - a1, l.text, l.voice]);
    const LB = p.lyrics.filter((l) => l.on >= a2 && l.on < z2).map((l) => [l.on - a2, l.end - a2, l.text, l.voice]);
    const OA = p.ornaments.filter((o) => o.on >= a1 && o.on < z1).map((o) => [o.on - a1, o.pitch, o.signs]);
    const OB = p.ornaments.filter((o) => o.on >= a2 && o.on < z2).map((o) => [o.on - a2, o.pitch, o.signs]);
    if (!A.length && !B.length) return;
    parts++;
    assert.deepEqual(A, B, `${p.name}: notes`);
    assert.deepEqual(LA, LB, `${p.name}: words`);
    assert.deepEqual(OA, OB, `${p.name}: ornaments`);
  });
  assert.equal(parts, 21, "twenty lines and the continuo's copy");
  assert.ok(!SPECS.some((x) => x.id === "bwv232-25"));
  assert.ok(!SPECS.some((x) => x.collection === "mass" && x.number === 25));
});

test("D1100: the Osanna's colours: the second choir in the first choir's colours, darker; the legend (YOU chip and the groups) names the instruments by group and the singers one by one", () => {
  const f = fugueById("bwv232-23");
  const inks = familyInks(f.families!);
  for (let k = 0; k < 4; k++) {
    assert.equal(inks[11 + k], SUNG_INKS[k]);
    assert.equal(inks[15 + k], darker(SUNG_INKS[k]));
    assert.notEqual(inks[15 + k], inks[11 + k]);
  }
  // Another chorus (six sung lines at most): the D1096 colours unchanged.
  const g = familyInks(fugueById("bwv232-22").families!);
  assert.deepEqual(g.slice(10, 16), SUNG_INKS.slice(0, 6));
  const words = bigLegend(f.voiceNames, f.families, inks, (i) => i !== 12)!.map((x) => x.label);
  // The seven other singers by choir (the eight by name would take a third row at 667 px): CHOIR I with its three remaining colours, CHOIR II its four darker.
  assert.deepEqual(words, ["TRUMPETS 3", "TIMPANI", "FLUTES 2", "OBOES 2", "STRINGS 3", "CHOIR I", "CHOIR II", "CONTINUO"]);
  const ch = bigLegend(f.voiceNames, f.families, inks, (i) => i !== 12)!;
  assert.deepEqual(ch.find((x) => x.label === "CHOIR I")!.swatches, [inks[11], inks[13], inks[14]]);
  assert.deepEqual(ch.find((x) => x.label === "CHOIR II")!.swatches, inks.slice(15, 19));
  assert.equal(bigLegend(f.voiceNames, f.families, inks, () => true)!.find((x) => x.label === "CHOIR I")!.voices.length, 4);
  const plain = bigLegend(fugueById("bwv232-22").voiceNames, fugueById("bwv232-22").families, g, () => true)!.map((x) => x.label);
  // Six singers (the Sanctus: two sopranos, two altos): the voices of a kind together with their colours, the others by name.
  assert.deepEqual(plain, ["TRUMPETS 3", "TIMPANI", "OBOES 3", "STRINGS 3", "SOPRANOS 2", "ALTOS 2", "TENORE", "BASSO", "CONTINUO"]);
  const five = fugueById("bwv232-04");
  assert.equal(bigLegend(five.voiceNames, five.families, familyInks(five.families!), () => true)!.filter((x) => x.family === "voice").length, 5, "five singers: by name as D1096");
});

test("D1100: Qui tollis's bass is one line named for the cello and the continuo (the continuo's 70 notes all the cello's): the continuo family; a dull line, not offered; the continuo part its doubling", () => {
  assert.equal(familyOfName("Violoncello e Continuo"), "continuo");
  assert.equal(familyOfName("Violoncello"), "strings");
  const f = fugueById("bwv232-09");
  assert.equal(f.voiceNames.at(-1), "Violoncello e Continuo");
  assert.ok(!f.playable!.includes(9));
  assert.equal(f.bandVoices!.length, 1);
  assert.equal(f.bandVoices![0].of, 9);
  const { cut } = cutOf(M_.find((x) => x.id === "bwv232-09")!);
  const cello = new Set(cut(37).map((n) => `${n[0]}:${n[2]}`));
  assert.ok(cut(38).every((n) => cello.has(`${n[0]}:${n[2]}`)));
});

test("D1100: the Mass is complete: every movement but the repeat is a piece (the Sanctus in two), all in the section's order", () => {
  const ids = SPECS.filter((s) => s.collection === "mass").map((s) => s.id);
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27];
  assert.deepEqual(ids, nums.flatMap((n) => [`bwv232-${String(n).padStart(2, "0")}`, ...(n === 22 ? ["bwv232-22b"] : [])]));
  assert.equal(ids.length, 27);
});
