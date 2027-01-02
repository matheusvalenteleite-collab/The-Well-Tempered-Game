import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kernPitch, kernDuration, parseKern, TPQ } from "../src/wtc/kern.ts";
import { findEntries, names, predictAnswer, subjectAndAnswer, transpose } from "../src/wtc/fugue.ts";
import type { WtcPiece } from "../src/wtc/corpus.ts";

const fugues: WtcPiece[] = JSON.parse(readFileSync(new URL("../data/wtc/fugues.json", import.meta.url), "utf8"));

test("kern: pitches and durations", () => {
  assert.equal(kernPitch("8cc#"), "C#5");
  assert.equal(kernPitch("4B-"), "Bb3");
  assert.equal(kernPitch("16f##"), "F##4");
  assert.equal(kernPitch("4r"), null);
  assert.equal(kernDuration("8."), (3 * TPQ) / 4);
  assert.equal(kernDuration("12a"), TPQ / 3);
  const k = parseKern("**kern\t**kern\n*k[]\t*k[]\n*C:\t*C:\n=1\t=1\n2C\t[2c\n2D\t2c]\n*-\t*-\n");
  assert.equal(k.voices.length, 2);
  assert.deepEqual(k.voices[0].map((n) => [n.pitch, n.dur]), [["C4", 4 * TPQ]]); // the tie merged; top voice first
  assert.deepEqual(k.voices[1].map((n) => n.pitch), ["C3", "D3"]);
});

test("the 48 fugues are all there, in their keys", () => {
  assert.equal(fugues.length, 48);
  const f1 = fugues.find((f) => f.id === "wtc1f01")!;
  assert.equal(f1.key, "C");
  assert.equal(f1.voices.length, 4);
  assert.equal(fugues.find((f) => f.id === "wtc1f04")!.voices.length, 5);
  assert.equal(fugues.find((f) => f.id === "wtc1f10")!.voices.length, 2);
});

test("subjects, answers and entries: C major (real), C minor (tonal)", () => {
  const f1 = fugues.find((f) => f.id === "wtc1f01")!;
  const a1 = subjectAndAnswer(f1);
  assert.deepEqual(names(a1.subject.map((n) => n.pitch)).slice(0, 8), ["C", "D", "E", "F", "G", "F", "E", "A"]);
  assert.deepEqual(names(predictAnswer(a1.subject, "C", "major", "bach")), names(a1.answer.map((n) => n.pitch)));
  assert.ok(findEntries(f1, a1.subject).length >= 20);
  const f2 = fugues.find((f) => f.id === "wtc1f02")!;
  const a2 = subjectAndAnswer(f2);
  // C B C G answered G F# G C: the leap from ^1 to ^5 answered by ^5 to ^1.
  assert.deepEqual(names(a2.answer.map((n) => n.pitch)).slice(0, 4), ["G", "F#", "G", "C"]);
  assert.deepEqual(names(predictAnswer(a2.subject, "C", "minor", "real")).slice(0, 4), ["G", "F#", "G", "D"]);
  assert.deepEqual(names(predictAnswer(a2.subject, "C", "minor", "bach")).slice(0, 4), ["G", "F#", "G", "C"]);
});

test("transposition keeps spelling", () => {
  assert.equal(transpose("B3", 4, 7), "F#4");
  assert.equal(transpose("Eb4", 3, 5), "Ab4");
});

import { episodes, strettos } from "../src/wtc/structure.ts";
test("structure: Book I's C major fugue is all strettos and almost no episodes", () => {
  const f1 = fugues.find((f) => f.id === "wtc1f01")!;
  const { subject } = subjectAndAnswer(f1);
  const e = findEntries(f1, subject);
  assert.ok(strettos(f1, e).length >= 8);
  const ep = episodes(f1, e, subject);
  assert.ok(ep.reduce((a, g) => a + g.end - g.on, 0) < 0.2 * f1.length);
});
