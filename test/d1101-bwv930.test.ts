/**
 * D1101: BACH'S PRELUDE IN G MINOR, BWV 930, the first piece of LITTLE PRELUDES, a new section of the developer view's MORE tab (never the main game): the
 * notes of MuseScore user verits99's CC0 file (84 bars, both passes written out) taken once through (its bars 1-16 and 33-58: the print's 42 bars), the 128
 * short notes with which that file writes its ornaments out replaced, at each of the 22 signs of TempoValued's public-domain file, by ONE main note carrying
 * the sign (the owner's rule: ornaments come from the print as signs, notes are never added), the four places where the two files' notes differ settled as
 * docs/research/BWV-930.md's "looks right" readings (none yet checked against the print), each half's repeat defined for REPEAT (D1081-D1086), two voices
 * (the hands), the harpsichord, and the piece played through in the engine.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { everyNote, fugueById, loadExtras, MORE_BACH, PIECES, type TouchFugue } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { MECH } from "../src/bench/mechanics.ts";
import { ProtoGame, type Contact, type Rows } from "../src/bench/proto-game.ts";
import { protoById } from "../src/bench/protos.ts";
import { repeatSectionsOf } from "../src/bench/repeat.ts";
import { LITE_TABS, liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";
import { MORE_TEMPO, tempoOf } from "../src/touch/tempi.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { startTick, voicesFrom } from "../src/touch/voice-mode.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";
import { readXmlPiece, SPECS } from "../tools/touch/more-bach.ts";
import { VOICE_SCORES } from "../src/bench/voice-ease.ts";
import { pieceWord } from "../src/bench/piece-word.ts";

await loadExtras();

const ROOT = new URL("../", import.meta.url);
const f = fugueById("bwv930");
const BAR = 5760;
const U = 240; // a thirty-second
const spec = SPECS.find((s) => s.id === "bwv930")!;
/** A note of the piece (the voices' or the band's) at a bar's place (in thirty-seconds from the bar's start) and pitch. */
const at = (bar: number, unit: number, midi: number) => everyNote(f).filter((n) => n[0] === (bar - 1) * BAR + unit * U && n[2] === midi);
const inVoice = (v: number, bar: number, unit: number, midi: number) => f.voices[v].filter((n) => n[0] === (bar - 1) * BAR + unit * U && n[2] === midi);
const signs = readMusicXml(new URL("data/sources/bach-930/pdmx/4883686.mxl", ROOT).pathname);
const SIGN = new Map([["trill-mark", "T"], ["mordent", "M"], ["inverted-mordent", "W"]]);

test("D1101: the Prelude in G minor is the one piece of a new section, LITTLE PRELUDES, in the MORE tab only; the real title, no invented name", () => {
  assert.deepEqual(MORE_BACH.filter((x) => x.collection === ("little" as never)).map((x) => x.id), ["bwv930"]);
  assert.ok(!PIECES.some((x) => x.id === "bwv930"), "not among the 96");
  const sec = MORE_SECTIONS.find((s) => s.id === ("little" as never))!;
  assert.equal(sec.title, "LITTLE PRELUDES");
  assert.deepEqual(sec.ids, ["bwv930"]);
  // After FANTASIAS AND FUGUES.
  const titles = MORE_SECTIONS.map((s) => s.title);
  assert.equal(titles.indexOf("LITTLE PRELUDES"), titles.indexOf("FANTASIAS AND FUGUES") + 1);
  assert.equal(liteTabOf("bwv930"), "MORE");
  assert.ok(LITE_TABS.some(([t]) => t === "MORE"));
  assert.equal(f.title, "Prelude in G minor, BWV 930");
  assert.equal(f.short, "PRELUDE IN G MINOR");
  assert.equal(f.bwv, "930");
  assert.equal(f.key, "g");
  assert.equal(f.credit, "PRELUDE: VERITS99 (MUSESCORE, PDMX) · CC0; ORNAMENT SIGNS AFTER TEMPOVALUED (MUSESCORE) · PUBLIC DOMAIN");
  assert.equal(f.source, "https://musescore.com/user/13172/scores/131315");
  assert.equal(pieceWord(f), "PRAELUDIUM");
});

test("D1101: 42 bars of 3/4 once through (the file's bars 1-16 and 33-58), numbered from 1, two voices (the hands), not a fugue; both hands offered", () => {
  assert.equal(f.meter, "3/4");
  assert.equal(f.barTicks, BAR);
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 42 }, (_, i) => i + 1));
  assert.ok(f.bars.every((b, i) => b.on === i * BAR));
  assert.equal(f.length, 42 * BAR);
  assert.deepEqual(f.voiceNames, ["Right hand", "Left hand"]);
  assert.equal(f.voices.length, 2);
  assert.deepEqual(f.entries, []);
  assert.deepEqual(voicesFrom(f, 0), [0, 1]);
  // The file's two passes are the same (bars 17-32 are bars 1-16, 59-84 are 33-58): once through is the whole print. Every note lies inside the piece.
  for (const n of everyNote(f)) assert.ok(n[0] >= 0 && n[0] + n[1] <= f.length, `a note inside the piece at ${n[0]}`);
  // The first bar opens with an eighth rest on the downbeat (no upbeat); it ends on the G major chord G2 D3 G3 B3 D4 G4.
  assert.ok(everyNote(f).filter((n) => n[0] < BAR).every((n) => n[0] >= 4 * U), "bar 1 begins with an eighth rest");
  const last = everyNote(f).filter((n) => n[0] <= 41 * BAR && n[0] + n[1] === f.length).map((n) => n[2]).sort((a, b) => a - b);
  assert.deepEqual(last, [43, 50, 55, 59, 62, 67], "the last chord: G2 D3 G3 B3 D4 G4");
  // The ranges of the hands (the voices' own notes; the band's inner notes lie within them).
  const range = (v: number) => [Math.min(...f.voices[v].map((n) => n[2])), Math.max(...f.voices[v].map((n) => n[2]))];
  assert.deepEqual(range(0), [55, 82]); // G3-Bb5
  assert.deepEqual(range(1), [36, 62]); // C2-D4
  assert.ok(VOICE_SCORES.bwv930?.length === 2, "voice scores baked");
});

test("D1101: the ornaments: all 128 written-out short notes are gone, each of the 22 figures replaced by one main note; none unmatched, none left", () => {
  // The source file has 128 notes of a thirty-second (the encoder's realisation); the piece has none (and nothing was added: no note shorter than an eighth is left).
  const r = readXmlPiece(spec);
  assert.equal(r.unrealised!.figures.length, 22);
  assert.deepEqual(r.unrealised!.noFigure, [], "every sign met its figure");
  assert.deepEqual(r.unrealised!.leftover, [], "no short-note figure without a sign is left");
  // The figures hold the file's 128 short notes and the 13 long last notes of the inverted mordents (G3 F#3 G3(long)): 141 notes became 22.
  assert.equal(r.unrealised!.figures.reduce((t, x) => t + x.notes, 0), 128 + 13);
  assert.equal(r.unrealised!.figures.filter((x) => x.signs[0] === "inverted-mordent").length, 13);
  // Two signs sit on a chord's note where the file's figure is on another note of the chord (bar 39 beat 3: D4 signed, the figure G4; bar 42: B3 signed, the figure G3): put on the figure's note.
  assert.deepEqual(r.unrealised!.figures.filter((x) => x.byPlace).map((x) => [x.bar, x.pitch, x.main]), [[39, "D4", "G4"], [42, "B3", "G3"]]);
  // In the piece: no note of a thirty-second or less anywhere (the voices' or the band's): no figure written out is left.
  assert.ok(everyNote(f).every((n) => n[1] > U), "no written-out short note remains");
  // (the long last notes G3(1) F#3(1) G3(6) fold into one note of the whole length: bar 3's bass is a single G3 of a quarter.)
  assert.equal(inVoice(1, 3, 0, 55).length, 1);
  assert.equal(inVoice(1, 3, 0, 55)[0][1], 8 * U);
  assert.equal(at(3, 1, 54).length + at(3, 2, 55).length, 0, "no F#3 and no second G3");
});

test("D1101: the 22 signs of the print (TempoValued's file) sit on their notes: 3 trills, 6 mordents, 13 inverted mordents, as the game's signs T, M, W", () => {
  assert.equal(signs.parts.reduce((t, p) => t + p.ornaments.length, 0), 22);
  const found: string[] = [];
  const onBand: string[] = [];
  const r = readXmlPiece(spec);
  for (const fg of r.unrealised!.figures) {
    const letter = SIGN.get(fg.signs[0])!;
    assert.equal(fg.signs.length, 1);
    const on = (fg.bar - 1) * BAR + fg.at;
    const midi = everyNote(f).find((n) => n[0] === on && n[1] === fg.length && /* the main note's pitch */ true && n[2] === pitchOf(fg.main))?.[2];
    assert.ok(midi !== undefined, `bar ${fg.bar}: the main note ${fg.main} of the whole length is there`);
    const sign = (f.ornaments ?? []).find(([, o, , w]) => o === on && w === null && f.voices.some((v) => v.some((n) => n[0] === on && n[2] === midi)));
    // The sign is on a note the player's voice holds; one the band took (the divisi rule: the held bass under a trill, the inner notes) is the band's, which plays plain (engine.ts).
    const mine = f.voices.findIndex((v) => v.some((n) => n[0] === on && n[2] === midi));
    if (mine >= 0) {
      assert.ok((f.ornaments ?? []).some(([v, o, g]) => v === mine && o === on && g === letter), `bar ${fg.bar} ${fg.main}: sign ${letter}`);
      found.push(letter);
    } else onBand.push(`${fg.bar}:${fg.main}:${letter}`);
    void sign;
  }
  const count = (l: string[], k: string) => l.filter((x) => x === k).length;
  assert.deepEqual(["T", "M", "W"].map((k) => count(found, k)), [3, 4, 11]);
  assert.deepEqual(onBand.sort(), ["13:A3:M", "15:F#4:M", "39:G4:W", "42:G3:W"].sort(), "four signs sit on notes the band's divisi took");
  assert.equal(found.length + onBand.length, 22);
  assert.equal((f.ornaments ?? []).length, 18);
  // Every sign is the game's own letter (no sign the game cannot play).
  assert.ok((f.ornaments ?? []).every(([, , g]) => ["T", "M", "W"].includes(g)));
});

test("D1101: the four places where the two files' notes differ (bars 9, 16, 20, 28) are settled as the research's 'looks right' readings; all unverified against the print", () => {
  // Bar 9, left hand: verits99's reading (D2 at the half bar, C3 at the last eighth), not TempoValued's (D2 an eighth earlier).
  assert.equal(at(9, 8, 38).length, 1);
  assert.equal(at(9, 4, 38).length, 0);
  assert.equal(at(9, 20, 48).length, 1);
  assert.equal(at(9, 16, 48).length, 0);
  // Bar 16, last chord of the first half: TempoValued's inner D4 from the middle of the bar to the barline, added (twelve thirty-seconds long, to the bar's end).
  const d4 = at(16, 12, 62);
  assert.equal(d4.length, 1);
  assert.equal(d4[0][1], 12 * U);
  assert.equal(d4[0][0] + d4[0][1], 16 * BAR);
  assert.equal(at(16, 4, 69).length, 1, "the chord's A4 and F#4 as verits99 has them");
  assert.equal(at(16, 8, 66).length, 1);
  // Bar 20, the right hand's last eighth but one: verits99's D5, not TempoValued's C5.
  assert.equal(inVoice(0, 20, 16, 74).length, 1);
  assert.equal(inVoice(0, 20, 16, 72).length, 0);
  // Bar 28, left hand's last eighth: TempoValued's Eb2 (verits99 has C2).
  assert.equal(inVoice(1, 28, 20, 39).length, 1);
  assert.equal(inVoice(1, 28, 20, 36).length, 0);
  // The unverified readings are marked as such in the code.
  const src = readFileSync(new URL("tools/touch/more-bach.ts", ROOT), "utf8");
  assert.equal((src.match(/Unverified: [^.]*to check against the print/g) ?? []).length, 3);
});

test("D1101: after the signs and the four readings the file's notes agree with TempoValued's: every note of that file but three (bars 9 and 20, verits99's readings kept)", () => {
  const key = (bar: number, pos: number, midi: number) => `${bar}@${pos}@${midi}`;
  const mine = new Set(everyNote(f).map((n) => key(Math.floor(n[0] / BAR) + 1, n[0] % BAR, n[2])));
  const theirs = signs.parts.flatMap((p) => p.notes).map((n) => [key(Math.floor(n[0] / BAR) + 1, n[0] % BAR, pitchOf(n[2])), n] as const);
  const uniq = new Set(theirs.map(([k]) => k));
  assert.equal(theirs.length, 363);
  assert.equal(uniq.size, 361, "TempoValued's 363 notes, two of them a unison at the same place (two parts)");
  const differ = [...uniq].filter((k) => !mine.has(k)).sort();
  assert.deepEqual(differ, [key(9, 4 * U, 38), key(9, 16 * U, 48), key(20, 16 * U, 72)].sort(), "358 of 361 places agree (360 of 363 notes)");
  // And ours that TempoValued lacks: those same readings of verits99's.
  const own = [...mine].filter((k) => !uniq.has(k)).sort();
  assert.deepEqual(own, [key(9, 8 * U, 38), key(9, 20 * U, 48), key(20, 16 * U, 74)].sort());
});

test("D1101: each half repeats once more by REPEAT (bars 1-16, 17-42), by the print's bars; the first half's button works, the last half's waits for the final slowing", () => {
  assert.equal(f.repeats!.length, 2);
  const [r1, r2] = f.repeats!;
  assert.deepEqual([r1.fromBar, r1.toBar, r1.from, r1.to], [1, 16, 0, 16 * BAR]);
  assert.deepEqual([r2.fromBar, r2.toBar, r2.from, r2.to], [17, 42, 16 * BAR, 42 * BAR]);
  const was = MECH.repeat;
  try {
    MECH.repeat = false;
    assert.deepEqual(repeatSectionsOf(f), []);
    MECH.repeat = true;
    assert.deepEqual(repeatSectionsOf(f), [{ from: 0, to: 16 * BAR }]);
  } finally {
    MECH.repeat = was;
  }
});

test("D1101: tempo (editorial quarter = 120, the file's Presto 184 being its typesetter's), no tempo map, the harpsichord", () => {
  const t = MORE_TEMPO.bwv930;
  assert.ok(t && t.flag === "editorial" && t.median === 120 && tempoOf("bwv930") === 120);
  const maps = JSON.parse(readFileSync(new URL("data/tempi/tempo-maps.json", ROOT), "utf8")) as Record<string, unknown>;
  assert.ok(!("bwv930" in maps));
  assert.equal(PIECE_SOUND.bwv930, "harpsichordSampled", "the keyboard's own sound: no new voicing");
});

// --- The piece played through in the engine, each hand, every note right on time (as d1085's).
const [W, H] = [800, 400];
const ROWS: Rows = { yOf: (s) => 900 - s * 16, stepAt: (y) => Math.round((900 - y) / 16), rowH: 16, xOf: () => W / 2 };
function fakeChip(clock: { t: number }) {
  return {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    note: () => ({ stop: () => {}, bend: () => {}, glide: () => {}, muffle: () => {}, dyn: () => {} }),
    swoosh: () => {},
    tick: () => {},
  } as unknown as Chip;
}
function playThrough(g0: TouchFugue, voice: number) {
  const clock = { t: 0 };
  const g = new ProtoGame(g0, [voice], startTick(g0, 0), protoById("ladder"), { bpm: tempoOf(g0.id), legato: false }, fakeChip(clock));
  g.rows = ROWS;
  const runTo = (t: number) => {
    while (clock.t < t - 0.05) (clock.t += 0.05), g.step();
    clock.t = Math.max(clock.t, t);
  };
  const tr = g.tracks[0];
  const heads = tr.notes.map((n, i) => (n.ride || (i > 0 && tr.notes[i - 1].on === n.on) ? -1 : i)).filter((i) => i >= 0);
  let k = 0;
  for (const i of heads) {
    const n = tr.notes[i];
    const t0 = g.timeAt(n.on);
    runTo(t0);
    g.step();
    const top = Math.max(...tr.notes.filter((x) => x.on === n.on).map((x) => x.step));
    const c: Contact = { side: "left", x: W * 0.1, y: ROWS.yOf(top), w: W, h: H };
    g.down(++k, c, performance.now());
    runTo(t0 + 0.02);
    g.up(k, performance.now());
  }
  runTo(g.timeAt(g.end + 1));
  g.step();
  return g.results();
}

test("D1101: the Prelude plays through in the engine, each hand, every note right on time", () => {
  for (const v of voicesFrom(f, 0)) {
    const r = playThrough(f, v);
    assert.ok(r.of > 100 && r.right === r.of, `v${v}: ${r.right}/${r.of} (wrong ${r.wrong}, missed ${r.missed})`);
  }
});

/** A spelled pitch's MIDI number (C4 = 60), for the few the test names. */
function pitchOf(name: string): number {
  const m = /^([A-G])(#{0,2}|b{0,2})(-?\d)$/.exec(name)!;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1] as "C"];
  const acc = m[2].includes("#") ? m[2].length : -m[2].length;
  return 12 * (Number(m[3]) + 1) + base + acc;
}

test("D1102: the four signs on the band's inner notes (bars 13, 15, 39, 42) are kept and reach the band's notes; all 22 sound", async () => {
  const { fugueById, loadExtras } = await import("../src/touch/fugue.ts");
  const { accompaniment } = await import("../src/touch/voice-mode.ts");
  await loadExtras();
  const f = fugueById("bwv930");
  const bandSigns = (f.bandVoices ?? []).flatMap((b) => b.orn ?? []);
  assert.equal(bandSigns.length, 4);
  assert.equal((f.ornaments ?? []).length + bandSigns.length, 22);
  // Played by the band whoever plays either hand: each sign on its band note.
  for (const player of [0, 1]) assert.equal(accompaniment(f, 0, player).filter((n) => n.band && n.orn).length, 4);
});
