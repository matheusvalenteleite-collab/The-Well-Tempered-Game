/**
 * D1092: the Mass in B minor, BWV 232, 7. Gratias agimus tibi (kuwitt's CC0 Part 1 file, data/sources/mass-b-minor/pdmx/4266076.mxl) and
 * 27. Dona nobis pacem (the Part 4 file, 4822207.mxl): nine lines each (the four voices, three transposing trumpets, timpani, continuo),
 * their doublings, the copies left out, the player's lines. D1093: nine voices through the engine and the music box.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { inkOf } from "../src/touch/voice-inks.ts";
import { lyricsOf } from "../src/touch/lyrics.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";
import { SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const DIR = new URL("../data/sources/mass-b-minor/pdmx/", import.meta.url).pathname;
const NAMES = ["Soprano", "Alto", "Tenore", "Basso", "Tromba I", "Tromba II", "Tromba III", "Timpani", "Continuo"];
const midi = (p: string) => {
  const m = /^([A-G])(#|b|bb|x)?(-?\d)$/.exec(p)!;
  return ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as Record<string, number>)[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (Number(m[3]) + 1);
};

interface Piece {
  id: string;
  file: string;
  /** The file's measures (by index, counted from 1), from and to. */
  range: [number, number];
  /** Doublings: [file part, voice index], in the spec's order. */
  doubling: [number, number][];
  /** Notes (tied runs) of each of the nine lines in the bars, per the file. */
  counts: number[];
  /** Doublings' minimum share of notes equal to their voice's. */
  least: number;
}
const PIECES: Piece[] = [
  { id: "bwv232-07", file: "4266076.mxl", range: [510, 555], doubling: [[5, 0], [6, 0], [9, 0], [15, 0], [10, 1], [16, 1], [17, 2], [12, 8]], counts: [222, 223, 226, 217, 69, 48, 34, 29, 255], least: 0.92 },
  { id: "bwv232-27", file: "4822207.mxl", range: [406, 451], doubling: [[5, 0], [9, 0], [15, 0], [6, 1], [10, 1], [16, 1], [17, 2]], counts: [198, 203, 209, 209, 69, 50, 34, 30, 257], least: 0.92 },
];
const read = (p: Piece) => readMusicXml(`${DIR}${p.file}`, undefined, { hidden: "rest", partTranspose: true });
const cut = (s: ReturnType<typeof read>, p: Piece, part: number) => {
  const from = s.measures[p.range[0] - 1].on;
  const to = s.measures[p.range[1]]?.on ?? s.length;
  return s.parts[part].notes.filter((n) => n[0] >= from && n[0] < to);
};

for (const p of PIECES) {
  const f = () => fugueById(p.id);
  const spec = () => SPECS.find((s) => s.id === p.id)!;

  test(`D1092: ${p.id}: 4/2, 46 bars, nine lines in the order voices, trumpets, timpani, continuo; the Mass's section, the key D`, () => {
    assert.equal(f().collection, "mass");
    assert.equal(f().meter, "4/2");
    assert.equal(f().bars.length, 46);
    assert.deepEqual(f().voiceNames, NAMES);
    assert.equal(f().voices.length, 9);
    assert.equal(f().key, "D");
    assert.deepEqual(spec().xmlRanges, [p.range]);
    assert.equal(spec().xmlByIndex, true);
    assert.deepEqual(spec().xmlParts, [23, 26, 29, 31, 1, 2, 3, 4, 38]);
    // Every note the file has in these bars on the nine parts (each one layer, staff 1 voice 1) is read: nothing dropped.
    const s = read(p);
    for (const [v, part] of spec().xmlParts!.entries()) {
      const layers = new Set(cut(s, p, part).map((n) => `${n[3]}:${n[4]}`));
      assert.deepEqual([...layers], ["1:1"], `${NAMES[v]}: one layer`);
      assert.equal(f().voices[v].length, p.counts[v], `${NAMES[v]}: notes`);
      assert.equal(cut(s, p, part).length, p.counts[v], `${NAMES[v]}: the file's`);
    }
  });

  test(`D1092: ${p.id}: the trumpets and the timpani sound in D major (their +2 applied), the same onsets as written`, () => {
    const s = read(p);
    const plain = readMusicXml(`${DIR}${p.file}`, undefined, { hidden: "rest" });
    for (const part of [1, 2, 3, 4]) {
      const a = cut(s, p, part);
      const w = plain.parts[part].notes.filter((n) => n[0] >= s.measures[p.range[0] - 1].on && n[0] < (s.measures[p.range[1]]?.on ?? s.length));
      assert.equal(a.length, w.length);
      a.forEach((n, i) => assert.equal(midi(n[2]) - midi(w[i][2]), 2, `part ${part} note ${i}`));
    }
    // Tromba I opens on D5 E5 F#5 (written C D E), sounding D5 to D6; the timpani on A2 and D3 (the tonic and dominant of D).
    const t1 = f().voices[4];
    assert.deepEqual(t1.slice(0, 3).map((n) => n[2]), [74, 76, 78]);
    assert.ok(Math.min(...t1.map((n) => n[2])) >= 74 && Math.max(...t1.map((n) => n[2])) <= 86);
    const timp = new Set(f().voices[7].map((n) => n[2] % 12));
    assert.deepEqual([...timp].sort((a, b) => a - b), [2, 9], "D and A");
    // The key signature is D major: no C or F natural among the sounding trumpet notes.
    const pcs = new Set([4, 5, 6].flatMap((v) => f().voices[v].map((n) => n[2] % 12)));
    assert.ok(!pcs.has(0) && !pcs.has(5), `pitch classes ${[...pcs]}`);
  });

  test(`D1092: ${p.id}: the doublings are the spec's, each at least ${p.least * 100}% its voice's own notes; the lines left out are copies`, () => {
    const b = f().bandVoices!;
    assert.equal(b.length, p.doubling.length);
    assert.deepEqual(spec().doublings!.map((d) => [d.part, d.of]), p.doubling);
    assert.deepEqual(b.map((x) => x.of), p.doubling.map((d) => d[1]));
    assert.equal(spec().doublingDb, 6);
    b.forEach((x, i) => {
      const own = new Set(f().voices[x.of].map((n) => `${n[0]}:${n[2]}`));
      const same = x.notes.filter((n) => own.has(`${n[0]}:${n[2]}`)).length;
      assert.ok(x.notes.length > 150 && same / x.notes.length >= p.least, `doubling ${i}: ${same}/${x.notes.length}`);
      assert.ok(Math.abs(x.as!.gain - 0.501) < 0.002);
    });
    // Left out: the continuo's second copy (part 39) is part 38 note for note; Gratias's bassoon II (13) is bassoon I (12).
    const s = read(p);
    const key = (part: number) => cut(s, p, part).map((n) => [n[0], n[1], n[2]]);
    assert.ok(key(38).length > 200);
    assert.deepEqual(key(39), key(38), "continuo, its two copies");
    if (p.id === "bwv232-07") assert.deepEqual(key(13), key(12), "bassoon II = bassoon I");
    else assert.ok(!s.parts.some((q, i) => [12, 13].includes(i) && cut(s, p, i).length), "no bassoons in this Dona");
  });

  test(`D1092: ${p.id}: the four voices, Tromba I and the continuo are the player's; the sparse lines (trumpets II-III, timpani) are not; the alto first; entries found; words in the four voices only`, () => {
    assert.deepEqual(f().playable, [0, 1, 2, 3, 4, 8]);
    assert.equal(f().defaultVoice, 1);
    assert.ok(f().entries.length >= 30, `${f().entries.length} entries`);
    for (let v = 0; v < 4; v++) assert.ok((lyricsOf(f(), v)?.length ?? 0) > 50, `voice ${v} has words`);
    for (let v = 4; v < 9; v++) assert.equal(lyricsOf(f(), v), null, `voice ${v}`);
  });
}

test("D1092: the two movements' provisional sound is ORCHESTRA & ORGAN, and no SOLO VOICES line-up exists for them (their doublings stay silent)", async () => {
  const { PIECE_SOUND } = await import("../src/touch/piece-sound.ts");
  const { OWN_PIECES, doublingSeat, pieceLineUp, setPieceLayout, setPreset } = await import("../src/touch/sound.ts");
  for (const p of PIECES) {
    assert.equal(PIECE_SOUND[p.id], "orchestraOrgan");
    for (const s of ["soloVoices", "baroqueBand", "orchestraOrgan", "stringConsort", "super16", "bachBrass"]) {
      // No line-up of a preset's own (Preset.pieces); the seats generated are nine, one a voice: no seat past them for a doubling.
      assert.equal(OWN_PIECES[s]?.[p.id], undefined, `${s} ${p.id}: no hand-made line-up`);
      const l = pieceLineUp(s, fugueById(p.id));
      assert.equal(l?.slots.length, 9, `${s} ${p.id}: nine seats`);
      setPreset(s);
      setPieceLayout(l);
      try {
        for (let seat = 9; seat < 17; seat++) assert.equal(doublingSeat(seat, 9), null, `${s} ${p.id}: seat ${seat}`);
      } finally {
        setPieceLayout(null);
        setPreset("chip");
      }
    }
  }
});

test("D1093: nine voices: every voice has its own colour (the choir's four as with any four voices), every sound seats nine, and counts of six to eight are untouched", async () => {
  const nine = Array.from({ length: 9 }, (_, v) => inkOf(v, 9));
  assert.equal(new Set(nine.slice(0, 8)).size, 8, "the first eight distinct");
  assert.deepEqual(nine.slice(0, 4), [0, 1, 2, 3].map((v) => inkOf(v, 4)));
  assert.equal(inkOf(8, 9), "#ecead9");
  assert.equal(inkOf(10, 12), "#ecead9", "past nine: the ivory it always was");
  // Six to eight voices: D1222 (deliberate change): the nine-voice table's colours, the lowest line ivory (were the four, the rest ivory).
  for (const n of [6, 7, 8]) for (let v = 0; v < n; v++) assert.equal(inkOf(v, n), v === n - 1 ? "#ecead9" : nine[v], `${n} voices, voice ${v}`);
  const { SEATS } = await import("../src/touch/seats/more-bach.ts");
  // (The sounds whose generated line-ups differ from the engine's own seating have a row; the others take the engine's, slotOf's.)
  for (const sound of ["orchestraOrgan", "super16", "baroqueBand", "stringConsort", "bachBrass", "soloVoices"]) for (const p of PIECES) assert.equal(SEATS[sound]?.[p.id]?.[9]?.length, 9, `${sound}: ${p.id}`);
});
