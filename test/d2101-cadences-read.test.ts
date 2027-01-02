/**
 * D2101, D2111, D2115, D2118, D2121, D2124: the cadences of BWV 806 to 811 are read from the notes by hand (`CADENCES_READ`, tools/touch/more-bach.ts), because the finder named passing chords, took a half close
 * for a full one and missed the close of most sections. Each full close is checked here against the notes that sound on it: its root in the bass, its third the mode named.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadExtras, MORE_BACH, type TouchNote } from "../src/touch/fugue.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
const said = (id: string) => of(id).cadences.map((c) => `${c.bar}${c.key} ${c.kind}`);
const PC: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const root = (key: string) => (PC[key[0].toLowerCase()] + (key[1] === "b" ? 11 : key[1] === "#" ? 1 : 0)) % 12;

test("the cadences of the Prelude, Sarabande, Gavottes and Gigue are the ones read", () => {
  assert.deepEqual(said("bwv808-1").slice(0, 3), ["7g half", "33g perfect", "49c imperfect"]);
  assert.equal(said("bwv808-1").at(-1), "213g perfect");
  assert.deepEqual(said("bwv808-4"), ["8g half", "16g half", "24Eb perfect", "32g perfect", "40Eb perfect", "48g perfect"]);
  assert.deepEqual(said("bwv808-5"), ["8Bb perfect", "18d perfect", "26g half", "34g perfect", "48G perfect", "58Bb perfect", "68d perfect", "76g half", "84g perfect"]);
  assert.deepEqual(said("bwv808-7"), ["20d perfect", "29c imperfect", "44g perfect"]);
});

test("every full close stands on its key's root in the bass, and no third sounds against its mode", () => {
  for (const id of ["bwv806-1", "bwv806-2", "bwv806-3", "bwv806-4", "bwv806-5", "bwv806-6", "bwv806-7", "bwv806-8", "bwv806-10", "bwv807-1", "bwv807-2", "bwv807-3", "bwv807-4", "bwv807-5", "bwv807-7", "bwv808-1", "bwv808-2", "bwv808-3", "bwv808-4", "bwv808-5", "bwv808-7", "bwv809-1", "bwv809-2", "bwv809-3", "bwv809-4", "bwv809-5", "bwv809-7", "bwv810-1", "bwv810-2", "bwv810-3", "bwv810-4", "bwv810-5", "bwv810-7", "bwv811-1", "bwv811-2", "bwv811-3", "bwv811-4", "bwv811-5", "bwv811-6", "bwv811-8", "bwv812-1", "bwv812-2", "bwv812-3", "bwv812-4", "bwv812-6", "bwv813-1", "bwv813-2", "bwv813-3", "bwv813-4", "bwv813-5", "bwv813-6", "bwv814-1", "bwv814-2", "bwv814-3", "bwv814-4", "bwv814-5", "bwv814-7", "bwv815-1", "bwv815-2", "bwv815-3", "bwv815-4", "bwv815-5", "bwv815-6", "bwv815-7", "bwv816-1", "bwv816-2", "bwv816-3", "bwv816-4", "bwv816-5", "bwv816-6", "bwv816-7", "bwv817-1", "bwv817-2", "bwv817-3", "bwv817-4", "bwv817-5", "bwv817-6", "bwv817-7", "bwv817-8", "bwv825-1", "bwv825-2", "bwv825-3", "bwv825-4", "bwv825-5", "bwv825-7", "bwv826-1", "bwv826-2", "bwv826-3", "bwv826-4", "bwv826-5", "bwv826-6", "bwv827-1", "bwv827-2", "bwv827-3", "bwv827-4", "bwv827-5", "bwv827-6", "bwv827-7", "bwv828-1", "bwv828-2", "bwv828-3", "bwv828-4", "bwv828-5", "bwv828-6", "bwv828-7", "bwv829-1", "bwv829-2", "bwv829-3", "bwv829-4", "bwv829-5", "bwv829-6", "bwv829-7", "bwv830-1", "bwv830-2", "bwv830-3", "bwv830-4", "bwv830-5", "bwv830-6", "bwv830-7", "bwv831-1", "bwv831-2", "bwv831-3", "bwv831-5", "bwv831-7", "bwv831-8", "bwv831-10", "bwv831-11"]) {
    const f = of(id);
    const notes = [...f.voices.flat(), ...(f.bandVoices ?? []).flatMap((b) => b.notes)] as TouchNote[];
    for (const c of f.cadences.filter((c) => c.kind === "perfect")) {
      const late = (id === "bwv816-2" && (c.bar === 16 || c.bar === 32)) || (id === "bwv817-6" && c.bar === 8);
      const at = c.on + (late ? f.tpq / 2 : 0); // the root comes an eighth later: 816-2's closing chords are broken from the third, 817-6's bass has its lower neighbour first
      const now = notes.filter((n) => n[0] <= at && n[0] + n[1] > at);
      const low = Math.min(...now.map((n) => n[2]));
      assert.equal(low % 12, root(c.key), `${id} bar ${c.bar}: the bass`);
      const third = (root(c.key) + (c.key[0] === c.key[0].toUpperCase() ? 3 : 4)) % 12;
      assert.ok(!now.some((n) => n[2] % 12 === third), `${id} bar ${c.bar}: the third of the other mode`);
    }
  }
});
