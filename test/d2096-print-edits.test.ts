/**
 * D2096, D2112, D2114, D2117, D2120, D2123: English Suites 1 to 6 (BWV 806 to 811) as the print has them. Every reading in data/sources/bach-80x/signs/print/edits.tsv is in the game's own
 * data: the note the print has is there, the ornament sign is on it, its neighbour notes are the ones the note file wrote out, and the
 * notes the file wrote out for an ornament are gone. And the reader stops at anything that does not fit.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { TouchFugue } from "../src/touch/fugue.ts";
import { contextSteps, ornamentsOf } from "../src/touch/ornament-play.ts";
import { parsePitch } from "../src/music/pitch.ts";
import { applyPrintEdits, readPrintEdits } from "../tools/touch/print-edits.ts";

const text = (bwv: string) => readFileSync(new URL(`../data/sources/bach-${bwv}/signs/print/edits.tsv`, import.meta.url), "utf8");
const all = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as TouchFugue[];
/** Where a row's bar is in the game: the second dance of a pair (Gavotte II, Menuet II) comes after the first's bars in the joined piece (D2100), its upbeat where its section starts. */
/**
 * D2114: signs in E minor whose neighbour the note file wrote out in the signature's A minor (D, F natural), where the music around has D sharp and F sharp (in the same bar or the next):
 * the print has only the sign, and the game takes the key of the place. D2117: likewise BWV 806's Prelude 13, in F sharp minor, D sharp under E sharp (the file: D);
 * Courante II 16, in B minor, A sharp; Double I 11, G natural as in the bass; Double II 6, in E major, D sharp; Sarabande 13, G natural as in the voice above;
 * Gigue 21 and 22, naturals the print sets over the signs. 811's Prelude 35: F sharp under the G sharp, no augmented second; Courante 25, going to B flat, E flat; Gigue 20, F natural, and 32, E flat (the print's flat by the sign).
 */
const FILE_NATURAL = new Set(["bwv830-5:34:1:D#5:0.75*U/1" /* the print writes C sharp under the trill, the file C natural */, "bwv830-1:30:0:B3:0.5*W" /* C natural only in the file, over a C sharp in the bass; the game plays C sharp */, "bwv827-4:0:2:G#4:0.5*M", "bwv827-4:1:2:G#3:0.5*M", "bwv827-4:2:2:G#4:0.5*M", "bwv827-4:3:2:G#4:0.5*M", "bwv827-4:22:2:G#5:0.5*M", "bwv827-4:26:2:G#5:0.5*M" /* the file writes F natural under the G sharp, an augmented second; the game plays F sharp, as everywhere under a leading note */, "bwv825-1:9:0.5:D4:0.125*W" /* E natural only in the file; the print writes its natural a beat later */, "bwv816-3:22:0:D#5:1.5*w", "bwv816-3:23:1:D#5:1.5*t" /* the file spells its D sharp E flat, so its own note looks like the upper one */, "bwv811-1:35:1.5:G#5:3*DR", "bwv811-3:25:2:D5:1.5*W", "bwv811-8:20:0:E3:9*t/5", "bwv811-8:32:0:D4:3.5*t/2", "bwv806-1:13:3:E#2:1.5*M", "bwv806-4:16:4:B4:1.5*M", "bwv806-5:11:4:A5:1.5*UR", "bwv806-6:6:4:C#5:1.5*W", "bwv806-7:13:2:F#3:1*W", "bwv806-10:21:2:F#5:0.75*w", "bwv806-10:22:2:B3:0.75*w", "bwv807-2:8:2:E3:1.25*M", "bwv807-7:54:1.5:E4:0.5*W", "bwv807-7:128:1.5:E4:0.5*W", "bwv829-6:17:0:D5:1*m" /* the file writes C sharp under the D; the print has the sign alone, the game plays C natural as the left hand does in the same bar */]);
const SECOND: Record<string, { in: string; after: number }> = { "bwv806-9": { in: "bwv806-8", after: 48 }, "bwv807-6": { in: "bwv807-5", after: 56 }, "bwv808-6": { in: "bwv808-5", after: 34 }, "bwv809-6": { in: "bwv809-5", after: 32 }, "bwv810-6": { in: "bwv810-5", after: 80 }, "bwv811-7": { in: "bwv811-6", after: 32 }, "bwv812-5": { in: "bwv812-4", after: 24 }, "bwv814-6": { in: "bwv814-5", after: 36 }, "bwv825-6": { in: "bwv825-5", after: 38 }, "bwv831-4": { in: "bwv831-3", after: 24 }, "bwv831-6": { in: "bwv831-5", after: 32 }, "bwv831-9": { in: "bwv831-8", after: 24 } };
const placeOf = (r: { id: string; bar: number }) => {
  const second = SECOND[r.id];
  const f = all.find((x) => x.id === (second?.in ?? r.id))!;
  const at = (n: number) => f.bars.find((b) => b.n === n)!.on;
  return { f, on: !second ? at(r.bar) : r.bar ? at(second.after + r.bar) : f.sections![1].from, one: at(second ? second.after + 1 : 1), from: second ? f.sections![1].from : 0 };
};
const notesOf = (f: TouchFugue) => [...f.voices.flat(), ...(f.bandVoices ?? []).filter((b) => !b.as).flatMap((b) => b.notes)];

for (const [bwv, count] of [["806", 209], ["807", 70], ["808", 75], ["809", 119], ["810", 48], ["811", 90], ["812", 43], ["813", 113], ["814", 87], ["815", 60], ["816", 55], ["817", 65], ["825", 61], ["826", 26], ["827", 66], ["828", 64], ["829", 46], ["830", 74], ["831", 37]] as const) {
const rows = readPrintEdits(text(bwv));
test(`BWV ${bwv}: every note and sign the table puts in is in the game`, () => {
  let notes = 0;
  let signs = 0;
  for (const r of rows) {
    const bar = placeOf(r);
    const f = bar.f;
    for (const it of r.in) {
      const m = /^([\d.]+):([A-G][#b]*\d)(?::([\d.]+|=))?(?:\*([A-Za-z]+))?(?:\/\d+)?$/.exec(it);
      if (!m) continue; // a small note or a chord sign
      const on = bar.on + Math.round(Number(m[1]) * f.tpq);
      const p = parsePitch(m[2]);
      // The upbeat's places are counted from the start of the file's bar, the game's from its first note: there only the pitch is asked for.
      // D2159: a note the first ending alone has stands in the repeat's own notes.
      const ends = (f.repeats ?? []).flatMap((q) => q.first?.voices.flat() ?? []);
      assert.ok([...notesOf(f), ...ends].some((n) => (r.bar ? Math.abs(n[0] - on) <= 2 : n[0] >= bar.from && n[0] < bar.one) && n[2] === p.midi), `${r.id} bar ${r.bar}: ${it}`);
      notes++;
      if (!m[4]) continue;
      const own = [...ornamentsOf(f)].some(([k, o]) => (r.bar ? k.endsWith(`:${on}`) : Number(k.split(":").pop()) < bar.one) && o.signs.includes(m[4]));
      const band = (f.bandVoices ?? []).some((b) => b.orn?.some(([t, midi, s]) => t === on && midi === p.midi && s === m[4]));
      assert.ok(own || band, `${r.id} bar ${r.bar}: the sign of ${it}`);
      signs++;
      if (FILE_NATURAL.has(`${r.id}:${r.bar}:${it}`)) continue;
      const steps = contextSteps(f, on, p.midi, m[4]);
      for (const o of r.out.filter((q) => q.includes(".."))) for (const w of o.split(":")[1].split(",").map((q) => parsePitch(q))) {
        if (w.diatonic === p.diatonic + 1 && /[WTDUwt]/.test(m[4])) assert.equal(p.midi + steps.stepAbove(p.midi), w.midi, `${r.id} bar ${r.bar}: the upper note of ${it}`);
        if (w.diatonic === p.diatonic - 1 && /[MDURm]/.test(m[4])) assert.equal(p.midi - steps.stepBelow(p.midi), w.midi, `${r.id} bar ${r.bar}: the lower note of ${it}`);
      }
    }
  }
  assert.equal(signs, count);
  assert.ok(notes > 75 /* BWV 817: 81 */, `${notes}`);
});

test(`BWV ${bwv}: the notes a file wrote out for an ornament are gone`, () => {
  for (const r of rows) {
    const bar = placeOf(r);
    const f = bar.f;
    const back = new Set(r.in.map((q) => /^([\d.]+):([A-G][#b]*\d)/.exec(q)).filter((q) => !!q).map((q) => `${bar.on + Math.round(Number(q![1]) * f.tpq)}:${parsePitch(q![2]).midi}`));
    for (const o of r.out) {
      const m = /^([\d.]+)\.\.([\d.]+):(\S+)$/.exec(o);
      if (!m || !r.in.some((q) => q.includes("*"))) continue;
      const [a, z] = [bar.on + Number(m[1]) * f.tpq, bar.on + Number(m[2]) * f.tpq];
      // Written-out quick notes: any left of these pitches, between the first and the end, that is not one the table put back.
      const left = notesOf(f).filter((n) => n[0] > a + 2 && n[0] < z - 2 && n[1] <= f.tpq / 8 && m[3].split(",").some((q) => parsePitch(q).midi === n[2]) && !back.has(`${n[0]}:${n[2]}`));
      assert.deepEqual(left, [], `${r.id} bar ${r.bar}: ${o}`);
    }
  }
});

}

test("the reader stops at a row that does not fit the notes", () => {
  const n = () => [0, 1920, "G4", 1, "1"] as never;
  const at = () => ({ on: 0, end: 1920 * 3 });
  const row = (out: string, into: string) => readPrintEdits(`x-1\t1\tR\t${out}\t${into}\ty\t`);
  assert.throws(() => applyPrintEdits(row("1:G4", ""), [n()], [], at, 1920), /0 notes/);
  assert.throws(() => applyPrintEdits(row("", "0:A4*W"), [n()], [], at, 1920), /0 notes for the sign/);
  assert.throws(() => applyPrintEdits(row("", "4:A4:1"), [n()], [], at, 1920), /no place/);
  assert.throws(() => readPrintEdits("x-1\t1\tR\t\t"), /not a row/);
  const e = applyPrintEdits(row("0:G4", "0:A4:=*W"), [n(), [1920, 1920, "B4", 1, "1"] as never], [], at, 1920);
  assert.deepEqual(e.notes.map((q) => [q[0], q[1], q[2]]), [[0, 1920, "A4"], [1920, 1920, "B4"]]);
  assert.deepEqual(e.signs[0].signs, ["@W"]);
});
