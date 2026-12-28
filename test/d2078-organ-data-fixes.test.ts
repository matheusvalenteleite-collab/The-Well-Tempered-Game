/** D2078, D2079: BWV 525 keeps the print's ornaments (9, 1, 1); BWV 619's pedal sounds in the organ's compass (an octave up). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";

await loadExtras();

test("BWV 525 carries the ornaments of the PDMX print", () => {
  assert.deepEqual([1, 2, 3].map((i) => fugueById(`bwv525-${i}`)!.ornaments?.length ?? 0), [9 + 3, 1 + 4, 1 + 1]); // D2109: and the eight signs of the Bach-Gesellschaft print that the PDMX files lack.
});

test("BWV 619's pedal lies from D2 to C4", () => {
  const p = fugueById("bwv619")!.voices[4];
  assert.equal(Math.min(...p.map((n) => n[2])), 38);
  assert.equal(Math.max(...p.map((n) => n[2])), 60);
});
