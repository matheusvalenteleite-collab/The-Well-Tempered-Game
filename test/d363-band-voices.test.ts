/**
 * D363: DIVISI TO THE BAND. Where an edition writes two notes at once in one voice (the kern encodings'
 * split spines in 14 of the 48; Mutopia's extra voices on a staff in Contrapunctus 5, 6 and 7), the
 * voice keeps one line (the one that carries on, the subject where an entry runs through, the top of
 * an upper voice's last chord, the bottom of the bass's) and the rest is a band-only voice
 * (TouchFugue.bandVoices): played by the band always, sounding as its parent, and no voice anywhere else.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { barAt, bandNotes, everyNote, fugueById, loadExtras, MORE_BACH, PIECES, writtenNotes, type TouchNote } from "../src/touch/fugue.ts";
import { accompaniment, DULL_VOICES, stepRange, voicesFrom } from "../src/touch/voice-mode.ts";
import { parsePitch } from "../src/music/pitch.ts";
import { splitDivisi } from "../tools/touch/divisi.ts";
import { labGame } from "../src/bench/run-log/game.ts";
import { silentChip } from "../src/workshop/lab/replay.ts";
import { kindsOf } from "../src/touch/practice.ts";
import { voicing, type Chip } from "../src/touch/chip.ts";
import type { LabPassage } from "../src/bench/run-log/log.ts";

await loadExtras();

// D366: the divisi of Rother's edition (one staff a voice; its chords and second lines on a staff) in 12 of the 48.
const WITH_BAND: Record<string, number[]> = {
  "bwv997-1": [0], "bwv997-2": [0], "bwv997-3": [1], "bwv997-4": [0], "bwv997-5": [0], // D1944: the Lute Suite (chords as band voices)
  "bwv999": [0], "bwv1014-1": [0, 1], "bwv1014-2": [0, 1], "bwv1015-4": [1], "bwv1042-1": [0], "bwv1042-2": [0], "bwv1042-3": [0], // Dnew-imports-dec7
  // Dnew-imports-dec7b: BWV 1006a (Mutopia) and the lute fugue 1000 (PDMX): chord tones as band voices.
  "bwv1000-1": [1, 2], "bwv1006a-1": [0, 1], "bwv1006a-2": [0, 1], "bwv1006a-3": [0, 1], "bwv1006a-4": [0, 1], "bwv1006a-5": [1], "bwv1006a-6": [1], "bwv1006a-7": [1],
  bwv994: [0, 1], // D1943: Applicatio (the upper staff has up to three voices)
  wtc1f06: [2],
  wtc1f07: [1],
  wtc1f15: [0, 2],
  wtc1f20: [0, 1, 3],
  wtc1f24: [3],
  wtc2f02: [1],
  wtc2f03: [1, 2],
  wtc2f08: [1],
  wtc2f10: [0],
  wtc2f11: [0, 1, 2],
  // II/15: the alto's chord (b. 30) only; the soprano's D2 E2 in b. 62 (Rother's second layer) are the bass's run (tools/wtc/corrections.ts).
  wtc2f15: [1],
  wtc2f17: [3],
  // D1681: batch 2's keyboard pieces: the overlapping lines of the little preludes, BWV 895 and 952, kept as band-only voices (divisi).
  bwv924: [0], bwv926: [0], bwv928: [0, 1], bwv933: [0], bwv934: [0], bwv935: [1], bwv936: [0], bwv937: [0], bwv940: [0, 1], bwv941: [0, 1], bwv943: [0, 1], bwv952: [0], "bwv895-2": [3],
  // D1865: the Partita BWV 1002 (violin): chords of the solo violin.
  "bwv1001-1": [0], "bwv1001-2": [0], "bwv1001-3": [0], "bwv1003-1": [0], "bwv1003-2": [0], "bwv1003-3": [0], "bwv1004-2": [0], "bwv1004-3": [0], "bwv1004-5": [0], "bwv1005-1": [0], "bwv1005-2": [0], "bwv1005-3": [0], "bwv1006-1": [0], "bwv1006-2": [0], "bwv1006-3": [0], "bwv1006-4": [0], "bwv1006-5": [0], "bwv1006-6": [0], "bwv1007-2": [0], "bwv1007-4": [0], "bwv1008-2": [0], "bwv1008-3": [0], "bwv1008-4": [0], "bwv1008-5": [0], "bwv1009-1": [0], "bwv1009-2": [0], "bwv1009-4": [0], "bwv1009-5": [0], "bwv1009-6": [0], "bwv1010-1": [0], "bwv1010-2": [0], "bwv1010-3": [0], "bwv1010-4": [0], "bwv1010-6": [0], "bwv1011-1": [0], "bwv1011-2": [0], "bwv1011-3": [0], "bwv1011-5": [0], "bwv1012-2": [0], "bwv1012-4": [0], "bwv1012-5": [0], "bwv1012-6": [0], "bwv1012-7": [0], "bwv1030-1": [1], "bwv1030-2": [1, 2], "bwv1030-3": [1, 2], "bwv1008-7": [0], "bwv1002-1": [0], "bwv1002-5": [0], "bwv1002-7": [0], "bwv1002-8": [0],
  "bwv1080-05": [0, 1, 3],
  "bwv1080-06": [0],
  "bwv1080-07": [0],
  // D753: the Chromatic Fugue's chords at its climaxes and end (bars 53, 94, 135, 158-161), the middle voice's and the bass's.
  "bwv903-2": [1, 2],
  // D755: the C minor Fantasia's chords (bars 1-3, 8-10, 17-18, 25-26, 34-38), each hand's.
  "bwv906-1": [0, 1],
  // D756: the E-flat Prelude's inner voice (bars 36-40) and the Fugue's fourth part in the bass (bars 23-32, 97-103).
  "bwv998-1": [0],
  "bwv998-2": [2],
  // D757: the Goldberg's chords, and the notes a voice's layers write at once (D363's divisi), each voice's.
  "bwv988-00": [0],
  "bwv988-01": [0, 1],
  "bwv988-02": [2],
  "bwv988-06": [2],
  "bwv988-09": [0],
  "bwv988-13": [0],
  "bwv988-16": [0, 2],
  "bwv988-19": [2],
  "bwv988-21": [2],
  // D908: the canons folded to three parts: Var. 24's bass whole, with its chords (Vars. 12 and 15's whole basses have none).
  "bwv988-24": [2],
  "bwv988-28": [2],
  "bwv988-30": [1, 2],
  // D1085: French Suite 5: the notes the right hand's other layers write at once with the top line, and the left hand's extra bass notes (the voices offered only).
  "bwv816-2": [0, 1],
  "bwv816-5": [1],
  "bwv816-4": [0],
  "bwv816-6": [1, 2],
  "bwv816-7": [1, 2],
  "bwv816-1": [0, 1, 2],
  // D1540: the keyboard suites of batch 1: the notes a hand's other layers write at once with its top line (the voices offered only).
  "bwv806-1": [0, 1, 2, 3],
  "bwv806-5": [1, 2],
  "bwv806-6": [1, 2],
  "bwv806-8": [1, 1, 1],
  "bwv806-10": [1],
  "bwv807-1": [0, 1, 2, 0],
  "bwv807-2": [0, 1, 2, 3, 3], // D2114: as printed
  "bwv807-3": [0, 1, 2, 2], // D2114
  "bwv807-5": [2, 0, 1, 2, 2],
  "bwv808-1": [0, 1, 2, 3],
  // D1733: the chordal dances (FS5 rule): inner chord tones band-only
  "bwv809-4": [0, 1, 2, 3],
  "bwv811-4": [1],
  "bwv809-2": [0, 1, 2, 2], // D2110: as printed
  "bwv807-4": [1, 2, 3],
  "bwv828-3": [0, 1, 2, 0],
  "bwv811-2": [0, 1, 2, 2],
  "bwv812-1": [0, 1, 2],
  "bwv815-3": [1, 2],
  "bwv827-2": [0, 1, 2],
  "bwv813-1": [1, 2, 1],
  "bwv828-6": [0, 2],
  "bwv825-1": [1, 2],
  "bwv827-4": [0, 1, 2],
  "bwv815-1": [1, 2, 1],
  "bwv812-2": [0, 1, 2],
  "bwv806-4": [1, 2, 2],
  "bwv828-2": [0, 1, 2, 1, 2],
  "bwv829-4": [0, 1, 2],
  "bwv806-3": [0, 1, 2, 2],
  "bwv826-3": [0, 1, 2, 3],
  "bwv830-5": [0, 1, 0, 1],
  "bwv811-5": [1, 2],
  "bwv806-2": [0, 1, 2, 3, 3],
  "bwv806-7": [0, 1, 2],
  "bwv817-3": [0, 1, 2],
  "bwv810-4": [1, 2],
  "bwv814-3": [0, 1, 2, 1],
  "bwv808-4": [0, 1, 2, 3],
  "bwv812-4": [2, 2],

  "bwv808-5": [0], // D2095, D2100: Gavotte II's real last bar has a chord
  "bwv812-3": [1, 2, 3],
  // D2011: the re-split pieces (tools/touch/voice-resplit.ts) and BWV 827 Menuet/Gigue 6: twins and chord tones on a line's own voice.
  "bwv827-6": [1],
  bwv637: [0, 1, 2],
  bwv939: [0, 2],
  "bwv902-2": [2, 3],
  "bwv808-2": [0, 1],
  "bwv808-3": [0, 1, 2],
  "bwv808-7": [1],
  "bwv809-1": [1, 2], // D2110
  "bwv809-3": [0, 1],
  "bwv809-5": [0],
  "bwv809-7": [1],
  "bwv810-1": [1, 2],
  "bwv810-2": [1, 2],
  "bwv810-3": [1, 2],
  "bwv810-7": [1, 2],
  "bwv811-1": [1, 2, 2],
  "bwv811-3": [1, 0, 2],
  "bwv811-8": [1, 2],
  "bwv812-6": [2],
  "bwv813-2": [0],
  "bwv814-1": [0, 1],
  "bwv814-2": [0, 1],
  "bwv814-4": [0, 1],
  "bwv815-2": [0, 1],
  "bwv815-4": [0],
  "bwv815-6": [0],
  "bwv815-7": [0],
  "bwv817-2": [0, 1, 0],
  "bwv825-2": [0, 1],
  "bwv825-3": [0, 1],
  "bwv825-4": [0, 1],
  "bwv825-5": [0, 3, 0],
  "bwv826-1": [0, 1, 0, 1],
  "bwv826-2": [0, 1, 1],
  "bwv826-4": [0],
  "bwv826-5": [0],
  "bwv826-6": [0, 1, 2],
  "bwv827-3": [0, 1],
  "bwv827-5": [0, 1, 1],
  "bwv828-1": [0, 1, 2, 0],
  "bwv828-4": [0, 1],
  "bwv828-5": [0, 1],
  "bwv828-7": [0, 1, 2, 0],
  "bwv829-1": [0, 1, 0],
  "bwv829-2": [0, 1, 0, 1],
  "bwv829-5": [0, 0],
  "bwv829-7": [2],
  "bwv830-1": [0, 2, 2],
  "bwv830-2": [0, 1],
  "bwv830-3": [0, 1],
  "bwv830-4": [0, 1],
  "bwv830-6": [0],
  "bwv830-7": [0, 1, 1],
  // D1101: BWV 930's Prelude: the inner held notes of bars 12-16 and 40-42 in the right hand's other layers, and the left hand's held low notes under its running line (the voices offered only).
  "bwv930": [0, 1],
  // D1590: the Italian Concerto (BWV 971): the chords of both hands and the bass's doublings, as printed.
  "bwv971-1": [0, 1],
  "bwv971-2": [1],
  "bwv971-3": [0, 1],
  // D1680: the Toccata BWV 910: divisi in both hands.
  "bwv910": [1, 2],
  // D1682: the Toccata BWV 914 (divisi in both hands) and the little preludes BWV 927, 929 (a chord's extra note).
  "bwv914": [0, 1, 2, 3],
  "bwv927": [0],
  "bwv929": [0],
  "bwv917": [3],
  "bwv904": [0, 1, 2] /* D2084 */, "bwv925": [0, 1, 2], // D1683: band notes in voices 0-2
  // D1684: BWV 831 (chords' extra notes, both hands; the Gigue only in the right).
  "bwv831-1": [0, 1, 2, 0, 2], "bwv831-2": [0, 1, 0, 1], "bwv831-3": [0, 1, 0, 1, 0, 1, 0, 1], "bwv831-5": [0, 1, 1, 0, 1, 0, 1, 1], "bwv831-7": [0, 2, 3, 3], "bwv831-8": [0, 0, 1], "bwv831-10": [0, 0], "bwv831-11": [0, 1, 1], // D2162
  // D1116: the Orgelbüchlein's Christmas preludes: a chord's extra note in the left hand (603, 607) and the pedal's two lines at 611's close.
  "bwv603": [2],
  "bwv607": [2],
  "bwv611": [3],
  // D1154: Advent, New Year and Candlemas: 599's A2 beside the pedal's, 615's chord note in the second tenor's chords, 616's low chord note at the close.
  "bwv599": [4],
  "bwv615": [3],
  "bwv616": [1],
  // D1845: BWV 618-644: band-only notes beside a line (620, 627, 630, 632, 640).
  "bwv620": [2], "bwv627": [2], "bwv630": [2], "bwv632": [1, 2], "bwv640": [2],
  // D1117: BWV 582: the chord notes in short voices of their own, and the tenor's second line in variation 20 (left/v14).
  "bwv582": [0, 1, 2, 3],
  // D1144: the St Anne prelude: a chord's fifth manual note, a band-only note of the line nearest it (bwv552-1-voices.json's 10 + a line).
  "bwv552-1": [1, 2, 3],
  // D1160: 675's soprano plays two lines for a bar (a stem-up and a stem-down voice), 681's bass its chord notes (bars 11-15), 689's soprano its second line and the last chord's C5.
  "bwv675": [0],
  "bwv681": [2],
  "bwv689": [0],
  // D1203: 684's last chord (the alto's lower notes), 686's two notes of the alto in bar 41.
  "bwv684": [1],
  "bwv686": [1],
  // D1202: 669's last chord (two notes of the tenor's lower lines), 680's chord notes at the closes (the soprano's stem-up line, the tenor's lower lines).
  "bwv669": [2],
  "bwv680": [0, 2],
  // D1155: the organ fugues: the chord notes at the closes and a few doubled notes where the edition's layers cross (543).
  // D1173: and the pedal's 16′ reed (its own seat, Spec.reed16) after them, in all five.
  "bwv537": [1, 2, 3],
  "bwv542": [2, 3],
  "bwv543-2": [2, 3],
  "bwv544": [2, 3],
  "bwv578": [3],
  // D2022: and the 16′ reed (the pedal, last) in the big preludes, toccatas and fugues too.
  "bwv533-1": [0, 1, 4],
  "bwv533-2": [0, 1, 2],
  "bwv536-1": [1, 3],
  "bwv536-2": [2, 3],
  "bwv565": [0, 1, 2, 3],
  "bwv568": [2, 3],
  "bwv531-1": [1, 2, 3], "bwv531-2": [1, 2, 3], "bwv540-1": [1, 2, 3], "bwv540-2": [1, 2, 3], "bwv549-1": [2, 3], "bwv549-2": [2, 3], "bwv569": [2, 3], "bwv572": [1, 2, 3], // D2003: the PDMX organ works
  "bwv720": [0],
  "bwv724": [2],
  "bwv735": [0, 2], // D1856: its tiny streams (right/v2, v3; left/v6, v7) ride on the right-hand upper and the left hand.
  // D1088: the Mass's Kyrie II: the flutes, oboes d'amore, violins, viola and bassoon doubling the voices (band-only voices on their own seats).
  "bwv232-03": [0, 0, 0, 1, 0, 1, 2, 3],
  // D1096: Kyrie I (flute I with oboe d'amore I, voice 1).
  "bwv232-01": [1],
  // D1092: Gratias (flutes I-II, oboe I, violins I; oboe II, violins II; viola; bassoon I with the continuo, voice 8) and Dona nobis pacem (no bassoons).
  "bwv232-07": [0, 0, 0, 0, 1, 1, 2, 8],
  "bwv232-27": [0, 0, 0, 1, 1, 1, 2],
  // D1094: Et in unum (oboe d'amore I with violin I, voice 1) and Et incarnatus (violin II with violin I, voice 0).
  "bwv232-15": [1],
  "bwv232-16": [0],
  // D1100: the remaining choruses: Gloria (flute I with oboe I, voice 4; bassoon I with the continuo, voice 14), Qui tollis (the continuo with the cello's bass line, voice 9), Cum Sancto (flute I with oboe I, voice 5;
  // oboe II with flute II, voice 4; both bassoons with the continuo, voice 14), Et expecto (oboe I with violin I, voice 7).
  "bwv232-04": [4, 14],
  "bwv232-09": [9],
  "bwv232-12": [5, 4, 14, 14],
  "bwv232-21": [7],
  // D1846: the Leipzig Chorales
  bwv651: [0, 1], bwv652: [1], bwv653: [1, 3], bwv655: [1], bwv656: [1, 2], bwv657: [2], bwv658: [2], bwv659: [2], bwv660: [2], bwv662: [2], bwv663: [0, 1, 2], bwv664: [1, 2], bwv665: [1, 3], bwv666: [2, 3], bwv668: [1],
};
// D1733: the chordal dances (FS5 rule) keep lockstep inner chord tones as band-only notes of lines no one may take (decided per piece, D1733): those always sound.
const DANCES = new Set(["bwv831-1" /* D2162: likewise */, "bwv816-1", "bwv816-6" /* D2138: likewise */, "bwv811-3" /* D2123: likewise */, "bwv810-2", "bwv810-3", "bwv810-4" /* D2120: likewise */, "bwv806-1", "bwv806-2", "bwv806-4", "bwv806-5", "bwv806-6", "bwv806-7" /* D2117: likewise */, "bwv807-1", "bwv807-2", "bwv807-3", "bwv807-5" /* D2114: likewise */, "bwv809-3", "bwv809-7" /* D2110: likewise */, "bwv808-3" /* D2104: its middle voice as printed is too thin to offer */, "bwv809-4", "bwv811-4", "bwv809-2", "bwv807-4", "bwv828-3", "bwv811-2", "bwv812-1", "bwv815-3", "bwv827-2", "bwv813-1", "bwv828-6", "bwv825-1", "bwv827-4", "bwv815-1", "bwv812-2", "bwv806-4", "bwv828-2", "bwv829-4", "bwv806-3", "bwv826-3", "bwv830-5", "bwv811-5", "bwv806-2", "bwv806-7", "bwv813-3", "bwv817-4", "bwv817-3", "bwv812-5", "bwv810-4", "bwv814-6", "bwv814-3", "bwv808-4", "bwv808-5", "bwv812-4", "bwv825-6", "bwv811-6", "bwv807-6", "bwv812-3"]);
const ALL = [...PIECES, ...MORE_BACH];
const overlaps = (ns: TouchNote[]) => ns.some((n, i) => ns.some((m, j) => i !== j && m[0] < n[0] && n[0] < m[0] + m[1]));

test("D363: the band-only voices are D361's divisi exactly: 18 voices of 12 of the 48 (D366: the edition's), Contrapunctus 5 (three voices), 6 and 7", () => {
  const found: Record<string, number[]> = {};
  for (const f of ALL) if (f.bandVoices) found[f.id] = f.bandVoices.map((b) => b.of);
  assert.deepEqual(found, WITH_BAND);
  assert.equal(Object.entries(found).filter(([id]) => id.startsWith("wtc")).reduce((a, [, v]) => a + v.length, 0), 18);
  for (const f of ALL)
    for (const b of f.bandVoices ?? []) {
      assert.ok(b.of >= 0 && b.of < f.voices.length && b.notes.length > 0, `${f.id} band voice of ${b.of}`);
      // D1100: a doubling's parent (BandVoice.as) may be a line no one is offered: Qui tollis's cello-and-continuo bass (even crotchets, repeated notes: dull), whose continuo part is its doubling.
      assert.ok(b.as || !f.playable || f.playable.includes(b.of) || DANCES.has(f.id), `${f.id}: its parent a voice the player may take`);
    }
});

test("D363: a band-only voice is no voice: not named, not offered, not counted (N VOICES, the ensemble's layout by count, the inks)", () => {
  for (const id of Object.keys(WITH_BAND)) {
    const f = fugueById(id);
    assert.equal(f.voiceNames.length, f.voices.length, `${id}: a name a voice, none for the band's`);
    // The voices offered from the start (the pop-up's choice): the voices, never the band's.
    // (D757: those the piece offers, where it names them: the Goldberg's lines worth playing; D864: the dull lines aside.)
    assert.deepEqual(voicesFrom(f, 0), f.voices.map((_, v) => v).filter((v) => (!f.playable || f.playable.includes(v)) && !(DULL_VOICES[f.id] ?? []).includes(v)));
    // The ensemble's layout and each slot's sound go by the voices' count: the band's notes take their parent's.
    const kinds = kindsOf("organ", f.voices.length);
    assert.equal(kinds.length, f.voices.length);
    for (const n of accompaniment(f, 0, -1).filter((x) => x.band)) assert.ok(n.voice < f.voices.length);
  }
  // The counts the cards and the pop-up show: as before D363 (the 48's voice counts from their names).
  assert.equal(fugueById("wtc1f20").voices.length, 4);
  assert.equal(fugueById("wtc2f03").voices.length, 3);
  assert.equal(fugueById("bwv1080-05").voices.length, 4);
});

test("D363: nothing lost: each of the 48's voices, its line and its band-only voice together, is the encoding's voice (an exact unison of two sub-lines one key)", () => {
  const corpus: { id: string; voices: [number, number, string, number][][] }[] = JSON.parse(readFileSync(new URL("../data/wtc/fugues.json", import.meta.url), "utf8"));
  let dropped = 0;
  for (const p of corpus) {
    const f = fugueById(p.id);
    p.voices.forEach((v, vi) => {
      const key = (on: number, dur: number, midi: number) => `${on}:${dur}:${midi}`;
      const raw = v.filter(([, d]) => d > 0).map(([on, dur, pitch]) => key(on, dur, parsePitch(pitch).midi)).sort();
      const got = writtenNotes(f, vi).map(([on, dur, midi]) => key(on, dur, midi)).sort();
      // Every note kept; one left out only where it doubles another exactly.
      if (!f.bandVoices?.some((b) => b.of === vi)) assert.deepEqual(got, raw, `${p.id} voice ${vi} untouched`);
      else {
        assert.deepEqual([...new Set(got)].sort(), [...new Set(raw)].sort(), `${p.id} voice ${vi}`);
        dropped += raw.length - got.length;
      }
      assert.ok(!overlaps(f.voices[vi]), `${p.id} voice ${vi} one line`);
    });
  }
  // D366: the edition writes no unison twice (the kern encodings' II/3, II/6 and II/20 did, 25 notes).
  assert.equal(dropped, 0);
});

test("D363: the line kept: the one that carries on, the subject where an entry runs through, the last chord's top (an upper voice) or bottom (the bass)", () => {
  const at = (id: string, v: number, bar: number) => {
    const f = fugueById(id);
    return f.voices[v].filter((n) => barAt(f, n[0]) === bar);
  };
  const name = (m: number) => `${"C C# D Eb E F F# G Ab A Bb B".split(" ")[m % 12]}${Math.floor(m / 12) - 1}`;
  const last = (id: string, v: number) => name(fugueById(id).voices[v].at(-1)![2]);
  // Upper voices' last notes the top, the bass's the bottom.
  // I/20's soprano ends on the A5 of the last chord (D366: the edition gives its last entry, b. 85, to the alto staff).
  assert.equal(last("wtc1f20", 0), "A5");
  assert.equal(last("wtc1f20", 3), "A2");
  assert.equal(last("wtc1f06", 0), "D5");
  assert.equal(last("wtc1f15", 0), "G5");
  assert.equal(last("wtc1f15", 2), "G2");
  assert.equal(last("wtc2f03", 2), "C#2");
  assert.equal(last("bwv1080-05", 0), "D5");
  assert.equal(last("bwv1080-05", 3), "D3");
  // I/15's bass holds its pedal G2 (bar 84), the moving line above it the band's.
  assert.deepEqual(at("wtc1f15", 2, 84).map((n) => [name(n[2]), n[1]]), [["G2", 16320]]);
  // I/20, bar 80: the held A5 the soprano's, the subject under it (A G# A B C) the alto's (D366: the edition's
  // staves; the kern encoding wrote it as the soprano's lower sub-line); every entry's notes are its voice's.
  assert.deepEqual(at("wtc1f20", 0, 80).filter((n) => n[0] >= 610560).map((n) => name(n[2])), ["A5"]);
  assert.deepEqual(at("wtc1f20", 1, 80).filter((n) => n[0] >= 610560).map((n) => name(n[2])), ["A4", "Ab4", "A4", "B4"]);
  for (const f of ALL)
    for (const e of f.entries) {
      const line = new Set(f.voices[e.voice].map((n) => `${n[0]}:${n[2]}`));
      assert.ok(e.notes.every((n) => line.has(`${n[0]}:${n[2]}`)), `${f.id} entry b. ${e.bar}`);
      assert.ok(line.has(`${e.notes[0]?.[0]}:${e.notes[0]?.[2]}`) || !e.notes.length, `${f.id} entry b. ${e.bar}: its head in the line`);
    }
  // II/17, bar 48: the bass keeps its line; the second line on its staff (D366: the edition's) is the band's.
  assert.deepEqual(bandNotes(fugueById("wtc2f17"), 3).filter((n) => barAt(fugueById("wtc2f17"), n[0]) === 48).map((n) => name(n[2])), ["Ab3"]);
});

test("D363: the splitter: a chord alone stays a chord; a divisi and the music joined to it become one line; the subject first", () => {
  const n = (on: number, dur: number, midi: number, sub = 0) => ({ n: [on, dur, midi, 0] as [number, number, number, number], sub });
  // A chord struck and released together, a rest before and after: left alone.
  assert.deepEqual(splitDivisi([n(0, 480, 60), n(960, 480, 64), n(960, 480, 67), n(1920, 480, 65)], false).band, []);
  // A held note under a moving one: the higher kept in an upper voice, the lower in the bass.
  const div = [n(0, 480, 72), n(480, 960, 67, 1), n(480, 480, 71), n(960, 480, 69)];
  assert.deepEqual(splitDivisi(div, false).band.map((x) => x[2]), [67]);
  assert.deepEqual(splitDivisi(div, true).band.map((x) => x[2]), [71, 69]);
  // The subject's notes kept wherever they are.
  assert.deepEqual(splitDivisi([...div, n(1440, 480, 72)], false, new Set(["480:67"])).band.map((x) => x[2]), [71, 69]);
  // An exact unison of two sub-lines: one key, dropped.
  const s = splitDivisi([n(0, 480, 60), n(0, 480, 60, 1), n(480, 240, 62), n(480, 480, 62, 1), n(720, 240, 64)], false);
  assert.deepEqual([s.main.map((x) => x[2]), s.band.map((x) => [x[1], x[2]]), s.unisons], [[60, 62, 64], [[480, 62]], 1]);
});

const passage = (piece: string, voice: number, fromBar: number, toBar: number): LabPassage => ({ piece, voice, fromBar, toBar, bpm: 60, tempoPct: 100, proto: "ladder", wait: false, bt: false, reading: null });

test("D363: in the game the band plays the divisi as its parent, the player's voice or not; the player's lane is one line", () => {
  type Sent = { midi: number; at: number; v: unknown };
  const run = (p: LabPassage) => {
    const clock = { t: 0 };
    const sent: Sent[] = [];
    const chip = { ...silentChip(clock), note: (midi: number, at: number, _d: number, v: unknown) => (sent.push({ midi, at, v }), { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {}, shape() {} }) } as unknown as Chip;
    Object.defineProperty(chip, "ctx", { value: { get currentTime() { return clock.t; } } });
    const g = labGame(p, chip);
    return { g, sent, clock };
  };
  const f = fugueById("wtc1f20");
  // The player on the soprano, bars 80-87: a line; the band has the soprano's divisi (as the soprano) and the other three voices.
  const { g } = run(passage("wtc1f20", 0, 80, 87));
  const lane = g.tracks[0].notes;
  // (Bar 80's first chord, E5 G#5 struck and released together, before a rest: a chord, one touch.)
  assert.ok(lane.every((x) => lane.every((y) => !(y.on < x.on && x.on < y.on + y.dur)) && lane.every((y) => y.on !== x.on || y.dur === x.dur)), "the soprano one note at a time");
  const band = g.others.filter((x) => x.band);
  assert.ok(band.length >= 30 && band.every((x) => x.voice === 0 || x.voice === 1 || x.voice === 3));
  // D456: the soprano's line the player's, but for the notes struck with one of its own (a chord's others), which are the game's.
  assert.ok(g.others.filter((x) => !x.band).every((x) => x.voice !== 0 || lane.some((y) => y.on === x.on)), "the soprano's line the player's");
  // The player on the alto: the soprano's line and its divisi both the band's, as the soprano.
  const alto = run(passage("wtc1f20", 1, 80, 87)).g;
  const sop = alto.others.filter((x) => x.voice === 0);
  assert.equal(sop.filter((x) => x.band).length, band.filter((x) => x.voice === 0).length);
  assert.ok(sop.some((x) => !x.band));
  // Sounding as its parent: the same voicing (instrument, register, slot) as the parent's notes.
  assert.deepEqual(voicing(0, f.voices.length, false), voicing(band[0].voice, f.voices.length, false));
  // The box's range takes them in; the score sheet writes them with their voice.
  const r = stepRange(f);
  assert.ok(everyNote(f).every((x) => x[3] >= r.lo && x[3] <= r.hi));
  assert.equal(writtenNotes(f, 0).length, f.voices[0].length + bandNotes(f, 0).length);
});
