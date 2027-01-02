/** D2104: BWV 808's voices follow the print (Bach-Gesellschaft vol. 13, pp. 30-36, 39-40): `VOICES_READ`, tools/touch/suite-voices.ts. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadExtras, MORE_BACH } from "../src/touch/fugue.ts";
import { readLine, VOICES_READ } from "../tools/touch/suite-voices.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
/** The notes line `v` strikes from bar `a` to bar `b`. */
const struck = (id: string, v: number, a: number, b: number) => {
  const f = of(id);
  const on = (n: number) => f.bars.find((x) => x.n === n)?.on ?? f.length;
  return f.voices[v].filter((n) => n[0] >= on(a) && n[0] < on(b + 1)).length;
};

test("the Gigue's entries are whole: soprano, middle, bass; then middle, bass, soprano", () => {
  assert.deepEqual([struck("bwv808-7", 1, 1, 1), struck("bwv808-7", 2, 1, 5)], [0, 0]);
  assert.ok(struck("bwv808-7", 0, 1, 2) > 15 && struck("bwv808-7", 1, 3, 4) > 15);
  assert.ok(struck("bwv808-7", 2, 7, 8) > 15);
  assert.equal(struck("bwv808-7", 0, 21, 25), 0);
  assert.equal(struck("bwv808-7", 2, 21, 21), 0);
  assert.equal(struck("bwv808-7", 1, 29, 44), 0, "two voices to the end");
});
test("the Prelude's single left hand is the bass, its single right hand the soprano", () => {
  assert.equal(struck("bwv808-1", 2, 17, 20), 0);
  assert.equal(struck("bwv808-1", 3, 17, 20), 12);
  for (const [a, b] of [[141, 146], [173, 182]]) {
    assert.equal(struck("bwv808-1", 1, a, b), 0, `bars ${a}-${b}`);
    assert.ok(struck("bwv808-1", 0, a, b) >= 5 * (b - a + 1), `bars ${a}-${b}`);
  }
});
test("the Allemande and Courante likewise", () => {
  assert.ok(struck("bwv808-2", 2, 14, 16) > 30 && struck("bwv808-2", 1, 15, 15) === 0);
  assert.equal(struck("bwv808-3", 1, 6, 8), 0);
  assert.deepEqual(of("bwv808-3").playable, [0, 2]);
});
test("a later row wins, and its end is not included", () => {
  assert.equal(readLine(VOICES_READ["bwv808-7"], 14, 0, "1:1"), 1);
  assert.equal(readLine(VOICES_READ["bwv808-7"], 18, 21, "1:1"), 0);
  assert.equal(readLine(VOICES_READ["bwv808-2"], 11, 3, "2:5"), undefined);
});
