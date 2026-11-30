/**
 * D1094: the Mass in B minor, BWV 232: the arias and the smaller choruses (kuwitt's CC0 file, data/sources/mass-b-minor/pdmx/), twelve
 * movements of at most nine independent lines, each a piece of its own in the developer view: 2 Christe, 6 Laudamus te, 8 Domine Deus,
 * 10 Qui sedes, 11 Quoniam, 13 Credo, 15 Et in unum, 16 Et incarnatus, 19 Et in Spiritum, 20 Confiteor, 24 Benedictus, 26 Agnus Dei.
 * What is checked, per movement: the meter, the bars and their numbers (an upbeat is bar 0), the lines and their notes (every note the
 * file has in the bars on each part, none dropped), the doublings and the copies left out (identity), the words, the lines offered,
 * the tempo; and the horn of the Quoniam in D (its transposition against Mutopia's MIDI), the Confiteor's and Qui sedes' tempo maps.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { lyricsOf } from "../src/touch/lyrics.ts";
import { MORE_TEMPO, tempoOf } from "../src/touch/tempi.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { TEMPO_MAPS, tickOfBar, validateTempoMaps } from "../src/touch/tempo-map.ts";
import { readMidi } from "../tools/touch/midi.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";
import { SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const DIR = new URL("../data/sources/mass-b-minor/pdmx/", import.meta.url).pathname;
const midi = (p: string) => {
  const m = /^([A-G])(#|b|bb|x)?(-?\d)$/.exec(p)!;
  return ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as Record<string, number>)[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (Number(m[3]) + 1);
};

interface Movement {
  n: number;
  file: string;
  /** The file's measures (by index, counted from 1), from and to. */
  range: [number, number];
  meter: string;
  key: string;
  /** The first bar's number (0: an upbeat alone) and the bars in all. */
  first: 0 | 1;
  bars: number;
  /** The file's parts, in the order of the lines, and the lines' names. */
  parts: number[];
  names: string[];
  /** Notes (tied runs) of each line in the bars, per the file. */
  counts: number[];
  /** Doublings: [file part, voice index], in the spec's order; the least share of a doubling's notes equal to its voice's. */
  doubling: [number, number][];
  least?: number;
  /** Parts left out as exact copies: [part left out, part it copies]. The continuo's second copy (39) is one in every movement. */
  copies: [number, number][];
  /** The voices that sing (the others have no words). */
  sung: number[];
  playable: number[];
  defaultVoice: number;
  /** The entries the finder takes (0: none, and the spec says so: entries false). */
  entries: number;
  /** The reference tempo (the median), quarter notes a minute. */
  tempo: number;
}
const MOVEMENTS: Movement[] = [
  { n: 2, file: "4266076.mxl", range: [127, 211], meter: "4/4", key: "D", first: 1, bars: 85, parts: [15, 18, 19, 38], names: ["Violino I", "Soprano I", "Soprano II", "Continuo"], counts: [942, 340, 359, 629], doubling: [], copies: [[16, 15], [39, 38]], sung: [1, 2], playable: [0, 1, 2, 3], defaultVoice: 1, entries: 40, tempo: 66 },
  { n: 6, file: "4266076.mxl", range: [447, 509], meter: "4/4", key: "A", first: 0, bars: 63, parts: [14, 15, 16, 17, 19, 38], names: ["Violino solo", "Violino I", "Violino II", "Viola", "Soprano II", "Continuo"], counts: [812, 351, 303, 265, 385, 455], doubling: [], copies: [[39, 38]], sung: [4], playable: [0, 1, 2, 3, 4, 5], defaultVoice: 4, entries: 15, tempo: 92 },
  { n: 8, file: "4266076.mxl", range: [556, 650], meter: "4/4", key: "G", first: 1, bars: 95, parts: [5, 15, 16, 17, 18, 21, 38], names: ["Flauto traverso", "Violino I", "Violino II", "Viola", "Soprano I", "Tenore", "Continuo"], counts: [885, 320, 257, 242, 416, 424, 587], doubling: [], copies: [[39, 38]], sung: [4, 5], playable: [0, 1, 2, 3, 4, 5, 6], defaultVoice: 4, entries: 16, tempo: 72 },
  { n: 10, file: "4266076.mxl", range: [702, 788], meter: "6/8", key: "b", first: 0, bars: 87, parts: [7, 15, 16, 17, 20, 38], names: ["Oboe d'amore", "Violino I", "Violino II", "Viola", "Alto", "Continuo"], counts: [506, 318, 278, 282, 257, 356], doubling: [], copies: [[39, 38]], sung: [4], playable: [0, 1, 2, 3, 4, 5], defaultVoice: 4, entries: 7, tempo: 75 },
  { n: 11, file: "4266076.mxl", range: [789, 915], meter: "3/4", key: "D", first: 1, bars: 127, parts: [0, 12, 13, 22, 38], names: ["Corno da caccia", "Fagotto I", "Fagotto II", "Basso", "Continuo"], counts: [446, 674, 677, 465, 647], doubling: [], copies: [[39, 38]], sung: [3], playable: [0, 1, 2, 3, 4], defaultVoice: 3, entries: 24, tempo: 108 },
  { n: 13, file: "4522056.mxl", range: [1, 45], meter: "4/2", key: "D", first: 1, bars: 45, parts: [15, 16, 24, 25, 26, 29, 31, 38], names: ["Violino I", "Violino II", "Soprano I", "Soprano II", "Alto", "Tenore", "Basso", "Continuo"], counts: [116, 108, 118, 97, 135, 144, 115, 353], doubling: [], copies: [[39, 38]], sung: [2, 3, 4, 5, 6], playable: [0, 1, 2, 3, 4, 5, 6], defaultVoice: 4, entries: 19, tempo: 132 },
  { n: 15, file: "4522056.mxl", range: [130, 209], meter: "4/4", key: "G", first: 1, bars: 80, parts: [8, 15, 16, 17, 18, 20, 38], names: ["Oboe d'amore II", "Violino I", "Violino II", "Viola", "Soprano I", "Alto", "Continuo"], counts: [241, 424, 392, 331, 372, 356, 540], doubling: [[7, 1]], least: 0.99, copies: [[39, 38]], sung: [4, 5], playable: [0, 1, 2, 3, 4, 5, 6], defaultVoice: 4, entries: 24, tempo: 72 },
  { n: 16, file: "4522056.mxl", range: [210, 258], meter: "3/4", key: "b", first: 1, bars: 49, parts: [15, 24, 25, 26, 29, 31, 38], names: ["Violino I", "Soprano I", "Soprano II", "Alto", "Tenore", "Basso", "Continuo"], counts: [243, 76, 87, 98, 87, 72, 151], doubling: [[16, 0]], least: 0.94, copies: [[39, 38]], sung: [1, 2, 3, 4, 5], playable: [0, 1, 2, 3, 4, 5], defaultVoice: 3, entries: 8, tempo: 50 },
  { n: 19, file: "4522056.mxl", range: [443, 586], meter: "6/8", key: "A", first: 1, bars: 144, parts: [7, 8, 22, 38], names: ["Oboe d'amore I", "Oboe d'amore II", "Basso", "Continuo"], counts: [532, 527, 421, 583], doubling: [], copies: [[39, 38]], sung: [2], playable: [0, 1, 2, 3], defaultVoice: 2, entries: 26, tempo: 72 },
  { n: 20, file: "4522056.mxl", range: [587, 731], meter: "2/2", key: "f#", first: 1, bars: 145, parts: [24, 25, 26, 29, 31, 38], names: ["Soprano I", "Soprano II", "Alto", "Tenore", "Basso", "Continuo"], counts: [298, 306, 350, 288, 242, 550], doubling: [], copies: [[39, 38]], sung: [0, 1, 2, 3, 4], playable: [0, 1, 2, 3, 4, 5], defaultVoice: 2, entries: 5, tempo: 152 },
  { n: 24, file: "4822207.mxl", range: [150, 207], meter: "3/4", key: "b", first: 0, bars: 58, parts: [14, 21, 38], names: ["Violino solo", "Tenore", "Continuo"], counts: [575, 233, 304], doubling: [], copies: [[39, 38]], sung: [1], playable: [0, 1, 2], defaultVoice: 1, entries: 0, tempo: 60 },
  { n: 26, file: "4822207.mxl", range: [357, 405], meter: "4/4", key: "g", first: 1, bars: 49, parts: [15, 20, 38], names: ["Violino I", "Alto", "Continuo"], counts: [301, 220, 247], doubling: [], copies: [[16, 15], [39, 38]], sung: [1], playable: [0, 1, 2], defaultVoice: 1, entries: 0, tempo: 50 },
];
const idOf = (m: Movement) => `bwv232-${String(m.n).padStart(2, "0")}`;
const files = new Map<string, ReturnType<typeof readMusicXml>>();
const read = (m: Movement) => {
  if (!files.has(m.file)) files.set(m.file, readMusicXml(`${DIR}${m.file}`, undefined, { hidden: "rest", partTranspose: true }));
  return files.get(m.file)!;
};
const span = (m: Movement) => {
  const s = read(m);
  return { from: s.measures[m.range[0] - 1].on, to: s.measures[m.range[1]]?.on ?? s.length };
};
const cut = (m: Movement, part: number) => {
  const { from, to } = span(m);
  return read(m).parts[part].notes.filter((n) => n[0] >= from && n[0] < to);
};

for (const m of MOVEMENTS) {
  const id = idOf(m);
  const f = () => fugueById(id);
  const spec = () => SPECS.find((s) => s.id === id)!;

  test(`D1094: ${id}: ${m.meter}, ${m.bars} bars (${m.first === 0 ? "the upbeat is bar 0" : "from bar 1"}), the lines ${m.names.join(", ")}; the Mass's section; the range is the movement's whole (the next one starts right after)`, () => {
    assert.equal(f().collection, "mass");
    assert.equal(f().meter, m.meter);
    assert.equal(f().key, m.key);
    assert.equal(f().bars.length, m.bars);
    assert.equal(f().bars[0].n, m.first);
    assert.equal(f().bars.at(-1)!.n, m.bars - 1 + m.first);
    assert.deepEqual(f().voiceNames, m.names);
    assert.equal(f().voices.length, m.parts.length);
    assert.deepEqual(spec().xmlRanges, [m.range]);
    assert.equal(spec().xmlByIndex, true);
    assert.deepEqual(spec().xmlParts, m.parts);
    // The movement's bars are the file's: the print's numbers from the first (1, or 0 for an upbeat) and the next measure after it starts a movement (number 0 or 1).
    const s = read(m);
    assert.equal(s.measures[m.range[0] - 1].n, String(m.first));
    assert.equal(s.measures[m.range[1] - 1].n, String(m.bars - 1 + m.first));
    assert.ok(["0", "1"].includes(s.measures[m.range[1]].n), `the next movement begins at number ${s.measures[m.range[1]].n}`);
    if (m.first === 0) {
      assert.ok(s.measures[m.range[0] - 1].implicit, "an upbeat is an implicit measure");
      assert.ok(f().bars[1].on < f().barTicks, "the upbeat bar is shorter than a bar");
    } else assert.equal(f().bars[1].on, f().barTicks);
    // Every note the file has in these bars on the kept parts (each one layer, staff 1 voice 1) is read: nothing dropped.
    for (const [v, part] of m.parts.entries()) {
      const layers = new Set(cut(m, part).map((n) => `${n[3]}:${n[4]}`));
      assert.deepEqual([...layers], ["1:1"], `${m.names[v]}: one layer`);
      assert.equal(f().voices[v].length, m.counts[v], `${m.names[v]}: notes`);
      assert.equal(cut(m, part).length, m.counts[v], `${m.names[v]}: the file's`);
    }
    // And no other part of the file has a note in the bars, but the doublings and the copies left out.
    const known = new Set([...m.parts, ...m.doubling.map((d) => d[0]), ...m.copies.map((c) => c[0])]);
    s.parts.forEach((_, i) => assert.ok(known.has(i) || cut(m, i).length === 0, `part ${i} ${s.parts[i].name}: its notes are read or accounted for`));
  });

  test(`D1094: ${id}: the doublings are the spec's${m.doubling.length ? ` (each at least ${(m.least ?? 0.9) * 100}% its voice's own notes)` : " (none)"}; the lines left out are exact copies`, () => {
    const b = f().bandVoices ?? [];
    assert.equal(b.length, m.doubling.length);
    assert.deepEqual((spec().doublings ?? []).map((d) => [d.part, d.of]), m.doubling);
    assert.deepEqual(b.map((x) => x.of), m.doubling.map((d) => d[1]));
    b.forEach((x, i) => {
      const own = new Set(f().voices[x.of].map((n) => `${n[0]}:${n[2]}`));
      const same = x.notes.filter((n) => own.has(`${n[0]}:${n[2]}`)).length;
      assert.ok(same / x.notes.length >= (m.least ?? 0.9), `doubling ${i}: ${same}/${x.notes.length}`);
      assert.ok(Math.abs(x.as!.gain - 0.501) < 0.002);
    });
    // Every line is its own: none of the kept lines is 90% another's (else it would be a doubling), nor a copy.
    const key = (v: number) => new Set(f().voices[v].map((n) => `${n[0]}:${n[2]}`));
    for (let a = 0; a < m.parts.length; a++)
      for (let c = 0; c < m.parts.length; c++) {
        if (a === c) continue;
        const o = key(c);
        const same = f().voices[a].filter((n) => o.has(`${n[0]}:${n[2]}`)).length / f().voices[a].length;
        assert.ok(same < 0.9, `${m.names[a]} is ${(same * 100).toFixed(0)}% ${m.names[c]}'s`);
      }
    // The copies left out are note for note (onset, length, pitch) a kept part's: the continuo's second copy (39), and in Christe and Agnus Dei the second violins.
    const plain = (part: number) => cut(m, part).map((n) => [n[0], n[1], n[2], n[3], n[4]]);
    for (const [out, of] of m.copies) {
      assert.ok(plain(of).length > 100, `part ${of}: has notes`);
      assert.deepEqual(plain(out), plain(of), `part ${out} ${read(m).parts[out].name} = part ${of} ${read(m).parts[of].name}`);
      assert.ok(m.parts.includes(of), "the copy's original is kept");
    }
  });

  test(`D1094: ${id}: the lines offered ${m.playable.map((v) => m.names[v]).join(", ")}; ${m.names[m.defaultVoice]} first; ${m.entries ? `${m.entries} entries found` : "no entries (entries false)"}; the words in ${m.sung.map((v) => m.names[v]).join(", ")} only`, () => {
    assert.deepEqual(f().playable, m.playable);
    assert.equal(f().defaultVoice, m.defaultVoice);
    assert.equal(f().entries.length, m.entries);
    assert.equal(spec().entries, m.entries > 0);
    assert.equal(f().lyrics?.length, f().voices.length);
    for (let v = 0; v < f().voices.length; v++) {
      if (m.sung.includes(v)) assert.ok((lyricsOf(f(), v)?.length ?? 0) > 30, `${m.names[v]} has words`);
      else assert.equal(lyricsOf(f(), v), null, `${m.names[v]}: no words`);
    }
    // Never a dull line offered: no continuo walking in even quarters (the Credo's), none of mostly long notes.
    for (const v of m.playable) {
      const ns = f().voices[v];
      const q = f().barTicks / (m.meter === "4/2" ? 8 : m.meter === "2/2" ? 4 : m.meter === "6/8" ? 6 : Number(m.meter[0]));
      const evenQuarters = ns.filter((n) => n[1] === (m.meter === "6/8" ? 2 * q : q)).length / ns.length;
      assert.ok(evenQuarters < 0.85, `${m.names[v]}: ${(evenQuarters * 100).toFixed(0)}% even quarters`);
    }
  });

  test(`D1094: ${id}: the tempo (editorial, reference ${m.tempo} quarter notes a minute) and the provisional sound ORCHESTRA & ORGAN (no line-up for any doubling: silent)`, () => {
    const t = MORE_TEMPO[id];
    assert.ok(t && t.flag === "editorial" && t.median === m.tempo, id);
    assert.ok(tempoOf(id) >= 0.75 * m.tempo - 1 && tempoOf(id) <= m.tempo, `${id}: normal ${tempoOf(id)}`);
    assert.equal(PIECE_SOUND[id], "orchestraOrgan");
  });
}

test("D1094: the Quoniam's corno da caccia sounds in D: written in C, read down a seventh (-10), D3 to D5, as Mutopia's MIDI has it", () => {
  const m = MOVEMENTS.find((x) => x.n === 11)!;
  const f = fugueById("bwv232-11");
  const horn = f.voices[0].map((n) => n[2]);
  assert.equal(Math.min(...horn), midi("D3"));
  assert.equal(Math.max(...horn), midi("D5"));
  assert.deepEqual(f.voices[0].slice(0, 3).map((n) => n[2]), [midi("D4"), midi("D5"), midi("C#5")], "the opening: written c'' c''' b'' (the aria's horn call)");
  // The written notes (the file's transposition not applied) are exactly ten semitones higher, note for note.
  const written = readMusicXml(`${DIR}${m.file}`, undefined, { hidden: "rest" });
  const w = written.parts[0].notes.filter((n) => n[0] >= span(m).from && n[0] < span(m).to);
  assert.equal(w.length, horn.length);
  w.forEach((n, i) => assert.equal(midi(n[2]) - horn[i], 10, `note ${i}`));
  assert.equal(Math.min(...w.map((n) => midi(n[2]))), midi("C4"));
  assert.equal(Math.max(...w.map((n) => midi(n[2]))), midi("C6"));
  // The key signature is D major: nearly every sounding note of the horn is in the scale (a few accidentals only: written, not a transposition's slip: a tone high or low would take the scale away).
  const scale = new Set([2, 4, 6, 7, 9, 11, 1]);
  assert.ok(horn.filter((p) => scale.has(p % 12)).length / horn.length > 0.95, "D major");
  // The second witness: Mutopia's MIDI of this movement (typeset by Jay Anderson from the Bach-Gesellschaft): its horn track's range is D3 to D5 too, within a note of the same count, and the two bassoons, the bass and the continuo below it.
  const mid = readMidi(readFileSync(new URL("../data/sources/mass-b-minor/mutopia/quoniam/BachBMinorMass.mid", import.meta.url)));
  const track = mid.tracks[2].notes.map((n) => n[2]);
  assert.equal(Math.min(...track), midi("D3"));
  assert.equal(Math.max(...track), midi("D5"));
  assert.ok(Math.abs(track.length - horn.length) <= 1, `${track.length} notes in Mutopia, ${horn.length} here`);
  assert.deepEqual([3, 4, 5].map((t) => [Math.min(...mid.tracks[t].notes.map((n) => n[2])), Math.max(...mid.tracks[t].notes.map((n) => n[2]))]), [[midi("A2"), midi("A4")], [midi("E2"), midi("F#4")], [midi("G#2"), midi("E4")]]);
  assert.deepEqual([1, 2, 3].map((v) => [Math.min(...f.voices[v].map((n) => n[2])), Math.max(...f.voices[v].map((n) => n[2]))]), [[midi("A2"), midi("A4")], [midi("E2"), midi("F#4")], [midi("G#2"), midi("E4")]]);
});

test("D1094: the Confiteor's Adagio (bar 121, 'et expecto') and the Qui sedes' (bar 73): the tempo map says where, half and seven-tenths the pace; the maps are valid, the words are the edition's (never shown)", () => {
  assert.deepEqual(validateTempoMaps(TEMPO_MAPS, (id) => fugueById(id)), []);
  for (const [id, bar, factor, ofBar] of [["bwv232-20", 121, 0.5, 707], ["bwv232-10", 73, 0.7, 775]] as const) {
    const e = TEMPO_MAPS[id].entries;
    assert.equal(e.length, 1);
    assert.deepEqual([e[0].bar, e[0].factor, e[0].word, e[0].source], [bar, factor, "Adagio", "edition"], id);
    // The bar is where kuwitt's file has the word: its measure `ofBar` (by index), the movement's bar `bar`.
    const m = MOVEMENTS.find((x) => `bwv232-${String(x.n).padStart(2, "0")}` === id)!;
    const s = read(m);
    assert.deepEqual(s.measures[ofBar - 1].words?.some((w) => /Adagio/.test(w)), true, `the file's measure ${ofBar}`);
    assert.equal(s.measures[ofBar - 1].n, String(bar));
    assert.equal(tickOfBar(fugueById(id), bar), s.measures[ofBar - 1].on - span(m).from, `${id}: bar ${bar}'s tick`);
  }
  // The other new movements have no tempo word in the file's bars and no map.
  for (const m of MOVEMENTS.filter((x) => ![20, 10].includes(x.n))) {
    assert.ok(!(idOf(m) in TEMPO_MAPS), `${idOf(m)}: no map`);
    assert.ok(!read(m).measures.slice(m.range[0] - 1, m.range[1]).some((x) => x.words?.some((w) => /Adagio|Allegro|Andante|Largo|Lento|Vivace/.test(w) && x.n !== String(m.first))), `${idOf(m)}: no printed change`);
  }
});

test("D1094: Qui tollis (no. 9, eleven parts) and the Crucifixus (no. 17, ten lines): the file's parts (D1098 imported both with the big choruses: test/d1097-mass-choruses.test.ts)", () => {
  assert.ok(["bwv232-09", "bwv232-17"].every((id) => SPECS.some((s) => s.id === id)), "D1098: now imported");
  const s = readMusicXml(`${DIR}4266076.mxl`, undefined, { hidden: "rest", partTranspose: true });
  const lines = (file: string, a: number, b: number) => {
    const x = file === "4266076.mxl" ? s : readMusicXml(`${DIR}${file}`, undefined, { hidden: "rest", partTranspose: true });
    const from = x.measures[a - 1].on;
    const to = x.measures[b]?.on ?? x.length;
    return x.parts.map((p, i) => [i, p.notes.filter((n) => n[0] >= from && n[0] < to)] as const).filter(([, n]) => n.length).map(([i]) => i);
  };
  // Qui tollis: flutes I-II, violins I-II, viola, soprano II, alto, tenor, bass, violoncello, continuo (38; 39 its copy absent here): 11 parts, the continuo's notes a subset of the cello's.
  assert.deepEqual(lines("4266076.mxl", 651, 701), [5, 6, 15, 16, 17, 25, 26, 29, 31, 37, 38]);
  // Crucifixus: flutes I-II, violins I-II, viola, soprano II, alto, tenor, bass, continuo (38, 39 the copy): ten lines.
  assert.deepEqual(lines("4522056.mxl", 259, 311), [5, 6, 15, 16, 17, 25, 26, 29, 31, 38, 39]);
});
