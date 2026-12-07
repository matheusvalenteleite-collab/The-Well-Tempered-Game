// Dnew-listening-checker-1: the shared listening-page checker's detectors, on synthetic tones.
import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-ignore plain .mjs
import { judgeNote, onsets, strayEnergy, maskedShare, diffDb, goertzel } from "../tools/touch/listening-session/checker/detect.mjs";

const SR = 32000, hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const synth = (notes: { at: number; midi: number }[], len: number, kind = "tone", gain = 0.2) => {
  const x = new Float32Array(Math.round(len * SR)); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  for (const q of notes) { const i0 = Math.round(q.at * SR), n = Math.round(0.4 * SR); for (let i = 0; i < n && i0 + i < x.length; i++) { const t = i / SR, env = Math.min(1, i / 150) * Math.exp(-t * 3); let v = 0; for (let k = 1; k <= 4; k++) v += Math.sin(2 * Math.PI * hz(q.midi) * k * t) / k; x[i0 + i] += gain * env * (kind === "noise" ? rnd() * 6 : kind === "dist" ? Math.sign(v) * 0.5 + rnd() * 3 : v); } }
  return x;
};
const notes = [60, 62, 64, 65].map((midi, i) => ({ at: 0.1 + i * 0.5, midi }));

test("a clean tone passes; silence, noise and a wrong pitch fail", () => {
  assert.deepEqual(judgeNote(synth(notes, 2.2), 0.1, 60, SR).why, []);
  assert.ok(judgeNote(new Float32Array(2.2 * SR), 0.1, 60, SR).why.some((w: string) => /silent/.test(w)));
  assert.ok(judgeNote(synth(notes, 2.2, "noise"), 0.1, 60, SR).why.length > 0);
  assert.ok(judgeNote(synth(notes, 2.2), 0.1, 71, SR).why.some((w: string) => /fundamental/.test(w)));
});
test("onsets count the notes; extra sound in the gaps is stray", () => {
  assert.equal(onsets(synth(notes, 2.2), SR).length, 4);
  const extra = synth(notes, 3); const d = synth([{ at: 2.3, midi: 50 }, { at: 2.6, midi: 50 }], 3, "noise", 0.3); for (let i = 0; i < extra.length; i++) extra[i] += d[i];
  assert.ok(onsets(extra, SR).length > 4);
  assert.equal(strayEnergy(synth(notes, 2.2), SR, notes.map((q) => ({ ...q, dur: 0.4 }))).stray, 0);
  assert.ok(strayEnergy(extra, SR, notes.map((q) => ({ ...q, dur: 0.4 }))).stray > 0);
});
test("masking: a loud line at the same pitch masks; a quiet one does not", () => {
  const solo = synth(notes, 2.2), loud = synth(notes, 2.2, "tone", 1), quiet = synth(notes, 2.2, "tone", 0.01);
  assert.equal(maskedShare(solo, loud, notes, SR).share, 1);
  assert.equal(maskedShare(solo, quiet, notes, SR).share, 0);
});
test("diffDb: identical clips are far below -40 dB; different ones are not", () => {
  const a = synth(notes, 2.2); assert.ok(diffDb(a, a) < -100);
  assert.ok(diffDb(synth(notes, 2.2, "tone", 0.1), a) > -40);
  assert.ok(goertzel(a, 3300, 3200, 262, SR) > 0);
});
