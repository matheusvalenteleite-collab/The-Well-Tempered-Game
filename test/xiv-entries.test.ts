/**
 * XIV L1' (X2): the subject finder (tools/xiv/entries.ts) reproduces the reviewed table of the fragment's
 * statements (D707), and nothing beyond it. F1 (X8) added to the table the two statements it first found as
 * doubts (bar 157 tenor, subject 1; bar 218 bass, subject 3 on F) and two loose inversions of subject 3's head
 * (213 alto, 222 bass) that the finder's threshold misses, as it should: they keep only six notes.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { calibrate, findEntries, midiOfSpelled } from "../tools/xiv/entries.ts";

test("the finder finds the fragment's 48 reviewed statements but subject 3's two inverted heads, and nothing else", () => {
  const { missed, extra } = calibrate(true);
  assert.deepEqual(missed.map((e) => e.bar), [213, 222]);
  assert.equal(extra.length, 0);
});

test("the main theme is found, rectus and inverted, from its own pitches", () => {
  const theme = ["D4", "A4", "F4", "D4", "C#4", "D4", "E4", "F4"].map(midiOfSpelled);
  const line = (ps: number[]) => ps.map((p, i) => [i * 1920, 1920, p] as [number, number, number]);
  const bars = [{ n: 1, on: 0 }];
  assert.ok(findEntries([line(theme)], bars, 1920).some((h) => h.theme === 4 && !h.inverted));
  assert.ok(findEntries([line(theme.map((p) => 124 - p))], bars, 1920).some((h) => h.theme === 4 && h.inverted));
});
