/**
 * D1087-D1091: the Mass in B minor, BWV 232, 3. Kyrie eleison II (kuwitt's CC0 full score, data/sources/mass-b-minor/pdmx/4266076.mxl) in the
 * developer view's MORE tab: the reader's two opt-ins (invisible notes read as rests; parts' transpositions applied), the piece's shape,
 * the Latin words, the eight doubling instruments as band-only voices on their own seats, and SOLO VOICES' thirteen-seat line-up.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { accompaniment } from "../src/touch/voice-mode.ts";
import { mergeDoublings } from "../src/bench/proto-game.ts";
import { lyricsOf } from "../src/touch/lyrics.ts";
import { doublingSeat, pieceLineUp, setPieceLayout, setPreset } from "../src/touch/sound.ts";
import { readMusicXml, xmlText } from "../tools/touch/musicxml.ts";
import { SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const FILE = new URL("../data/sources/mass-b-minor/pdmx/4266076.mxl", import.meta.url).pathname;
const total = (s: ReturnType<typeof readMusicXml>) => s.parts.reduce((a, p) => a + p.notes.length, 0);
const key = (n: readonly unknown[]) => `${n[0]}:${n[2] ?? n[1]}`;

test("D1087: hidden notes read as rests only when asked: exactly the file's print-object=\"no\" notes (372, chords included) drop", () => {
  const t = xmlText(FILE);
  const hidden = (t.match(/<note\b[^>]*print-object="no"/g) ?? []).length;
  assert.equal(hidden, 372);
  const plain = readMusicXml(FILE);
  const plain2 = readMusicXml(FILE, undefined, {});
  assert.deepEqual(plain2.parts.map((p) => p.notes), plain.parts.map((p) => p.notes), "no options: nothing changes");
  const rest = readMusicXml(FILE, undefined, { hidden: "rest" });
  assert.equal(total(plain) - total(rest), hidden);
  // Only ever fewer notes, never changed ones.
  rest.parts.forEach((p, i) => {
    const have = new Set(plain.parts[i].notes.map(key));
    assert.ok(p.notes.every((n) => have.has(key(n))), `part ${i}`);
  });
});

test("D1087: a part's own transposition applied only when asked (Tromba I sounds 2 semitones up, the same onsets)", () => {
  const plain = readMusicXml(FILE).parts[1];
  const moved = readMusicXml(FILE, undefined, { partTranspose: true }).parts[1];
  assert.equal(plain.name, "Tromba I");
  assert.equal(moved.notes.length, plain.notes.length);
  const midi = (p: string) => {
    const m = /^([A-G])(#|b|bb|x)?(-?\d)$/.exec(p)!;
    return ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as Record<string, number>)[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (Number(m[3]) + 1);
  };
  moved.notes.forEach((n, i) => {
    assert.equal(n[0], plain.notes[i][0]);
    assert.equal(midi(n[2]) - midi(plain.notes[i][2]), 2, `note ${i}`);
  });
});

test("D1089: Kyrie II: 4/2, 59 bars, five voices, 15 entries, the Latin words in the four singers and none in the continuo", () => {
  const f = fugueById("bwv232-03");
  assert.equal(f.collection, "mass");
  assert.equal(f.meter, "4/2");
  assert.equal(f.bars.length, 59);
  assert.deepEqual(f.voiceNames, ["Soprano", "Alto", "Tenore", "Basso", "Continuo"]);
  assert.equal(f.voices.length, 5);
  assert.equal(f.entries.length, 15);
  for (let v = 0; v < 4; v++) assert.ok((lyricsOf(f, v)?.length ?? 0) > 50, `voice ${v} has words`);
  assert.equal(lyricsOf(f, 4), null);
  assert.deepEqual(lyricsOf(f, 0)!.slice(0, 3).map((s) => s.text), ["Ky", "ri", "e"]);
});

test("D1088: eight doubling instruments as band-only voices on seats 5..12, 6 dB under, each (nearly) its voice's own notes", () => {
  const f = fugueById("bwv232-03");
  const b = f.bandVoices!;
  assert.equal(b.length, 8);
  assert.deepEqual(b.map((x) => x.as!.seat), [5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(b.map((x) => x.of), [0, 0, 0, 1, 0, 1, 2, 3]);
  for (const x of b) assert.ok(Math.abs(x.as!.gain - 0.501) < 0.002, `gain ${x.as!.gain}`);
  b.forEach((x, i) => {
    const own = new Set(f.voices[x.of].map((n) => `${n[0]}:${n[2]}`));
    const same = x.notes.filter((n) => own.has(`${n[0]}:${n[2]}`)).length;
    assert.ok(x.notes.length > 100 && same / x.notes.length >= 0.98, `doubling ${i}: ${same}/${x.notes.length}`);
  });
  // The spec's list is the same eight.
  assert.equal(SPECS.find((s) => s.id === "bwv232-03")!.doublings!.length, 8);
});

test("D1088: what is left out is a copy: in the file's measures 212-270, bassoon II is bassoon I and the continuo's two copies agree", () => {
  const s = readMusicXml(FILE, undefined, { hidden: "rest", partTranspose: true });
  const m = s.measures;
  assert.ok(m.length > 270);
  const from = m[211].on; // measure 212 (counted by the file's measures, from 1)
  const to = m[270].on; // the end of measure 270
  const cut = (p: number) => s.parts[p].notes.filter((n) => n[0] >= from && n[0] < to).map((n) => [n[0], n[1], n[2]]);
  assert.ok(cut(12).length > 100);
  assert.deepEqual(cut(13), cut(12), "bassoon II = bassoon I");
  assert.ok(cut(38).length > 100);
  assert.deepEqual(cut(39), cut(38), "continuo, its two copies");
});

test("D1088: SOLO VOICES' line-up for Kyrie II has thirteen seats; the doubling seats exist there and on no other sound", () => {
  const f = fugueById("bwv232-03");
  const l = pieceLineUp("soloVoices", f);
  assert.ok(l);
  assert.equal(l.slots.length, 13);
  setPreset("soloVoices");
  setPieceLayout(l);
  try {
    assert.deepEqual(doublingSeat(5, 5), l.slots[5]);
    assert.deepEqual(doublingSeat(12, 5), l.slots[12]);
    assert.equal(doublingSeat(4, 5), null, "a voice's own seat is no doubling's");
    setPreset("baroqueBand");
    assert.equal(doublingSeat(5, 5), null, "another preset: not sounded");
  } finally {
    setPieceLayout(null);
    setPreset("chip");
  }
});

test("D1088: the doubling notes merge on SOLO VOICES (the three identical oboe seats into one, gains summed) and are dropped on another sound", () => {
  const f = fugueById("bwv232-03");
  const l = pieceLineUp("soloVoices", f)!;
  const raw = accompaniment(f, 0, 1);
  const rawAs = raw.filter((n) => n.as);
  assert.ok(rawAs.length > 0);
  setPreset("soloVoices");
  setPieceLayout(l);
  try {
    const merged = mergeDoublings(raw, 5);
    assert.equal(merged.filter((n) => !n.as).length, raw.length - rawAs.length, "the voices' notes untouched");
    const mAs = merged.filter((n) => n.as);
    assert.ok(mAs.length > 0 && mAs.length < rawAs.length, `${mAs.length} < ${rawAs.length}`);
    // (Seats 5-7 are the soprano's three oboes: 3 x 0.501 where all coincide; where the alto's oboe, seat 8, also sounds the same note, 4 x.)
    assert.ok(mAs.some((n) => Math.abs(n.as!.gain - 3 * 0.501) < 0.01), "three seats merged: gain 1.503");
    assert.ok(mAs.every((n) => n.as!.gain <= 4 * 0.501 + 0.01));
    setPreset("baroqueBand");
    assert.equal(mergeDoublings(raw, 5).filter((n) => n.as).length, 0);
  } finally {
    setPieceLayout(null);
    setPreset("chip");
  }
});

test("D1088: a doubling seat plays its instrument alone, and each instrument loads its own seats' notes only", async () => {
  const { doublingPatch, samplePitchesNow, PATCHES } = await import("../src/touch/sound.ts");
  await loadExtras();
  const f = fugueById("bwv232-03");
  // BAROQUE BAND's cello brings its harpsichord; on the bassoon's seat it must not (the harpsichord would play the bass singer's line).
  assert.ok(PATCHES.bandCello.double);
  assert.equal(doublingPatch("bandCello").double, undefined);
  assert.equal(doublingPatch("bandCello"), doublingPatch("bandCello"));
  setPreset("soloVoices");
  setPieceLayout(pieceLineUp("soloVoices", f));
  // The viola (the tenor's doubling alone) loads the tenor's pitches, not the choir's.
  const tenor = new Set(f.voices[2].map((n) => n[2]));
  const viola = samplePitchesNow(PATCHES.bandViola.sample!)!;
  assert.ok(viola.length > 0 && viola.every((m) => tenor.has(m)));
  // Another piece (no doubling seats): planned as before.
  setPieceLayout(pieceLineUp("soloVoices", fugueById("bwv228-2")));
  assert.equal(samplePitchesNow(PATCHES.singS.sample!), null);
  setPieceLayout(null);
});
