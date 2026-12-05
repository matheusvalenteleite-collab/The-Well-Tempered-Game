/**
 * D1630: THE E-FLAT PRELUDE (WTC I 7, BWV 852) AS A FUGAL PIECE: its entries from data/touch/prelude-entries.txt, placed
 * by tools/touch/expert.ts in tools/touch/extract.ts. Twenty statements: section 1's four heads of the semiquaver
 * subject (partial), section 2's head of the slow subject (partial), then the double-fugue section (b.25-70): both
 * subjects at b.25, the slow one again at 27, 42, 47, 61 (bass, the b.25 pitches), 68, the semiquaver one at 27 whole
 * and as its 7-note head in the minor. Every statement starts on a note of its voice; no note is added to any voice.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById } from "../src/touch/fugue.ts";

const f = fugueById("wtc1p07");
const bar = (on: number) => Math.floor(on / (f.tpq * 4)) + 1;

test("852 carries twenty entries, two themes", () => {
  assert.equal(f.entries.length, 20);
  assert.equal(f.entries.filter((e) => e.theme === 2).length, 7);
  assert.equal(f.entries.filter((e) => !e.theme).length, 13);
});

test("every entry starts on a note of its voice and has its own notes", () => {
  for (const e of f.entries) {
    assert.ok(e.notes.length >= 3, `entry at bar ${bar(e.on)}`);
    for (const n of e.notes) assert.ok(f.voices[e.voice].some((m) => m[0] === n[0] && m[2] === n[2]), `bar ${bar(e.on)} note ${n}`);
  }
});

test("the two subjects at b.25 (22 notes and 3 notes), the slow one back in the bass at b.61", () => {
  const at25 = f.entries.filter((e) => bar(e.on) === 25);
  assert.equal(at25.length, 2);
  assert.equal(at25.find((e) => !e.theme)?.notes.length, 22);
  assert.equal(at25.find((e) => e.theme === 2)?.notes.length, 3);
  const b61 = f.entries.find((e) => e.theme === 2 && bar(e.on) === 61);
  assert.ok(b61);
  const b25 = at25.find((e) => e.theme === 2)!;
  assert.deepEqual(b61!.notes.map((n) => n[2]), b25.notes.map((n) => n[2]));
  assert.equal(b61!.voice, b25.voice);
});

test("sections 1 and 2: four heads in the first nine bars, the slow head at b.10", () => {
  assert.equal(f.entries.filter((e) => bar(e.on) <= 9).length, 4);
  assert.ok(f.entries.every((e) => bar(e.on) > 9 || !e.theme));
  assert.ok(f.entries.some((e) => e.theme === 2 && bar(e.on) === 10));
});
