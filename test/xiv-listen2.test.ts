/**
 * XIV P5a' (docs/xiv/LISTEN-2.md): Nottebohm's combinations as played on the second listening page, checked without
 * ears. Each clip's subjects are Bach's own lines from the fragment (moved by whole octaves where Nottebohm moves them)
 * and the theme is the form subjects.ts reads from Contrapunctus 1 or 5, with only the changes Nottebohm (or, for N4,
 * Rechtsteiner) prints; no free note sounds after a clip begins; the MIDI files read back; every MP3 is there.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { buildClips2, takesOf2, bar3, OUT2 } from "../tools/xiv/listen2.ts";
import { fragmentNotes, readMidi, type LNote } from "../tools/xiv/listen.ts";
import { forms } from "../tools/xiv/subjects.ts";
import { q } from "../tools/xiv/combine.ts";
import { parsePitch } from "../src/music/pitch.ts";

const clips = buildClips2();
const by = (label: string) => clips.find((c) => c.label === label)!;
const sig = (ns: { midi: number; at: number; dur: number }[]) => ns.map((n) => `${n.midi} ${n.at.toFixed(4)} ${n.dur.toFixed(4)}`).sort();
const line = (c: { notes: LNote[] }, s: string) => c.notes.filter((n) => n.subject === s);
const bachVoice = (v: string, from: number, count: number) => fragmentNotes(q(233, 1), Infinity).filter((n) => n.voice === v && n.at >= from - 1e-9).sort((a, b) => a.at - b.at).slice(0, count);
const moved = (ns: LNote[], semis: number, shift = 0) => ns.map((n) => ({ ...n, midi: n.midi + semis, at: n.at + shift }));
const themeForm = (name: string, k: number, at: number) => forms().find((f) => f.name === name)!.notes.map((n) => ({ midi: parsePitch(n.pitch).midi + 12 * k, at: at + n.at, dur: n.dur }));

const S2 = bachVoice("A", q(233, 2), 41), S1 = bachVoice("B", q(234, 3), 7), S3 = bachVoice("T", q(235, 3), 10);

test("the subjects are Bach's own lines, moved only by octaves as Nottebohm prints them", () => {
  for (const l of ["N1", "N2", "N3", "N4"]) {
    const c = by(l);
    assert.deepEqual(sig(line(c, "S1")), sig(S1), `${l} S1`);
    assert.deepEqual(sig(line(c, "S3")), sig(S3), `${l} S3`);
    assert.deepEqual(sig(line(c, "S2")), sig(moved(S2, l === "N1" ? 12 : 0)), `${l} S2`);
  }
  const n5 = by("N5");
  assert.deepEqual(sig(line(n5, "S2")), sig(moved(S2, 12)));
  assert.deepEqual(sig(line(n5, "S3")), sig(moved(S3, 12, q(238, 3) - q(235, 3))));
  assert.equal(line(n5, "S1").length, 0);
});

test("the theme is the Contrapunctus form with only the printed changes", () => {
  assert.deepEqual(sig(line(by("N1"), "M")), sig(themeForm("M12 on D", 0, q(233, 1))));
  assert.deepEqual(sig(line(by("N2"), "M")), sig(themeForm("M12 on D", 1, q(233, 1))));
  const raw = forms().find((f) => f.name === "M12 on D")!.notes.map((n) => ({ midi: parsePitch(n.pitch).midi + 12, at: n.at, dur: n.dur }));
  assert.deepEqual(sig(line(by("N3"), "M")), sig(bar3(raw).map((n) => ({ ...n, at: n.at + q(233, 1) }))));
  // Nottebohm's change: C sharp 2½, D 1, E ½, the F on its beat.
  const b = bar3(raw);
  assert.deepEqual([b[4].dur, b[5].at - b[4].at, b[5].dur, b[6].dur, b[7].at], [2.5, 2.5, 1, 0.5, raw[7].at]);
  assert.deepEqual(sig(line(by("N4"), "M")), sig(themeForm("M14 on D", 2, q(233, 1))));
  assert.deepEqual(sig(line(by("N5"), "M")), sig(themeForm("M12 on D", 0, 0).map((n) => ({ ...n, at: q(234, 1) + n.at * 2, dur: n.dur * 2 }))));
});

test("no free note in Nottebohm's clips; the context ends where each clip begins", () => {
  for (const c of clips.filter((x) => x.label !== "0")) {
    assert.ok(c.notes.every((n) => n.subject !== "free"), c.label);
    assert.ok(c.context.every((n) => n.at + n.dur <= c.from + 1e-9), c.label);
    assert.equal(c.context.length, fragmentNotes(q(228, 1), c.from).length, c.label);
  }
  assert.equal(by("N1").from, q(233, 1));
  assert.equal(by("N5").from, q(233, 2));
});

test("the MIDI files read back and every MP3 is there", () => {
  const page = readFileSync(`${OUT2}/index.html`, "utf8");
  for (const c of clips) {
    const m = readMidi(readFileSync(`${OUT2}/midi/${c.label}.mid`));
    assert.deepEqual(sig(m), sig(c.notes.map((n) => ({ ...n, at: n.at - c.from }))), c.label);
    for (const t of takesOf2(c)) { assert.ok(existsSync(`${OUT2}/${t.file}`), t.file); assert.ok(page.includes(`"${t.file}"`)); }
  }
});
