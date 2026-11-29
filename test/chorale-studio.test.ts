import { test } from "node:test";
import assert from "node:assert/strict";
import { HYMNS, keysFor, linesOf, pieceOf, transpose, trainStudio, writeStage } from "../src/chorale/generate/studio.ts";
import { BACH } from "../src/chorale/generate/corpus.ts";
import { midiOf } from "../src/chorale/generate/theory.ts";
import { rng } from "../src/counterpoint/choices/cantus.ts";

const st = trainStudio();

test("transposition keeps the interval and spells by letters", () => {
  assert.equal(transpose("F#4", 1, 2), "G#4");
  assert.equal(transpose("B4", 1, 1), "C5");
  assert.equal(transpose("E5", -1, -2), "D5");
  assert.equal(transpose("C4", -2, -4), "Ab3");
});

test("the ten hymns: their own key offered, their settings out of the models", () => {
  for (const h of HYMNS) {
    const ks = keysFor(st, h.no);
    const c = BACH.find((b) => b.no === h.no)!;
    assert.ok(ks.some((k) => k.own && k.tonic === c.tonic), `${h.title}: own key`);
    // the soprano moved to every key offered stays in its compass
    for (const k of ks) for (const n of pieceOf(st, h.no, k.tonic).surface) assert.ok(midiOf(n[2]) >= 59 && midiOf(n[2]) <= 81);
  }
});

test("stages in order; a phrase written again keeps the others", () => {
  const p = pieceOf(st, 32, "G");
  const r = rng(3);
  assert.throws(() => writeStage(st, p, null, 2, [], r));
  const d1 = writeStage(st, p, null, 1, [], r);
  assert.deepEqual(d1.level, p.phrases.map(() => 1));
  assert.throws(() => writeStage(st, p, d1, 3, [], r));
  const d2 = writeStage(st, p, d1, 2, [0], r);
  const d3 = writeStage(st, p, d2, 3, [0], r);
  assert.equal(d3.level[0], 3);
  assert.equal(d3.level[1], 1);
  const again = writeStage(st, p, d3, 1, [2], r);
  const ph = p.phrases[2];
  p.times.forEach((_, i) => {
    if (i >= ph.from && i <= ph.to) return;
    assert.equal(again.chords[i], d3.chords[i]);
    assert.equal(again.alto[i], d3.alto[i]);
    assert.equal(again.tenor[i], d3.tenor[i]);
    assert.equal(again.bass.pitches[i], d3.bass.pitches[i]);
  });
  assert.ok(again.figured[0], "the figured phrase keeps its figures");
  // four voices covering the whole chorale, each note within it
  const lines = linesOf(p, again);
  assert.equal(lines.length, 4);
  for (const l of lines) for (const n of l) assert.ok(n[0] >= 0 && n[0] + n[1] <= p.length);
});
