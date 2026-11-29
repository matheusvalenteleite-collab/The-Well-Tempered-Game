/**
 * XIV L1' (X2): the subject finder (tools/xiv/entries.ts) reproduces the reviewed table of the fragment's
 * statements (D707), and finds nothing beyond it but the two statements it reports as doubts for F1
 * (bar 157 tenor, subject 1; bar 218 bass, subject 3 on F).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { calibrate, findEntries, midiOfSpelled } from "../tools/xiv/entries.ts";

test("the finder misses none of the fragment's 44 reviewed statements", () => {
  const { missed, extra } = calibrate(true);
  assert.equal(missed.length, 0);
  assert.deepEqual(extra.map((h) => `${h.bar} ${h.line} ${h.theme}`), ["157 2 1", "218 3 3"]);
});

test("the main theme is found, rectus and inverted, from its own pitches", () => {
  const theme = ["D4", "A4", "F4", "D4", "C#4", "D4", "E4", "F4"].map(midiOfSpelled);
  const line = (ps: number[]) => ps.map((p, i) => [i * 1920, 1920, p] as [number, number, number]);
  const bars = [{ n: 1, on: 0 }];
  assert.ok(findEntries([line(theme)], bars, 1920).some((h) => h.theme === 4 && !h.inverted));
  assert.ok(findEntries([line(theme.map((p) => 124 - p))], bars, 1920).some((h) => h.theme === 4 && h.inverted));
});
